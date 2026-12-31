(function(g) {
  const B=g.Bridge,T=g.THREE
  function delta(a,b,size){
    const qa=new T.Quaternion().setFromRotationMatrix(a).normalize()
    const qb=new T.Quaternion().setFromRotationMatrix(b).normalize()
    const r=qa.invert().multiply(qb)
    const angle=2*Math.atan2(Math.hypot(r.x,r.y,r.z),Math.abs(r.w))*180/Math.PI
    let corner=0
    for(let i=0;i<8;i++){
      const v=B.V(...size.map((s,k)=>s*((i>>k)&1? .5:-.5)))
      corner=Math.max(corner,v.clone().applyMatrix4(a).distanceTo(v.applyMatrix4(b)))
    }
    const aa=B.pack(a),bb=B.pack(b)
    return {center:B.V().setFromMatrixPosition(a).distanceTo(B.V().setFromMatrixPosition(b)),
      degrees:angle,corner,changed:aa.filter((x,k)=>x!==bb[k]).length}
  }
  function compare(rig,row){
    const tree=Fixture.author(rig)(row.time)
    const frame=B.sample(tree,rig,row.time)
    const out={time:row.time,center:0,degrees:0,corner:0,jointDelta:0,changed:0,part:"-"}
    rig.joints.forEach(({child},i)=>{
      const d=delta(tree.parts.get(child).matrixWorld,B.unpack(row.parts[i]),rig.sizes[child])
      if(d.corner>out.corner) out.part=child
      for(const k of ["center","degrees","corner"])out[k]=Math.max(out[k],d[k])
      out.changed+=d.changed
      out.jointDelta=Math.max(out.jointDelta,...frame.poses[i].map((x,k)=>Math.abs(x-row.poses[i][k])))
    })
    return out
  }
  g.Metrics={delta,compare}
})(globalThis)
