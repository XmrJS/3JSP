"""3JSPScene v1 self-contained glTF packer. Python stdlib only. No uploads."""
import argparse, base64, copy, hashlib, json, math, struct
from pathlib import Path

TYPES = {5120: ("b",1),5121:("B",1),5122:("h",2),5123:("H",2),5125:("I",4),5126:("f",4)}
DIMS = {"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}

def require(condition, message):
    if not condition: raise ValueError(message)

def sha(data): return hashlib.sha256(data).hexdigest()

def load(path):
    raw=Path(path).read_bytes()
    if raw[:4]==b"glTF":
        require(len(raw)>=12,"Truncated GLB header")
        magic,version,length=struct.unpack_from("<4sII",raw)
        require(version==2 and length==len(raw),"Invalid GLB version/length")
        chunks={}; off=12
        while off<len(raw):
            require(off+8<=len(raw),"Truncated GLB chunk header")
            size,kind=struct.unpack_from("<I4s",raw,off); off+=8
            require(size%4==0 and off+size<=len(raw) and kind not in chunks,"Invalid GLB chunk")
            chunks[kind]=raw[off:off+size];off+=size
        require(b"JSON" in chunks and b"BIN\0" in chunks,"Expected self-contained GLB")
        doc=json.loads(chunks[b"JSON"].decode("utf-8")); binary=chunks[b"BIN\0"]
    else:
        doc=json.loads(raw.decode("utf-8-sig"))
        require(len(doc.get("buffers",[]))==1,"Expected one embedded buffer")
        uri=doc["buffers"][0].get("uri","")
        require(uri.startswith("data:") and ";base64," in uri,"External/non-base64 buffers unsupported")
        binary=base64.b64decode(uri.split(",",1)[1],validate=True)
    require(doc.get("asset",{}).get("version")=="2.0","Expected glTF 2.0")
    require(len(doc.get("buffers",[]))==1,"Expected one buffer")
    n=doc["buffers"][0]["byteLength"]; require(0<=n<=len(binary),"Buffer length mismatch")
    for image in doc.get("images",[]):
        require("bufferView" in image or image.get("uri","").startswith("data:"),"External textures unsupported")
    return doc,binary[:n],raw

def read_accessor(doc, binary, index):
    a=doc["accessors"][index]
    require("sparse" not in a and "extensions" not in a and "bufferView" in a,"Unsupported accessor encoding")
    require(a["componentType"] in TYPES and a["type"] in DIMS,"Unsupported attribute type")
    _, width=TYPES[a["componentType"]]; n=width*DIMS[a["type"]]
    v=doc["bufferViews"][a["bufferView"]]
    require(v.get("buffer",0)==0 and "extensions" not in v,"Unsupported buffer view")
    base=v.get("byteOffset",0)+a.get("byteOffset",0); stride=v.get("byteStride",n)
    count=a["count"]; limit=v.get("byteOffset",0)+v["byteLength"]
    require(isinstance(count,int) and count>0 and stride>=n and base>=v.get("byteOffset",0) and base+(count-1)*stride+n<=min(limit,len(binary)),"Accessor out of bounds")
    return [bytes(binary[base+i*stride:base+i*stride+n]) for i in range(count)]

def values(a, raw):
    return struct.unpack("<"+TYPES[a["componentType"]][0]*DIMS[a["type"]],raw)

def add_accessor(doc, buf, source, rows, target):
    require(rows,"Empty accessor")
    while len(buf)%4: buf.append(0)
    offset=len(buf); row_size=len(rows[0]); stride=(row_size+3)//4*4 if target==34962 else row_size
    payload=b"".join(row+b"\0"*(stride-row_size) for row in rows);buf.extend(payload)
    view={"buffer":0,"byteOffset":offset,"byteLength":len(payload),"target":target}
    if stride!=row_size: view["byteStride"]=stride
    views=doc.setdefault("bufferViews",[]); views.append(view)
    a={k:copy.deepcopy(v) for k,v in source.items() if k not in ("bufferView","byteOffset","count","min","max","sparse","extensions")}
    a.update(bufferView=len(views)-1,byteOffset=0,count=len(rows))
    if "min" in source or "max" in source:
        nums=[values(source,row) for row in rows]
        a["min"]=[min(x) for x in zip(*nums)];a["max"]=[max(x) for x in zip(*nums)]
    acc=doc.setdefault("accessors",[]);acc.append(a)
    return len(acc)-1

def primitive_data(doc, binary, p):
    require(p.get("mode",4)==4,"Only triangle primitives supported")
    require(not p.get("extensions") and not p.get("targets"),"Compressed/extended primitives and morph targets unsupported")
    require("POSITION" in p["attributes"],"Missing POSITION")
    attrs={k:read_accessor(doc,binary,i) for k,i in p["attributes"].items()}
    n=len(attrs["POSITION"])
    require(all(len(x)==n for x in attrs.values()),"Attribute counts disagree")
    for k,i in p["attributes"].items():
        a=doc["accessors"][i]
        if a["componentType"]==5126:
            require(all(math.isfinite(v) for row in attrs[k] for v in values(a,row)),"Nonfinite vertex attribute")
    if "indices" in p:
        a=doc["accessors"][p["indices"]]
        require(a["type"]=="SCALAR" and a["componentType"] in (5121,5123,5125),"Bad index type")
        indices=[values(a,row)[0] for row in read_accessor(doc,binary,p["indices"])]
    else: indices=list(range(n))
    require(len(indices)>0 and len(indices)%3==0 and all(0<=i<n for i in indices),"Invalid triangles")
    return attrs,indices

def partitions(indices, max_tri, max_vert):
    local={}; old=[]; new=[]
    for j in range(0,len(indices),3):
        triangle=indices[j:j+3]; added=len(set(triangle)-local.keys())
        if new and (len(new)//3>=max_tri or len(old)+added>max_vert):
            yield old,new
            local={}; old=[];new=[]
        for i in triangle:
            if i not in local: local[i]=len(old);old.append(i)
            new.append(local[i])
    if new: yield old,new

def prepare(source, binary, max_tri=20000, max_vert=60000):
    require(1<=max_tri<=20000 and 3<=max_vert<=60000,"Invalid Roblox mesh budget")
    require(not any("weights" in m for m in source.get("meshes",[])),"Morph targets unsupported")
    require(not any("weights" in n for n in source.get("nodes",[])),"Morph weights unsupported")
    require(not any(c.get("target",{}).get("path")=="weights" for a in source.get("animations",[]) for c in a.get("channels",[])),"Morph animation unsupported")
    out=copy.deepcopy(source); buf=bytearray(binary); report=[]; mapping={}; source_data={}
    meshes=out.get("meshes",[])
    require(len(meshes)>0,"No meshes in source")
    for mi,mesh in enumerate(source["meshes"]):
        require(not mesh.get("extensions"),"Extended mesh unsupported")
        chunks=[]
        for pi,p in enumerate(mesh["primitives"]):
            attrs,idx=primitive_data(source,binary,p); source_data[(mi,pi)]=(attrs,idx)
            for verts,tri in partitions(idx,max_tri,max_vert):
                q={k:copy.deepcopy(v) for k,v in p.items() if k not in ("attributes","indices")}
                q["attributes"]={}
                for name,rows in attrs.items():
                    a=source["accessors"][p["attributes"][name]]
                    q["attributes"][name]=add_accessor(out,buf,a,[rows[i] for i in verts],34962)
                q["indices"]=add_accessor(out,buf,{"componentType":5123,"type":"SCALAR","min":[0],"max":[len(verts)-1]},[struct.pack("<H",i) for i in tri],34963)
                chunk={"name":f'{mesh.get("name","mesh")}_wl_{mi}_{len(chunks)}',"primitives":[q]}
                if "extras" in mesh: chunk["extras"]=copy.deepcopy(mesh["extras"])
                chunks.append(chunk)
                report.append({"source_mesh":mi,"source_primitive":pi,"triangles":len(tri)//3,"vertices":len(verts)})
        require(chunks,"Empty mesh")
        # Replace source mesh index, append remaining chunks. All mesh records fit.
        indices=[mi]+list(range(len(meshes),len(meshes)+len(chunks)-1))
        meshes[mi]=chunks[0]; meshes.extend(chunks[1:]); mapping[mi]=indices
        for ri,idx in zip(range(len(report)-len(chunks),len(report)),indices): report[ri]["prepared_mesh"]=idx
    nodes=out.setdefault("nodes",[]); node_map=[]
    for ni,orig in enumerate(source.get("nodes",[])):
        if "mesh" not in orig: continue
        chunks=mapping[orig["mesh"]]
        if len(chunks)==1:
            node_map.append({"source_node":ni,"prepared_nodes":[ni]});continue
        parent=nodes[ni]; parent.pop("mesh",None); skin=parent.pop("skin",None)
        added=[]
        for j,mi in enumerate(chunks):
            child={"name":f'{orig.get("name","node")}_wlchunk_{ni}_{j}',"mesh":mi}
            if skin is not None: child["skin"]=skin
            added.append(len(nodes));nodes.append(child)
        parent.setdefault("children",[]).extend(added)
        node_map.append({"source_node":ni,"prepared_nodes":added})
    # Verify exact oriented corner records, including materials and all attributes.
    cursors={}
    for rec in report:
        key=rec["source_mesh"],rec["source_primitive"]
        p=source["meshes"][key[0]]["primitives"][key[1]]
        a,ix=source_data[key]
        q=out["meshes"][rec["prepared_mesh"]]["primitives"][0]
        b,jx=primitive_data(out,buf,q)
        start=cursors.get(key,0);end=start+len(jx)
        require(len(jx)==rec["triangles"]*3 and len(b["POSITION"])==rec["vertices"],"Chunk size mismatch")
        require(p.get("material")==q.get("material") and a.keys()==b.keys(),"Material/attribute mismatch")
        require(all(all(a[k][i]==b[k][j] for k in a) for i,j in zip(ix[start:end],jx)) and end<=len(ix),"Corner bytes changed")
        cursors[key]=end
    for mi,m in enumerate(source["meshes"]):
        for pi,p in enumerate(m["primitives"]):
            _,idx=source_data[(mi,pi)]
            require(cursors.get((mi,pi))==len(idx),"Triangle coverage changed")
    for k in ("skins","animations","materials","textures","images","scenes"):
        require(source.get(k)==out.get(k),f"Changed {k}")
    out["buffers"][0].update(byteLength=len(buf),uri="data:application/octet-stream;base64,"+base64.b64encode(buf).decode("ascii"))
    return out,report,node_map

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source");parser.add_argument("output")
    parser.add_argument("--units",choices=["meters","studs"],required=True)
    parser.add_argument("--max-triangles",type=int,default=20000)
    parser.add_argument("--max-vertices",type=int,default=60000)
    args=parser.parse_args()
    source,binary,raw=load(args.source)
    result,report,node_map=prepare(source,binary,args.max_triangles,args.max_vertices)
    encoded=json.dumps(result,separators=(",",":"),ensure_ascii=False,allow_nan=False).encode("utf-8")
    manifest={"format":"3JSPScene","version":1,"units":args.units,"asset":"model.gltf","source_sha256":sha(raw),"prepared_sha256":sha(encoded),"chunks":report,"node_mapping":node_map,
              "verification":{"oriented_corner_attribute_bytes":"equal","triangle_coverage":"equal","material_assignments":"equal","skin_and_animation_metadata":"unchanged","browser_render":"not_tested","studio_import":"not_tested"},
              "limitations":["Native rendering, skinning, timing, imported scale and performance must be independently verified.","Unsupported engine features cannot be silently approximated."]}
    dest=Path(args.output);dest.mkdir(parents=True,exist_ok=False)
    (dest/"model.gltf").write_bytes(encoded)
    (dest/"scene.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf-8")
    print(f"3JSPScene: {sum(x['triangles'] for x in report)} triangles in {len(report)} chunks. Source corner bytes matched. Native import unverified.")
if __name__=="__main__": main()
