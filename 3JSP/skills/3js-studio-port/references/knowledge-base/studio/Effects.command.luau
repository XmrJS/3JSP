-- Run in the Client of a blank local Play session. A one-shot diagnostic, self-cleaning.
local run=game:GetService("RunService")
assert(game.PlaceId==0 and run:IsStudio() and run:IsClient(),"Use a blank local test client")
local holder=Instance.new("Part")
holder.Name="CurveProbe"
holder.Anchored=true
holder.Transparency=1
holder.CanCollide=false
holder.CanTouch=false
holder.CanQuery=false
holder.CFrame=CFrame.new(0,8,0)
holder.Parent=workspace
local function attachment(p,tangent)
    local x=tangent.Unit
    local ref=if math.abs(x.Y)<.95 then Vector3.yAxis else Vector3.zAxis
    local z=x:Cross(ref).Unit
    local a=Instance.new("Attachment")
    a.CFrame=CFrame.fromMatrix(p,x,z:Cross(x),z)
    a.Parent=holder
    return a
end
local v=Vector3.new
local p0,p1,p2,p3=v(-2,0,0),v(-1,2,0),v(1,2,0),v(2,0,0)
local beam=Instance.new("Beam")
beam.Attachment0=attachment(p0,p1-p0)
beam.Attachment1=attachment(p3,p3-p2)
beam.CurveSize0=(p1-p0).Magnitude
beam.CurveSize1=(p3-p2).Magnitude
beam.FaceCamera=true
beam.Width0=.12
beam.Width1=.04
beam.Segments=32
beam.Color=ColorSequence.new(Color3.fromRGB(92,235,226),Color3.fromRGB(110,145,251))
beam.Parent=holder
local spark=attachment(p0,Vector3.xAxis)
local emitter=Instance.new("ParticleEmitter")
emitter.Enabled=false
emitter.Rate=0
emitter.Speed=NumberRange.new(1,3)
emitter.Lifetime=NumberRange.new(.2,.4)
emitter.SpreadAngle=Vector2.new(45,45)
emitter.Size=NumberSequence.new(.2,0)
emitter.Transparency=NumberSequence.new(0,1)
emitter.Color=beam.Color
emitter.Parent=spark
local function path(u)
    local a=1-u
    return a^3*p0+3*a*a*u*p1+3*a*u*u*p2+u^3*p3
end
local seconds,bursts=0,0
repeat
    seconds+=run.Heartbeat:Wait()
    local u=math.min(1,seconds/.8)
    spark.Position=path(u)
    if u>=.5 and bursts==0 then
        emitter:Emit(12)
        bursts+=1
    end
until seconds>=.8
local err0=(beam.Attachment0.Position+beam.Attachment0.Axis*beam.CurveSize0-p1).Magnitude
local err1=(beam.Attachment1.Position-beam.Attachment1.Axis*beam.CurveSize1-p2).Magnitude
local report={controlError=math.max(err0,err1),endpointError=(spark.Position-p3).Magnitude,
    midpointY=path(.5).Y,bursts=bursts}
task.wait(.45)
holder:Destroy()
report.cleaned=holder.Parent==nil
print(game:GetService("HttpService"):JSONEncode(report))
return game:GetService("HttpService"):JSONEncode(report)
