const $=id=>document.getElementById(id),T=THREE,B=Bridge
const renderer=new T.WebGLRenderer({canvas:$("canvas"),antialias:true,preserveDrawingBuffer:true})
const cam=new T.PerspectiveCamera(35,1,.05,100)
let isMesh=false,binary,scenes=[],meshStats
const rig=records.rig
function stage(){
  const s=new T.Scene()
  s.background=new T.Color(0xe4ebf2)
  const light=new T.DirectionalLight(0xfff3e7,2.1)
  light.position.set(-2,5,-4)
  s.add(light,new T.AmbientLight(0xffffff,1.65))
  return s
}
const rigs=[stage(),stage()],meshes=[stage(),stage()]
for(const s of rigs) for(const {child} of rig.joints){
  const m=new T.Mesh(new T.BoxGeometry(...rig.sizes[child]),new T.MeshStandardMaterial({color:Fixture.colors[child]}))
  m.name=child;m.matrixAutoUpdate=false;s.add(m)
}
function render(){
  const w=$("canvas").clientWidth,h=$("canvas").clientHeight,half=Math.floor(w/2)
  renderer.setSize(w,h,false);renderer.setScissorTest(true)
  cam.aspect=half/h
  const d=(isMesh?7.8:11.5)*Math.max(1,.92/cam.aspect)
  const dir=[[-.5,.25,-1],[0,0,-1],[-1,0,0],[0,0,1]][$("view").selectedIndex]
  const target=B.V(0,isMesh?0:-.5,0)
  cam.position.copy(B.V(...dir).normalize().multiplyScalar(d).add(target))
  cam.lookAt(target);cam.updateProjectionMatrix()
  scenes.forEach((s,i)=>{
    const x=i*(half+1)
    renderer.setViewport(x,0,half,h);renderer.setScissor(x,0,half,h);renderer.render(s,cam)
  })
}
function stats(rows){
  $("stats").replaceChildren(...rows.map(([k,v])=>{
    const d=document.createElement("div"),title=document.createElement("b"),value=document.createElement("span")
    title.textContent=k;value.textContent=v;d.append(title,value);return d
  }))
}
function refresh(){
  $("motion").classList.toggle("active",!isMesh);$("model").classList.toggle("active",isMesh)
  $("save").hidden=!isMesh;$("controls").hidden=isMesh
  scenes=isMesh?meshes:rigs
  if(isMesh){
    $("destination").textContent="Reopened GLB"
    $("note").textContent="Both views use Three.js. This checks GLB export and reload. The separate Roblox EditableMesh test read back 16 triangles and 16,384 RGBA bytes. Studio shading has not been compared."
    stats(meshStats)
  }else{
    const report=records[$("rate").value]
    const rows=report.rows.slice(0,-1).sort((a,b)=>a.time-b.time)
    $("time").max=rows.length-1
    const row=rows[+$("time").value], d=Metrics.compare(rig,row)
    const source=Fixture.author(rig)(row.time)
    B.sample(source,rig,row.time)
    rig.joints.forEach(({child},i)=>{
      rigs[0].getObjectByName(child).matrix.copy(source.parts.get(child).matrixWorld)
      rigs[1].getObjectByName(child).matrix.copy(B.unpack(row.parts[i]))
    })
    rigs.forEach(s=>s.updateMatrixWorld(true))
    $("seconds").textContent=row.time.toFixed(5)+" s"
    $("destination").textContent="Studio transforms"
    $("note").textContent="Left uses the source function. Right uses recorded Roblox part frames rendered in Three.js. The slider visits actual Play samples. Both views use identical lighting and box geometry. This isolates movement and does not compare the two renderers."
    stats([["Stored keys",report.keys],["Max corner · studs",d.corner.toPrecision(4)],["Max angle · deg",d.degrees.toPrecision(4)],["Worst corner",d.part]])
  }
  render()
}
async function inspect(){
  const source=Fixture.model();meshes[0].add(source)
  binary=await new T.GLTFExporter().parseAsync(source,{binary:true,trs:true,onlyVisible:true})
  const gltf=await new T.GLTFLoader().parseAsync(binary,"")
  const m=gltf.scene.getObjectByName("Witness")
  meshes[1].add(gltf.scene)
  const original=Fixture.mesh(),copy=B.meshData(m.geometry)
  const differences={}
  for(const key of ["p","n","uv","indices"]){
    const from=original[key].flat(),to=copy[key].flat()
    differences[key]=from.filter((x,i)=>x!==to[i]).length+Math.abs(from.length-to.length)
  }
  const pixels=document.createElement("canvas")
  pixels.width=pixels.height=64
  const ctx=pixels.getContext("2d");ctx.drawImage(m.material.map.image,0,0)
  const data=ctx.getImageData(0,0,64,64).data
  differences.bytes=data.filter((x,i)=>x!==source.material.map.image.data[i]).length
  source.updateMatrixWorld(true);gltf.scene.updateMatrixWorld(true)
  differences.transform=source.matrixWorld.elements.filter((x,i)=>x!==m.matrixWorld.elements[i]).length
  differences.material=+(m.material.roughness!==.625)+ +(m.material.metalness!==.25)
  window.audit={differences,bytes:binary.byteLength,revision:T.REVISION}
  meshStats=[["Triangles",copy.indices.length/3],["Position changes",differences.p],["UV changes",differences.uv],["RGBA changes",differences.bytes]]
  $("model").disabled=false
  if(Object.values(differences).some(Boolean)) $("status").textContent=JSON.stringify(differences)
}
$("model").disabled=true
$("motion").onclick=()=>{isMesh=false;refresh()}
$("model").onclick=()=>{isMesh=true;refresh()}
$("time").oninput=$("rate").onchange=$("view").onchange=refresh
$("save").onclick=()=>{
  const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([binary],{type:"model/gltf-binary"}))
  link.download="Witness.glb";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
window.onresize=render
refresh();inspect().catch(e=>{$("status").textContent=e.stack;console.error(e)})
