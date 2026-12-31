// Small static meshes only. Preserve local positions, optional image bytes and a rigid frame.
const fs=require("node:fs"),path=require("node:path")
const {Bridge:B}=require("./port.cjs")
function command(geometry,frame=B.M(),image=null){
  B.check(!geometry.groups.length,"Separate material groups first")
  B.check(geometry.drawRange.start===0&&(geometry.drawRange.count===Infinity||
    geometry.drawRange.count===(geometry.index?.count??geometry.attributes.position.count)),"Partial draw range")
  const data=B.meshData(geometry)
  data.frame=B.pack(frame)
  for(const field of ["p","n","uv"]){
    for(const v of data[field].flat())B.check(Math.fround(v)===v,"Attribute changes in float32")
  }
  for(let k=0;k<3;k++){
    const coords=data.p.map(v=>v[k]),lo=Math.min(...coords),hi=Math.max(...coords)
    B.check(hi>lo&&hi===-lo,"Center the local bounds and compensate the object frame before export")
  }
  let code=fs.readFileSync(path.join(__dirname,"../studio/Mesh.luau"),"utf8")
  const start=code.indexOf("part.CFrame="),end=code.indexOf("part.Parent=workspace")
  B.check(start>0&&end>start,"Review Mesh.luau template")
  let binding="part.CFrame=CFrame.new(table.unpack(data.frame))\nlocal byteCount=0\n"
  if(image){
    const {width:w,height:h,rgba}=image
    B.check(Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w*h<=16384,"Use a small diagnostic tile")
    B.check(rgba.length===4*w*h&&Array.from(rgba).every(n=>Number.isInteger(n)&&n>=0&&n<=255),"Expected top-first RGBA8")
    data.w=w;data.h=h;data.bytes=Array.from(rgba)
    binding+=`local img=assert(svc:CreateEditableImage({Size=Vector2.new(data.w,data.h)}))
local bytes=buffer.create(#data.bytes)
for i,v in data.bytes do buffer.writeu8(bytes,i-1,v) end
img:WritePixelsBuffer(Vector2.zero,img.Size,bytes)
local pixels=img:ReadPixelsBuffer(Vector2.zero,img.Size)
assert(buffer.tostring(pixels)==buffer.tostring(bytes),"Pixel mismatch")
part.TextureContent=Content.fromObject(img)
byteCount=buffer.len(pixels)
`
  }
  const suffix=code.slice(end).replace("rgbaBytes=buffer.len(pixels)","rgbaBytes=byteCount")
  B.check(suffix.includes("rgbaBytes=byteCount"),"Review byte report template")
  return "local data=game:GetService(\"HttpService\"):JSONDecode([===["+JSON.stringify(data)+"]===])\n"+
    code.slice(0,start)+binding+suffix
}
module.exports={command}
if(require.main===module){
  require("./fixture.js")
  const m=Fixture.model(),im=m.material.map.image
  const body=command(m.geometry,B.M().makeTranslation(6,8,0),{width:im.width,height:im.height,rgba:im.data})
  fs.writeFileSync(process.argv[2]||"Direct.command.luau",body,{flag:"wx"})
}
