-- Suffix for build.cjs. Run the generated command in a disposable local place.
assert(game.PlaceId==0 and game:GetService("RunService"):IsStudio(),"Use a blank unpublished test file")
assert(not workspace:FindFirstChild("TransferProbe"),"Remove the previous test fixture first")
local rig=data.rig
local function cf(v) return CFrame.new(table.unpack(v)) end
local model=Instance.new("Model")
model.Name="TransferProbe"
local parts,motors={},{}
for name,size in rig.sizes do
    local p=Instance.new("Part")
    p.Name=name
    p.Size=Vector3.new(table.unpack(size))
    p.Anchored=name==rig.root
    p.CanCollide=false
    p.CanTouch=false
    p.CanQuery=false
    p.Material=Enum.Material.SmoothPlastic
    p.Color=Color3.fromHex(colors[name] or "7794ad")
    p.Transparency=p.Anchored and 1 or 0
    p.Parent=model
    parts[name]=p
end
local root=parts[rig.root]
model.PrimaryPart=root
root.CFrame=CFrame.new(0,8,0)
for i,j in rig.joints do
    local m=Instance.new("Motor6D")
    m.Name=j.name
    m.C0=cf(j.c0)
    m.C1=cf(j.c1)
    m.Part0=parts[j.parent]
    m.Part1=parts[j.child]
    m.Part1.CFrame=m.Part0.CFrame*m.C0*m.C1:Inverse()
    m.Parent=m.Part0
    motors[i]=m
end
local ctrl=Instance.new("AnimationController")
ctrl.Parent=model
local animator=Instance.new("Animator")
animator.Parent=ctrl
local seq=create(data)
seq.Parent=model
model.Parent=workspace
local anim=Instance.new("Animation")
anim.AnimationId=game:GetService("AnimationClipProvider"):RegisterAnimationClip(seq)
local track=animator:LoadAnimation(anim)
local markerCount=0
local link=track:GetMarkerReachedSignal("Probe"):Connect(function() markerCount+=1 end)
track:Play(0,1,0)
local deadline=os.clock()+5
repeat task.wait() until track.Length>0 or os.clock()>deadline
assert(track.Length>0,"Clip failed to load")
local rows={}
-- Stop short of the non-looped endpoint. Capture before cleanup.
for _,t in sampleTimes do
    track.TimePosition=t
    for _=1,3 do game:GetService("RunService").Heartbeat:Wait() end
    local row={time=track.TimePosition,parts={},poses={}}
    for i,m in motors do
        row.parts[i]={root.CFrame:ToObjectSpace(m.Part1.CFrame):GetComponents()}
        row.poses[i]={m.Transform:GetComponents()}
    end
    table.insert(rows,row)
end
link:Disconnect()
local keys=seq:GetKeyframes()
table.sort(keys,function(a,b) return a.Time<b.Time end)
local changed,maximum,timeMax,components,markers=0,0,0,0,0
for i,k in keys do
    local f=data.frames[i]
    timeMax=math.max(timeMax,math.abs(k.Time-f.time))
    markers+=#k:GetMarkers()
    for n,j in rig.joints do
        local p=k:FindFirstChild(j.child,true)
        local values={p.CFrame:GetComponents()}
        for a,x in values do
            local delta=math.abs(x-f.poses[n][a])
            if delta~=0 then changed+=1 end
            maximum=math.max(maximum,delta)
            components+=1
        end
    end
end
local report={engine=version(),keys=#keys,length=track.Length,markers=markers,changed=changed,components=components,maxStored=maximum,maxTime=timeMax,rows=rows}
local result=game:GetService("HttpService"):JSONEncode(report)
print(result)
return result
