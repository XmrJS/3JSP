// All matrices are rigid. The public interchange is [x,y,z, r00,r01,r02, r10,...,r22].
(function (g) {
  const T=g.THREE, M=()=>new T.Matrix4(), V=(...x)=>new T.Vector3(...x)
  const check=(ok,message)=>{if(!ok) throw Error(message)}
  function rigid(m) {
    const e=m.elements
    const a=V(),b=V(),c=V()
    m.extractBasis(a,b,c)
    const error=Math.max(...[a.lengthSq()-1,b.lengthSq()-1,c.lengthSq()-1,
      a.dot(b),a.dot(c),b.dot(c),m.determinant()-1,e[3],e[7],e[11],e[15]-1].map(Math.abs))
    check(e.every(Number.isFinite)&&error<1e-5,"Scale, reflection, shear or nonfinite matrix")
    return m
  }
  function unpack(v) {
    check(v?.length===12 && v.every(Number.isFinite),"Expected 12 finite values")
    const [x,y,z,a,b,c,d,e,f,h,i,j]=v
    return rigid(M().set(a,b,c,x,d,e,f,y,h,i,j,z,0,0,0,1))
  }
  function pack(m) {
    const e=rigid(m).elements
    return [12,13,14,0,4,8,1,5,9,2,6,10].map(i=>e[i])
  }
  const inv=m=>m.clone().invert()
  const mul=(...ms)=>ms.reduce((a,b)=>a.multiply(b),M())
  const solve=(j,p,c)=>mul(inv(unpack(j.c0)),inv(p),c,unpack(j.c1))
  const fk=(j,p,t)=>mul(p,unpack(j.c0),t,inv(unpack(j.c1)))
  function build(rig){
    const parts=new Map(), slots=new Map()
    const node=(name,parent,m=M())=>{
      const n=new T.Group(); n.name=name; n.matrixAutoUpdate=false; n.matrix.copy(m)
      if(parent) parent.add(n)
      return n
    }
    const root=node(rig.root); parts.set(rig.root,root)
    for(const j of rig.joints){
      check(parts.has(j.parent)&&!parts.has(j.child),"Use a rooted tree in parent-first order")
      const socket=node(j.name+"/bind",parts.get(j.parent),unpack(j.c0))
      const slot=node(j.name+"/delta",socket)
      slots.set(j.child,slot)
      parts.set(j.child,node(j.child,slot,inv(unpack(j.c1))))
    }
    return {root,parts,slots}
  }
  function sample(tree,rig,time){
    // Force propagation even when the groups have matrixAutoUpdate=false.
    let top=tree.root
    while(top.parent) top=top.parent
    top.updateMatrixWorld(true)
    const world=name=>tree.parts.get(name).matrixWorld
    return {time,poses:rig.joints.map(j=>pack(solve(j,world(j.parent),world(j.child))))}
  }
  function bake(rig,duration,hz,events,evaluate){
    check(duration>0&&hz>0&&Number.isFinite(duration*hz)&&duration*hz<100000,"Invalid sample range")
    const times=new Set([0,duration])
    for(let i=1;i<duration*hz;i++) if(i/hz<duration) times.add(i/hz)
    for(const e of events) {
      check(Number.isFinite(e.time)&&e.time>=0&&e.time<=duration&&e.name,"Bad event")
      times.add(e.time)
    }
    const frames=[...times].sort((a,b)=>a-b).map((t,i,ts)=>{
      check(!i||Math.fround(t)>Math.fround(ts[i-1]),"Times merge in float32. Reconcile them explicitly")
      return {...sample(evaluate(t),rig,t),events:events.filter(e=>e.time===t)}
    })
    return {version:1,rig,frames}
  }
  // Evaluate the rigid part frames of a captured tree, never the skinned inverse bind matrices.
  function worlds(rig,poses,base=M()){
    const out=new Map([[rig.root,base]])
    rig.joints.forEach((j,i)=>out.set(j.child,fk(j,out.get(j.parent),unpack(poses[i]))))
    return out
  }
  function meshData(geometry) {
    const a=geometry.attributes
    check(a.position&&a.normal&&a.uv&&!geometry.morphAttributes.position&&!a.skinIndex,"Need static positions, normals and UV0")
    const count=a.position.count
    check(a.position.itemSize===3&&a.normal.itemSize===3&&a.uv.itemSize===2&&a.normal.count===count&&a.uv.count===count,"Bad attributes")
    const values=attr=>Array.from({length:count},(_,i)=>Array.from({length:attr.itemSize},(_,k)=>attr.getComponent(i,k)))
    const indices=geometry.index?Array.from(geometry.index.array):Array.from({length:count},(_,i)=>i)
    check(count>0&&count<=60000&&indices.length>0&&indices.length%3===0&&indices.length<=60000&&indices.every(i=>Number.isInteger(i)&&i>=0&&i<count),"Bad indices or mesh budget")
    const p=values(a.position),n=values(a.normal),uv=values(a.uv)
    check([...p,...n,...uv].flat().every(Number.isFinite)&&n.every(v=>Math.abs(Math.hypot(...v)-1)<1e-5),"Invalid vertices")
    for(let i=0;i<indices.length;i+=3){
      const [x,y,z]=indices.slice(i,i+3).map(k=>V(...p[k]))
      check(y.sub(x).cross(z.sub(x)).lengthSq()>0,"Degenerate triangle")
    }
    return {p,n,uv,indices}
  }
  g.Bridge={M,V,check,rigid,unpack,pack,inv,mul,solve,fk,build,sample,bake,worlds,meshData}
})(globalThis)
