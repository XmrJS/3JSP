local data=game:GetService("HttpService"):JSONDecode([===[{"p":[[-2,1,-0.5],[1.25,1,-0.5],[2,0.25,-0.5],[2,-1,-0.5],[-2,-1,-0.5],[-2,-1,0.5],[2,-1,0.5],[2,0.25,0.5],[1.25,1,0.5],[-2,1,0.5],[-2,-1,-0.5],[2,-1,-0.5],[2,-1,0.5],[-2,-1,0.5],[2,-1,-0.5],[2,0.25,-0.5],[2,0.25,0.5],[2,-1,0.5],[2,0.25,-0.5],[1.25,1,-0.5],[1.25,1,0.5],[2,0.25,0.5],[1.25,1,-0.5],[-2,1,-0.5],[-2,1,0.5],[1.25,1,0.5],[-2,1,-0.5],[-2,-1,-0.5],[-2,-1,0.5],[-2,1,0.5]],"n":[[0,0,-1],[0,0,-1],[0,0,-1],[0,0,-1],[0,0,-1],[0,0,1],[0,0,1],[0,0,1],[0,0,1],[0,0,1],[0,-1,0],[0,-1,0],[0,-1,0],[0,-1,0],[1,0,0],[1,0,0],[1,0,0],[1,0,0],[0.7071067690849304,0.7071067690849304,0],[0.7071067690849304,0.7071067690849304,0],[0.7071067690849304,0.7071067690849304,0],[0.7071067690849304,0.7071067690849304,0],[0,1,0],[0,1,0],[0,1,0],[0,1,0],[-1,0,0],[-1,0,0],[-1,0,0],[-1,0,0]],"uv":[[1,0],[0.1875,0],[0,0.375],[0,1],[1,1],[0,1],[1,1],[1,0.375],[0.8125,0],[0,0],[0,1],[1,1],[1,0],[0,0],[0,1],[1,1],[1,0],[0,0],[0,1],[1,1],[1,0],[0,0],[0,1],[1,1],[1,0],[0,0],[0,1],[1,1],[1,0],[0,0]],"indices":[0,1,2,0,2,3,0,3,4,5,6,7,5,7,8,5,8,9,10,11,12,10,12,13,14,15,16,14,16,17,18,19,20,18,20,21,22,23,24,22,24,25,26,27,28,26,28,29],"tile":{"size":64,"colors":[[251,142,68],[53,189,177],[56,84,119],[220,234,244]]}}]===])
-- Suffix for build.cjs. Geometry in local studs, centered bounds, UVs top-down.
assert(game.PlaceId==0 and game:GetService("RunService"):IsStudio(),"Use a blank unpublished test file")
assert(not workspace:FindFirstChild("MeshProbe"),"Remove the previous test fixture first")
local svc=game:GetService("AssetService")
local m=assert(svc:CreateEditableMesh(),"EditableMesh unavailable")
local verts,normals,uvs={},{},{}
for i,p in data.p do
    verts[i]=m:AddVertex(Vector3.new(table.unpack(p)))
    normals[i]=m:AddNormal(Vector3.new(table.unpack(data.n[i])))
    uvs[i]=m:AddUV(Vector2.new(table.unpack(data.uv[i])))
end
local changes,worst=0,0
local function compare(list,expected)
    for k,v in list do
        local delta=math.abs(v-expected[k])
        if delta>0 then changes+=1 end
        worst=math.max(worst,delta)
    end
end
for i=1,#data.indices,3 do
    local a,b,c=data.indices[i]+1,data.indices[i+1]+1,data.indices[i+2]+1
    local f=m:AddTriangle(verts[a],verts[b],verts[c])
    m:SetFaceNormals(f,{normals[a],normals[b],normals[c]})
    m:SetFaceUVs(f,{uvs[a],uvs[b],uvs[c]})
    local vid,nid,tid=m:GetFaceVertices(f),m:GetFaceNormals(f),m:GetFaceUVs(f)
    for k,j in {a,b,c} do
        assert(vid[k]==verts[j],"Winding/index mismatch")
        local p,n,u=m:GetPosition(vid[k]),m:GetNormal(nid[k]),m:GetUV(tid[k])
        compare({p.X,p.Y,p.Z},data.p[j])
        compare({n.X,n.Y,n.Z},data.n[j])
        compare({u.X,u.Y},data.uv[j])
    end
end
local part=svc:CreateMeshPartAsync(Content.fromObject(m))
part.Name="MeshProbe"
part.Anchored=true
part.CanCollide=false
part.CanTouch=false
part.CanQuery=false
part.Material=Enum.Material.SmoothPlastic
part.Color=Color3.new(1,1,1)
part.CFrame=CFrame.new(6,8,0)
local s=data.tile.size
local img=assert(svc:CreateEditableImage({Size=Vector2.new(s,s)}),"No image budget")
local bytes=buffer.create(s*s*4)
for y=0,s-1 do
    for x=0,s-1 do
        local color=data.tile.colors[1+(if x>=s/2 then 1 else 0)+(if y>=s/2 then 2 else 0)]
        local k=(y*s+x)*4
        for n=1,3 do buffer.writeu8(bytes,k+n-1,color[n]) end
        buffer.writeu8(bytes,k+3,255)
    end
end
img:WritePixelsBuffer(Vector2.zero,img.Size,bytes)
local pixels=img:ReadPixelsBuffer(Vector2.zero,img.Size)
assert(buffer.tostring(pixels)==buffer.tostring(bytes),"Pixel mismatch")
part.TextureContent=Content.fromObject(img)
part.Parent=workspace
local result={engine=version(),vertices=#m:GetVertices(),faces=#m:GetFaces(),different=changes,maxDelta=worst,
    size={part.Size.X,part.Size.Y,part.Size.Z},rgbaBytes=buffer.len(pixels)}
print(game:GetService("HttpService"):JSONEncode(result))
return game:GetService("HttpService"):JSONEncode(result)
