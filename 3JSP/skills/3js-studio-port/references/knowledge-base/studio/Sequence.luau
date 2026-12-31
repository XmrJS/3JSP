-- This file is a ModuleScript body. build.cjs also embeds it in a standalone command.
local function create(data)
    assert(data.version==1 and #data.frames>=2,"Expected a version 1 clip")
    local rig=data.rig
    local seq=Instance.new("KeyframeSequence")
    seq.Name="TransferProbe"
    seq.Priority=Enum.AnimationPriority.Action
    seq.Loop=false
    local last=-1
    for i,f in data.frames do
        assert(#f.poses==#rig.joints,"Channel count")
        local k=Instance.new("Keyframe")
        k.Time=f.time
        assert(k.Time>last and (i~=1 or k.Time==0),"Time collision or missing zero")
        last=k.Time
        k.Name="Sample_"..i
        local root=Instance.new("Pose")
        root.Name=rig.root
        root.CFrame=CFrame.identity
        k:AddPose(root)
        local parents={[root.Name]=root}
        for n,j in rig.joints do
            assert(parents[j.parent] and not parents[j.child],"Invalid pose tree")
            local p=Instance.new("Pose")
            p.Name=j.child
            assert(#f.poses[n]==12,"Invalid CFrame")
            p.CFrame=CFrame.new(table.unpack(f.poses[n]))
            p.EasingStyle=Enum.PoseEasingStyle.Linear
            parents[j.parent]:AddSubPose(p)
            parents[j.child]=p
        end
        for _,e in f.events do
            local marker=Instance.new("KeyframeMarker")
            marker.Name=e.name
            marker.Value=e.value or ""
            k:AddMarker(marker)
        end
        seq:AddKeyframe(k)
    end
    return seq
end
return create
