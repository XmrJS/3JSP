const assert=require("node:assert/strict"),fs=require("node:fs")
process.chdir(__dirname)
require("./vendor/three.js");require("./core.js");require("./fixture.js");require("./metrics.js")
const rig=require("./r6.json"), T=THREE
const {M,V,pack,unpack,mul,inv,solve,fk,build,sample,bake,worlds,meshData}=Bridge
const near=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<=tol,a+" != "+b)
const same=(a,b)=>a.elements.forEach((v,i)=>near(v,b.elements[i]))
const tree=build(rig),rest=sample(tree,rig,0)
const expected=[[0,0,0],[1.5,0,0],[-1.5,0,0],[.5,-2,0],[-.5,-2,0],[0,1.5,0]]
rig.joints.forEach((j,i)=>{
  same(unpack(rest.poses[i]),M())
  same(tree.parts.get(j.child).matrixWorld,M().makeTranslation(...expected[i]))
})
const turn=M().makeRotationY(Math.PI/2).setPosition(5,6,7)
assert.deepEqual(pack(turn).map(x=>Math.round(x+0)),[5,6,7,0,0,1,0,1,0,-1,0,0])
same(unpack(pack(turn)),turn)
assert.throws(()=>pack(M().makeScale(-1,1,1)))
assert.throws(()=>pack(M().makeScale(1,2,1)))
assert.throws(()=>unpack([NaN]))
assert.throws(()=>build({...rig,joints:rig.joints.slice().reverse()}))
for(let i=0;i<300;i++){
  const j=rig.joints[i%6],p=M().makeRotationY(i*.07).setPosition(i*.01,2,-3)
  const t=mul(M().makeRotationZ(.13*i),M().makeRotationX(.17*i)).setPosition(.25,.125,-.5)
  same(solve(j,p,fk(j,p,t)),t)
}
const source=Fixture.author(rig)
const a=sample(source(.5),rig,.5)
near(a.poses[0][2],.125)
near(tree.parts.get("Right Arm").matrixWorld.elements[12],1.5)
const world=worlds(rig,a.poses)
const j=rig.joints[1]
near(V(...j.c1.slice(0,3)).applyMatrix4(world.get(j.child)).distanceTo(V(...j.c0.slice(0,3)).applyMatrix4(world.get(j.parent))),0)
assert.ok(world.get(j.child).elements[14]<-1)
const clip=Fixture.clip(rig)
assert.equal(clip.frames.length,62)
assert.equal(clip.frames.find(f=>f.time===.375).events[0].name,"Probe")
assert.equal(clip.frames.at(-1).time,1)
assert.throws(()=>bake(rig,1,2,[{time:.50000000001,name:"collision"}],source))
const mesh=Fixture.mesh()
assert.equal(mesh.p.length,30);assert.equal(mesh.indices.length,48)
let volume=0
for(let i=0;i<48;i+=3){
  const [a,b,c]=mesh.indices.slice(i,i+3).map(k=>V(...mesh.p[k]))
  volume+=a.dot(b.clone().cross(c))/6
  near(b.sub(a).cross(c.sub(a)).normalize().dot(V(...mesh.n[mesh.indices[i]])),1,1e-6)
}
near(volume,8-.75*.75/2)
const bad=Fixture.geometry();bad.index.array[1]=bad.index.array[0]
assert.throws(()=>meshData(bad))
// A real Mixer path. Positions and quaternions on driven nodes require auto updates.
const mixed=build(rig),slot=mixed.slots.get("Right Arm")
slot.matrixAutoUpdate=true
const mixer=new T.AnimationMixer(slot)
const track=new T.QuaternionKeyframeTrack(".quaternion",[0,1],[0,0,0,1,0,0,1,0])
const action=mixer.clipAction(new T.AnimationClip("half",1,[track]))
action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
for(const time of [0,.5,1]){
  mixer.setTime(time)
  same(unpack(sample(mixed,rig,time).poses[1]),M().makeRotationZ(Math.PI*time))
}
console.log("PASS | Three r"+T.REVISION+" | rest, axes, 300 FK solves, pivot, invalid inputs, time, mesh, real mixer")
for(const file of process.argv.length>2?process.argv.slice(2):["../evidence/playback.json"]){
  const report=JSON.parse(fs.readFileSync(file,"utf8"))
  assert.ok(report.rows.length>0&&report.length===1&&report.markers===1)
  const rows=report.rows.map(r=>Metrics.compare(rig,r))
  console.log(file,report.keys,"keys | changed stored components",report.changed,"of",report.components)
  console.table(rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,typeof v==="number"?+v.toPrecision(5):v]))))
  if(process.env.EXACT==="1") assert.ok(!report.changed&&!report.maxTime&&rows.every(r=>!r.changed&&!r.jointDelta),"Strict equality failed")
  else assert.ok(rows.every(r=>r.corner<.01&&r.degrees<.25),"Regression guard failed")
}
