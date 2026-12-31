(function(g) {
  const {M,V,inv,mul,build,unpack,bake,meshData}=g.Bridge, T=g.THREE
  const colors={"Torso":0x325270,"Head":0xd9e6ef,"Right Arm":0xff904d,"Left Arm":0x35bdb1,"Right Leg":0x7794ad,"Left Leg":0x95b2cb}
  const rx=r=>M().makeRotationX(r),ry=r=>M().makeRotationY(r),rz=r=>M().makeRotationZ(r)
  const shift=(...a)=>M().makeTranslation(...a)
  function author(rig) {
    const tree=build(rig)
    return t=>{
      const a=Math.sin(t*Math.PI)**2, b=Math.sin(2*Math.PI*t)*a
      const moves={
        Torso:mul(shift(0,.125*a,0),ry(.5*a),rz(.09*b)),
        Head:ry(-.35*a),
        "Right Arm":mul(rx(1.48*a),rz(.42*a)),
        "Left Arm":rx(-.5*a),
        "Right Leg":rx(-.29*b),"Left Leg":rx(.38*b)
      }
      for(const j of rig.joints){
        const R=unpack(j.c0).setPosition(0,0,0)
        tree.slots.get(j.child).matrix.copy(mul(inv(R),moves[j.child]||M(),R))
      }
      return tree
    }
  }
  const clip=(rig,hz=60)=>bake(rig,1,hz,[{time:.375,name:"Probe",value:"quarter-turn-check"}],author(rig))
  function geometry(){
    // Clipped top-right corner. Front is -Z. Independent face vertices retain seams.
    const outline=[[-2,-1],[2,-1],[2,.25],[1.25,1],[-2,1]]
    const p=[],uv=[],idx=[]
    function face(pts,tex){
      const k=p.length/3
      pts.forEach((v,i)=>{p.push(...v);uv.push(...tex[i])})
      for(let i=1;i<pts.length-1;i++) idx.push(k,k+i,k+i+1)
    }
    for(const z of [-.5,.5]){
      const f=outline.map(([x,y])=>[x,y,z])
      if(z<0) f.reverse()
      face(f,f.map(([x,y])=>[(z<0?-x:x)/4+.5,.5-y/2]))
    }
    outline.forEach(([x,y],i)=>{
      const [u,v]=outline[(i+1)%5]
      face([[x,y,-.5],[u,v,-.5],[u,v,.5],[x,y,.5]],[[0,1],[1,1],[1,0],[0,0]])
    })
    const geo=new T.BufferGeometry()
    geo.setIndex(idx)
    geo.setAttribute("position",new T.Float32BufferAttribute(p,3))
    geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals()
    return geo
  }
  // TOP row first. UV origin top-left. Texture is explicitly flipY=false.
  const tile={size:64,colors:[[251,142,68],[53,189,177],[56,84,119],[220,234,244]]}
  function model(){
    const {size,colors}=tile, bytes=new Uint8Array(size*size*4)
    for(let y=0;y<size;y++) for(let x=0;x<size;x++)
      bytes.set([...colors[2*+(y>=size/2)+ +(x>=size/2)],255],(y*size+x)*4)
    const map=new T.DataTexture(bytes,size,size)
    map.colorSpace=T.SRGBColorSpace; map.flipY=false; map.needsUpdate=true
    const m=new T.Mesh(geometry(),new T.MeshStandardMaterial({map,metalness:.25,roughness:.625}))
    m.name="Witness"; return m
  }
  g.Fixture={author,clip,colors,geometry,model,tile,mesh:()=>({...meshData(geometry()),tile})}
})(globalThis)
