import base64, json, struct, tempfile, unittest, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
import prepare as wl

def fixture(tris=40001):
    # Shared vertices, normals, normalized byte weights and integer joints;
    # every byte is copied, not re-encoded. Two material primitives.
    b=bytearray(); views=[]; ac=[]
    def add(rows,typ,comp,**extra):
        while len(b)%4:b.append(0)
        p=b"".join(rows);o=len(b);b.extend(p);views.append({"buffer":0,"byteOffset":o,"byteLength":len(p)})
        ac.append({"bufferView":len(views)-1,"componentType":comp,"type":typ,"count":len(rows),**extra});return len(ac)-1
    pos=add([struct.pack("<fff",*x) for x in [(0,0,0),(1,0,0),(0,1,0)]],"VEC3",5126,min=[0,0,0],max=[1,1,0])
    nor=add([struct.pack("<fff",0,0,1)]*3,"VEC3",5126)
    uv=add([struct.pack("<ff",*x) for x in [(0,0),(1,0),(0,1)]],"VEC2",5126)
    joints=add([bytes([0,1,0,0])]*3,"VEC4",5121)
    weights=add([bytes([128,127,0,0])]*3,"VEC4",5121,normalized=True)
    index=add([struct.pack("<H",i) for i in [0,1,2]*tris],"SCALAR",5123)
    idx2=add([struct.pack("<H",i) for i in [2,0,1]],"SCALAR",5123)
    attrs={"POSITION":pos,"NORMAL":nor,"TEXCOORD_0":uv,"JOINTS_0":joints,"WEIGHTS_0":weights}
    m={"asset":{"version":"2.0"},"buffers":[{"byteLength":len(b)}],"bufferViews":views,"accessors":ac,
       "meshes":[{"name":"test","primitives":[{"attributes":attrs,"indices":index,"material":0},{"attributes":attrs,"indices":idx2,"material":1}]}],
       "materials":[{},{}],"nodes":[{"name":"moving","mesh":0,"skin":0,"translation":[3,4,5],"children":[1]},{"name":"joint","children":[2]},{"name":"joint2"}],
       "skins":[{"joints":[1,2]}],"scenes":[{"nodes":[0]}],"scene":0}
    return m,bytes(b)

class Tests(unittest.TestCase):
    def test_large_split(self):
        d,b=fixture();out,report,nodes=wl.prepare(d,b)
        self.assertEqual([x["triangles"] for x in report],[20000,20000,1,1])
        self.assertEqual(out["nodes"][0]["translation"],[3,4,5])
        self.assertEqual(out["nodes"][0]["children"][0],1)
        self.assertEqual(len(nodes[0]["prepared_nodes"]),4)
        self.assertEqual(out["skins"],d["skins"])
        for n in nodes[0]["prepared_nodes"]:self.assertEqual(out["nodes"][n]["skin"],0)
        self.assertEqual([out["meshes"][x["prepared_mesh"]]["primitives"][0]["material"] for x in report],[0,0,0,1])
        binary=base64.b64decode(out["buffers"][0]["uri"].split(",",1)[1])
        for x in report:
            p=out["meshes"][x["prepared_mesh"]]["primitives"][0]
            a,idx=wl.primitive_data(out,binary,p)
            self.assertEqual(a["WEIGHTS_0"],[bytes([128,127,0,0])]*3)
            self.assertLessEqual(len(idx)//3,20000)
    def test_vertex_budget(self):
        parts=list(wl.partitions([0,1,2,2,3,4],20,3));self.assertEqual(parts,[([0,1,2],[0,1,2]),([2,3,4],[0,1,2])])
    def test_invalid_budget(self):
        d,b=fixture(1)
        with self.assertRaises(ValueError):wl.prepare(d,b,20001)
    def test_unsupported(self):
        d,b=fixture(1);d["meshes"][0]["primitives"][0]["mode"]=1
        with self.assertRaises(ValueError):wl.prepare(d,b)
    def test_nonindexed(self):
        d,b=fixture(1);d["meshes"][0]["primitives"][0].pop("indices")
        _,rep,_=wl.prepare(d,b)
        self.assertEqual(sum(r["triangles"] for r in rep),2)
    def test_embedded_fixture(self):
        d,b,_=wl.load(Path(__file__).resolve().parents[1]/"references/knowledge-base/lab/Witness.glb")
        _,rep,_=wl.prepare(d,b,5)
        self.assertEqual(sum(r["triangles"] for r in rep),16)
        self.assertTrue(all(r["triangles"]<=5 for r in rep))

if __name__=="__main__":unittest.main()
