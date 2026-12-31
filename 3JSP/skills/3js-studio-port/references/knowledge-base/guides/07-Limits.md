# 07 · Decide when a direct port stops being exact

Use this before promising results. The alternatives below are design options. Only cases listed in [Results](../evidence/Results.md) have measurements.

| Source condition | Why equality is at risk | Best next step | Evidence required |
|---|---|---|---|
| Matching rigid joints | Matrix order, pivots, float storage and playback interpolation | Use measured binds and copy local deltas, or recover from evaluated worlds | Stored and played matrices, corner paths and marker times |
| Extra elbows, fingers, twist bones | Fewer independent target frames | Keep a compatible custom skeleton or explicitly retarget the key landmarks | Per-landmark residual across a full cycle |
| Nonuniform scale, reflection or shear in a joint | A rigid CFrame cannot encode it | Bake a fixed transform into geometry or retain a deforming representation | Winding, normals, socket and silhouette tests |
| Continuous spline, step, overshoot, multiple rotations | Different interpolators and time precision | Preserve original curve where supported, otherwise evaluate the function directly or bake with protected keys | Independent samples, discontinuities and speed at contacts |
| Position-dependent vertex shader | A static vertex buffer omits shader evaluation | Bake one state, use bones or evaluate positions on EditableMesh | Vertex and normal samples under several phases, frame cost |
| Arbitrary morphs or changing connectivity | Asset loading can omit targets or alter topology | Verify supported target channels first. For fixed topology store deltas. For discrete states consider variants. | Per-vertex comparison and transition silhouettes |
| Custom fragment shader, refraction or screen distortion | Different renderer and inaccessible intermediate buffers | Export masks and maps, layer supported native effects or bake for a fixed view | Multi-angle and multi-background captures |
| Packed maps, multiple UV sets, custom blend state | Map channels and sampler behavior differ | Split losslessly when possible. Keep originals and test a rebake separately. | Decoded bytes, UV checks, incidence-angle tests |
| One million instanced objects | Instancing and visibility systems differ | Batch or partition static geometry and cull nonessential detail with approval | Counts, draw cost, silhouette and motion at multiple distances |
| Random particle simulation | Random streams, timing and culling differ | Use explicit trajectories for identity-critical particles and native emitters for ambience | Per-particle data or a clearly labeled distribution test |
| Physics or world motion | Different solver, ownership, collisions and timing | Separate visual playback from authoritative simulation | Collision and movement replay on the real target |
| Renderer or upload processing | LOD, lighting, texture processing and animation evaluation may change | Preserve source masters and test final delivery separately | Reloaded content and pixel comparisons on named devices |

**Decision example.** An artist supplies a 2.5-turn spinning object. First and last quaternions alone describe only orientation endpoints. If the spin count was discarded, request the actual motion source or angular velocity. If available, retain the analytic angle or add intermediate keys with bounded angular increments. Confirm revolution count from a marked off-axis point. A visually plausible half-turn fails.

**Decision example.** A glow relies on a camera-dependent shader and the user requires identical pixels. A fixed camera image can be compared at that view. It cannot certify a freely orbitable 3D effect. Deliver the verified mesh and timing, retain the original shader and report the unsupported property. Do not silently substitute a billboard.
