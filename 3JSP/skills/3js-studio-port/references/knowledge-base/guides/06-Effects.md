# 06 · Reconstruct motion, particles and deformation

Start with the visible behavior and the controls that generate it. Keep a reference timeline of onset, peak, release and last visible frame. Record coordinate space, source scale, velocity, camera dependence, blending, seed and attachment path. Separate a deterministic trajectory from the way each engine draws it.

## Motion with a shared clock

Use seconds from one start time. For duration D calculate `u = clamp((now − start) / D, 0, 1)`. Evaluate the original curve at u. Stepping by a fixed amount per rendered frame produces different motion at 30 and 144 fps. A forward event fires when `previous < eventTime <= current`. Handle time zero, reverse, seek and loop wrap deliberately. Scrubbing should not accidentally replay gameplay.

For a Three.js Group moving rigidly, use CFrame or Model:PivotTo with a saved pivot. For per-frame rotations around a socket, use the rig equation. Native TweenService is convenient only when its easing and interpolation match. For an analytic path use the original functions in Luau. If using smoothing with constant target and decay k, `alpha = 1 − exp(−k dt)` avoids frame-dependent smoothing. Match the original integrator for variable targets and physics.

## A tested cubic beam

[Effects.command.luau](../studio/Effects.command.luau) ran in a local Play client. It created a native beam, moved an emitter along the same cubic, triggered one burst and cleaned up. The four control points, in holder-local studs, were (−2,0,0), (−1,2,0), (1,2,0), (2,0,0).

```text
C(u) = (1−u)³P0 + 3(1−u)²uP1 + 3(1−u)u²P2 + u³P3
Attachment0.Position = P0       positive X axis = normalize(P1−P0)
Attachment1.Position = P3       positive X axis = normalize(P3−P2)
CurveSize0 = length(P1−P0)       CurveSize1 = length(P3−P2)
```

The second handle points backward from endpoint 1. For zero-length handles use a fixed valid axis and a zero size. If the source uses world coordinates, convert positions with PointToObjectSpace and directions with VectorToObjectSpace. The test read back zero control point and endpoint error and midpoint Y = 1.5. Beam segments tessellate the curve. Width, FaceCamera, UV scrolling and the particle renderer remain visual checks. Constant parameter speed does not guarantee constant distance speed. For constant speed build a cumulative arc-length table and invert it before evaluating C.

## Choose a native primitive

| Desired behavior | First choice | Fidelity check |
|---|---|---|
| Sprites or Points with births and deaths | ParticleEmitter on an Attachment | Compare bursts, lifetime, spread, gravity, drag, color, size, alpha, rotation and bounding envelope |
| A moving ribbon with history | Trail between two separated attachments | Check separation, winding at turns, Lifetime, width and history after a teleport. Clear before reuse. |
| A tether, sweep or moving gradient between endpoints | Beam or a chain of cubic Beams | Match controls, local X axes, segment count, width, texture repetition, camera-facing behavior and seams |
| A growing ring, cone or shell | Authored MeshPart with pivoted size and transform curves | Re-evaluate the offset about the fixed pivot as size changes. Uniform growth alters thickness too. |
| A specific repeatable spark pattern | Bounded set of client-side mesh or sprite proxies driven by recorded trajectories | Preserve per-particle time, seed, position and velocity. Compare counts and order under load. |
| Animated noise or simulation on a flat sprite | Baked flipbook or editable pixels where permitted | Check frame cadence, atlas padding, alpha edges and supported layouts. A bake fixes the sampled views and times. |

For a rate r and mean lifetime L, rL estimates steady live particles for continuous emission without culling. For a burst use Enabled false and Emit(n). Roblox transparency is 1 minus opacity. Convert numeric ramps to NumberSequence and colors to ColorSequence on normalized lifetime. Resolve unequal RGB and alpha key times before baking. Compare a size ramp in world space with the original's screen-space size attenuation. A texture can look correct at one distance and diverge at another.

Record whether particles remain attached or detach after birth. Match LockedToPart, velocity inheritance and acceleration explicitly. Verifying a call to Emit proves a request, never a rendered count. Native randomness, graphics level, soft edges and blending may differ. If deterministic positions are required, use analytic ballistic motion `p(t)=p₀+v₀t+½at²` with recorded parameters. Built-in random generators in different runtimes need not produce the same sequence from an integer seed.

## Deformation decision

1. **Rigid islands.** Animate parts or motor joints. Use when distances inside each piece stay constant.
2. **Weighted bends.** Use Bones and a skinned mesh for a continuous bend. Check bind, influences and the animated landmark. Skinning a rigid joint changes the silhouette near its seam.
3. **Fixed topology vertex displacement.** Reuse one EditableMesh, retain stable vertex IDs and immutable rest positions. Compute each position from rest and absolute time. Update normals as needed. For a source with `y = y₀ + A sin(kx₀ − ωt)` use the same local coordinates and radians. Here is an untested adaptation sketch.

```lua
-- rest[id] contains the original local position. No accumulated displacement.
for id,p in rest do
    local offset = A * math.sin(k * p.X - omega * seconds)
    mesh:SetPosition(id, p + Vector3.new(0, offset, 0))
end
```

For blend shapes with relative deltas use `v = rest + Σ weight × delta`. Convert absolute targets to deltas first. Keep corner normals consistent. Recompute the collision representation only when required. Editable visual changes do not guarantee updated physics geometry. For topology changes a fixed-size asset may be unsuitable. Benchmark the CPU, allocation and upload cost, and keep a fallback. Permission and client memory can block mesh/image creation. No experience setting was changed for this kit.

4. **GPU or screen-dependent effect.** GLSL, custom depth reads, blend equations and render targets have no general direct Luau equivalent. Isolate silhouette, emissive mask, particle motion and lighting. Retain the source shader as the master. Any replacement needs an explicit difference report.

## Runtime discipline

Keep visuals on clients with a single bounded update loop. Use an authoritative server for gameplay. Send a compact effect description with agreed start time, effect ID and parameters where replication is needed. Handle late arrivals, duplicates and missing streamed attachments. Avoid replaying an already predicted effect. Reuse resources under frequent bursts, reset trails and particles, and cancel callbacks when their owner disappears. Let residual particles expire before reuse. Test repeated activation and cancellation, then check live counts return to baseline. The example uses one disposable holder for clarity. It is not a pooling benchmark.

[Particle emitters](https://create.roblox.com/docs/effects/particle-emitters) · [Beam](https://create.roblox.com/docs/reference/engine/classes/Beam) · [Trails](https://create.roblox.com/docs/effects/trails) · [EditableMesh](https://create.roblox.com/docs/reference/engine/classes/EditableMesh) · [EditableImage](https://create.roblox.com/docs/reference/engine/classes/EditableImage)
