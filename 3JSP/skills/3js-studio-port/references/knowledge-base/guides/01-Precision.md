# 01 · Define exactness before conversion

A transfer has several observable boundaries. Keep a separate result for each. If the requested output must be exact and a boundary cannot represent the input, **stop the conversion at that boundary, keep the source and report the unsupported property**. You can still deliver verified independent components and a clearly marked preview.

| Boundary | Compare | What a pass establishes |
|---|---|---|
| Source → interchange | Arrays, units, axes, original key times, marker strings, byte hashes where appropriate | The exported representation retained those inputs |
| Interchange → Studio object | Per-corner attributes, face order, bind frames, local transforms, stored times and pose tree | The stored values survived construction or import |
| Studio object → evaluated scene | Actual parts, sockets, deformed landmarks, track time, marker callbacks | Playback matched at the observed times and conditions |
| Evaluated scene → image | Identically framed lossless captures, dimensions, profile, per-channel differences | Equality of those particular raster samples |
| Preview → published client | Reloaded content, asset ownership, device, graphics level, playback under normal load | Behavior on those tested clients only |

Use three verdicts per boundary. **Equal** means zero difference for every compared value. **Different** includes differences below a visible threshold. **Unknown** includes unobserved, inaccessible and unrepresentable data. Name any unrepresentable feature explicitly. Equality after casting both sides to float32 means only equality in float32. Never cast away a mismatch and report original precision.

### Decide which representation to use

1. **Rigid animation on the same skeleton.** Capture the target joint frames. Author the exact transform slot in Three.js. Copy the local delta into a native Pose. Solve from world frames only when local deltas are unavailable or the hierarchy differs. This avoids an unnecessary skeleton importer and a second basis conversion. [Procedure](03-Animation.md)
2. **Static triangle data.** Keep a copy of the original typed arrays and an independent manifest. Direct EditableMesh construction gives explicit per-corner control and a readback path. GLB is the portable authored asset route for conventional production import. Test both separately. [Procedure](04-Models.md)
3. **Skinned model.** Preserve the skeleton, inverse binds, normalized weights and mesh bind transform as one system. Check the bind pose and isolated bone rotations after import. A pose-only R6 transfer cannot carry vertex deformation.
4. **Procedural appearance.** Identify what is analytic, what is a sampled texture and what depends on renderer internals. Retain the analytic parameters wherever possible. Document every bake or substitute. [Decision table](07-Limits.md)

### Keep precision through the pipeline

- Archive original buffers, texture files and unmodified animation tracks. Record units, coordinate conventions, frame rate as a rational if necessary, authoring tool versions and color spaces. Preserve source clips even after baking.
- Prefer one canonical space from the start. In this kit each scene unit is one stud, +Y is up, and the fixture faces −Z. A glTF file has its own conventions. Do not mix a stud-valued calibration export with a meters-based asset pipeline.
- For a source with orthogonal basis conversion B and uniform conversion s studs per source unit, a point is `s B p` and an orientation is `B R B⁻¹` when changing both local and world coordinate bases. A single outer alignment of a whole scene instead left-multiplies the scene root. Applying both produces a double correction. Transform all rest frames, animation translations and sockets consistently.
- In a rigid track, quaternions q and −q describe the same orientation. Compare rotations as matrices or relative angles for geometric agreement. If preserving serialized components is required, audit the original signs and values as well.
- Use full precision during evaluation. Avoid rounded text, degrees round trips, Euler decomposition, lossy codecs, simplification and key reduction. JS Number math, Three.js float buffers, engine CFrames and time fields can have distinct precision. Test the actual conversion.
- For a rigid frame, verify unit axes, perpendicularity and determinant +1. Treat negative scale, shear and nonuniform scale explicitly. A CFrame cannot carry them. Bake permissible static transforms into vertices and fix winding, or leave the conversion unresolved.
- Compare near a common origin, then at the real deployment location. Large coordinate magnitudes can reveal additional quantization. Compare local and world data separately.

### Check the first failing boundary

At time zero compare origins, unit axes and rest extents. At a single-axis 90° turn compare the socket and the most distant point. At a composite turn compare the full matrix. At an in-between sample compare the continuous source with native evaluation. At contact compare landmarks and event order. At loop wrap compare left and right limits of both pose and velocity.

If the stored source already differs, improving the camera is irrelevant. If local transforms agree but distal landmarks diverge, check bind frames, size and ancestor order. If geometry agrees but highlights move, isolate normals, tangent sign, roughness and lighting. Keep all earlier checks in the rerun.

Use the [job record](../workflows/Job.md) to preserve results, including the first failed condition and any approved tolerance. A finite set of samples cannot prove continuous equality.
