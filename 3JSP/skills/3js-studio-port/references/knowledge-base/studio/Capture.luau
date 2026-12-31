-- Select one unanimated Motor6D model with unique part names in Studio Edit.
local function capture(model)
    local root = assert(model:FindFirstChild("HumanoidRootPart"), "Set the correct root")
    local rig = {root=root.Name, sizes={}, joints={}}
    local seen, q = {[root.Name]=true}, {root}
    local motors = {}
    local function components(c) return {c:GetComponents()} end
    for _,m in model:GetDescendants() do
        assert(not m:IsA("AnimationConstraint"), "Attachment rig needs its own adapter")
        if m:IsA("Motor6D") then
            assert(m.Part0 and m.Part1 and m.Enabled, "Broken or disabled motor")
            assert(m.Part0:IsDescendantOf(model) and m.Part1:IsDescendantOf(model), "External link")
            table.insert(motors,m)
        end
    end
    local i=1
    while i<=#q do
        local p=q[i]
        i+=1
        rig.sizes[p.Name]={p.Size.X,p.Size.Y,p.Size.Z}
        for _,m in motors do
            if m.Part0==p then
                local c=m.Part1
                assert(not seen[c.Name], "Duplicate name, cycle or second parent")
                seen[c.Name]=true
                table.insert(q,c)
                table.insert(rig.joints,{name=m.Name,parent=p.Name,child=c.Name,c0=components(m.C0),c1=components(m.C1)})
            end
        end
    end
    assert(#motors>0 and #rig.joints==#motors, "Missing or disconnected joints")
    return rig
end
local selected=game:GetService("Selection"):Get()
assert(#selected==1 and selected[1]:IsA("Model"),"Select one model")
local json=game:GetService("HttpService"):JSONEncode(capture(selected[1]))
print(json)
return json
