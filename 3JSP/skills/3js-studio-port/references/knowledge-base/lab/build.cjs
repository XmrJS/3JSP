// Run from this directory. Output always goes to generated/ under lab/.
const fs=require("node:fs"),path=require("node:path")
process.chdir(__dirname)
require("./vendor/three.js");require("./core.js");require("./fixture.js")
const read=p=>fs.readFileSync(p,"utf8").trim()
const rig=JSON.parse(read(process.argv[2]||"r6.json"))
const hz=Number(process.argv[3]||120)
const data=Fixture.clip(rig,hz)
const colors=Object.fromEntries(Object.entries(Fixture.colors).map(([k,v])=>[k,v.toString(16).padStart(6,"0")]))
const literal=value=>{
  const json=JSON.stringify(value)
  if(json.includes("]===]")) throw Error("Unsafe delimiter")
  return 'game:GetService("HttpService"):JSONDecode([===['+json+']===])'
}
fs.mkdirSync("generated",{recursive:true})
const save=(p,v)=>fs.writeFileSync("generated/"+p,v+"\n")
save("clip.json",JSON.stringify(data))
save("rig.js","globalThis.rig="+JSON.stringify(rig))
const seq=read("../studio/Sequence.luau")
save("Animation.command.luau",[
  "local data="+literal(data),"local colors="+literal(colors),
  "local sampleTimes={0,.125,.25,.375,.5,.625,.75,.875,.993,.2833333333333333,.3416666666666667,.5}",
  "local create=(function()\n"+seq+"\nend)()",read("../studio/Probe.luau")
].join("\n"))
save("Mesh.command.luau","local data="+literal(Fixture.mesh())+"\n"+read("../studio/Mesh.luau"))
console.log(THREE.REVISION,data.frames.length+" frames",rig.joints.length+" channels")
