// Reusable bridge for a project-owned tree. No Blender, server or npm dependency.
require("./vendor/three.js");require("./core.js")
const fs=require("node:fs"),path=require("node:path")
function literal(value){
  const json=JSON.stringify(value)
  if(json.includes("]===]"))throw Error("Unsafe delimiter")
  return 'game:GetService("HttpService"):JSONDecode([===['+json+']===])'
}
function command(clip){
  const seq=fs.readFileSync(path.join(__dirname,"../studio/Sequence.luau"),"utf8")
  return [
    'assert(game.PlaceId==0 and game:GetService("RunService"):IsStudio(),"Use a local blank Edit file")',
    "local data="+literal(clip),
    "local create=(function()\n"+seq+"\nend)()",
    'local folder=game:GetService("ServerStorage")',
    'assert(not folder:FindFirstChild("TransferProbe"),"Rename the old sequence before importing")',
    'local seq=create(data)',
    'seq.Parent=folder',
    'print(seq:GetFullName(),#seq:GetKeyframes())',
    'return seq'
  ].join("\n")
}
function save(clip,directory){
  fs.mkdirSync(directory,{recursive:true})
  const files=[["clip.json",JSON.stringify(clip)],["Sequence.command.luau",command(clip)]]
  if(files.some(([name])=>fs.existsSync(path.join(directory,name))))throw Error("Use a new output directory")
  for(const [name,body] of files)fs.writeFileSync(path.join(directory,name),body+"\n",{flag:"wx"})
}
// Each world frame must already be in the target axes and studs, without scale.
// Use this when the caller can evaluate exact original keys and additional probes itself.
function fromWorlds(rig,rows){
  const B=Bridge
  B.build(rig)
  B.check(rows.length>1&&rows[0].time===0,"Start at zero")
  const frames=rows.map(({time,parts,events=[]},i)=>{
    B.check(Number.isFinite(time)&&Number.isFinite(Math.fround(time))&&(!i||Math.fround(time)>Math.fround(rows[i-1].time)),"Duplicate or invalid time")
    const read=name=>B.unpack(parts[name])
    const poses=rig.joints.map(j=>B.pack(B.solve(j,read(j.parent),read(j.child))))
    return {time,poses,events:events.map(({name,value=""})=>{
      B.check(typeof name==="string"&&name.length>0&&typeof value==="string","Expected marker strings")
      return {time,name,value}
    })}
  })
  return {version:1,rig,frames}
}
module.exports={THREE,Bridge,fromWorlds,command,save}
if(require.main===module){
  const [file,out]=process.argv.slice(2)
  if(!file||!out)throw Error("node port.cjs input.json new-directory")
  const {rig,rows}=JSON.parse(fs.readFileSync(file,"utf8"))
  save(fromWorlds(rig,rows),out)
}
