// Run from lab/ with a new output path. This demonstrates a real Three AnimationMixer.
const {THREE:T,Bridge:B,fromWorlds,save}=require("./port.cjs")
const rig=require("./r6.json")
const tree=B.build(rig)
const slot=tree.slots.get("Right Arm")
slot.matrixAutoUpdate=true
const mixer=new T.AnimationMixer(slot)
const key=new T.QuaternionKeyframeTrack(".quaternion",[0,.5,1],
  [0,0,0,1, 0,0,Math.SQRT1_2,Math.SQRT1_2, 0,0,0,1])
const action=mixer.clipAction(new T.AnimationClip("Probe",1,[key]))
action.setLoop(T.LoopOnce,1)
action.clampWhenFinished=true
action.play()
const rows=[]
for(let i=0;i<=60;i++){
  const time=i/60
  mixer.setTime(time)
  tree.root.updateMatrixWorld(true)
  const parts=Object.fromEntries([...tree.parts].map(([name,node])=>[name,B.pack(node.matrixWorld)]))
  rows.push({time,parts,events:i===30?[{name:"Peak",value:"1"}]:[]})
}
const clip=fromWorlds(rig,rows)
if(Math.abs(clip.frames[30].poses[1][4]+1)>1e-6)throw Error("Bad rotation")
save(clip,process.argv[2]||"my-transfer")
