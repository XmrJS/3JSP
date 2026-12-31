# 04 · Preserve shape, topology and pivots

**Two independently tested boundaries.** Three.js → GLB → Three.js passed a fixture round trip. Three.js attribute arrays → Studio EditableMesh → MeshPart passed the checked geometry readback. The Studio file importer itself was not tested. Treat it as a third, separate boundary.

## Plan the master

Keep editable source, original geometry buffers, material assignment per triangle, texture masters and node matrices. Save a manifest per mesh with its stable path, primitive count, vertex/index counts, object-to-world matrix, local bounds, intended pivot, joint and socket frames, visible flags, units and handedness. Include three labelled, noncollinear landmarks and a fourth point off their plane to detect a reflection. For animated assets include the bind pose and influences.

A vertex in a BufferGeometry can represent a corner split at a UV island or hard edge. Welding solely on XYZ destroys information. Compare ordered indices and attributes first. If an importer reindexes, separately compare a multiset of triangles with ordered corner tuples `(position, normal, UV, tangent sign, color, weights, material)`. Canonicalize only cyclic permutations, retain duplicates and preserve winding. A matching multiset can establish surface equivalence while buffer identity still fails.

### Preflight

- Check finite values, attribute counts, invalid and degenerate triangles, inconsistent winding, open edges, interior faces and zero volume. For seam-split geometry audit watertightness on a temporary geometric adjacency map without rewriting the original. Retain normal and UV discontinuities.
- Inspect BufferGeometry.groups, drawRange, instancing, morph targets and custom shaders. The small direct bridge assumes one active primitive, all triangles, UV0 and explicit normals. It does not implement group filtering, instancing, tangents, skin weights or morph channels. Split deliberately and document new boundaries.
- General Roblox model specifications list 20,000 triangles per individual mesh. EditableMesh currently lists 60,000 vertices and 20,000 triangles. Avatar budgets differ. Recheck [general specifications](https://create.roblox.com/docs/art/modeling/specifications) for your version. Above budget, partition along meaningful seams, preserve world frames and duplicate boundary attributes exactly. This changes object structure. Decimation changes geometry.
- For a static linear transform L, positions use L plus translation. Normals use the normalized inverse transpose of L. With a negative determinant correct face winding and tangent handedness. Recompute or transform tangents consistently. Never freeze just a skinned mesh while leaving the skeleton and inverse binds unchanged.

## Route A · GLB for an authored asset

The [offline viewer](../lab/Compare.html) uses the [export and reload code](../lab/view.js). The included [Witness.glb](../lab/Witness.glb) has one embedded PNG, one primitive, 30 vertex records, 16 triangles, and a clipped corner. Front view shows orange upper left, teal upper right. Its extents are 4 × 2 × 1 **numeric units**. The intended Studio calibration is 4 × 2 × 1 studs. The volume is 7.71875 cubic units.

```js
// Browser, after loading lab/vendor/three.js. source is an Object3D.
source.updateMatrixWorld(true)
const bytes = await new THREE.GLTFExporter().parseAsync(source, {
  binary: true, onlyVisible: true, trs: true, animations: []
})
const reopened = await new THREE.GLTFLoader().parseAsync(bytes, "")
```

This recipe assumes a self-contained rigid TRS tree and browser-accessible textures. Check for hidden nodes excluded by onlyVisible and for shear lost during TRS decomposition. Export needed clips explicitly in animations for a skinned test. Validate the saved file using [Khronos Validator](https://github.com/KhronosGroup/glTF-Validator). Inspect the file again with an independent reader if possible. Check extension support before relying on compressed or procedural features. A valid file alone proves no Roblox behavior.

### Studio importer checklist · documented, untested here

1. Open a blank local place. Use Studio's 3D Importer. Disable **Upload to Roblox** for an iteration and verify the destination before continuing. If the required operation would upload or create permanent assets, pause for authorization.
2. Inspect the preview tree. A glTF mesh may become a Model with a MeshPart per primitive. Node names may acquire suffixes. Build a path mapping and retain empty locator nodes separately if needed. Avoid implicit merges.
3. Confirm Scale Unit and the import scale. glTF specifies meters. The test deliberately stores stud-valued numbers. Choose a numerical scale that yields the stated dimensions and measure the result. If the preview gives extents e, compute desired/e per axis. Apply a single correction only if all three ratios agree after axis mapping. A swapped axis cannot be repaired with uniform scaling.
4. Check scene-origin pivot and imported-pivot options. Restore a known model frame with PivotTo if appropriate, then compare GetPivot, individual part CFrames, MeshSize, Size and world landmarks. Do not use MoveTo or a bounding-box center as a substitute for an authored socket.
5. Check every material slot and texture under neutral light. Inspect runtime render fidelity, automatic LOD, face culling, collision fidelity and shadows separately. A collision hull cannot verify a rendered silhouette. Reopen after saving and repeat on the intended device.

For a single centered rigid MeshPart of frame C and desired world pivot W, `PivotOffset = C:ToObjectSpace(W)` defines the pivot without moving the geometry. For a model, record the child transforms relative to its chosen pivot before import. Given a target pivot G, restore each child as `G × savedRelative`. For a local vertex v in centered native mesh space, account for componentwise Size/MeshSize before applying C. Verify offset conventions using an off-center sample. This kit only tested a centered local mesh.

## Route B · Direct attribute transfer

Use [Bridge.meshData](../lab/core.js) and [Mesh.luau](../studio/Mesh.luau). The generated [command](../lab/generated/Mesh.command.luau) contains everything needed for this fixture. It maps 0-based source indices to 1-based tables of opaque native IDs.

1. Add each vertex once per original record. Store the returned ID. Do the same for UV and normal records. Never assume IDs are dense or match a vertex number.
2. Add each triangle in original order. Assign SetFaceUVs and SetFaceNormals in exactly that corner order. For shared position IDs with seams, allocate independent corner attributes. Automatic attributes may otherwise smooth hard edges.
3. Read back GetFaceVertices, GetFaceUVs and GetFaceNormals. Dereference IDs and compare every value. If editing a real imported asset using CreateEditableMeshAsync, first confirm access. Access denial or memory exhaustion means unknown, never pass.
4. Create a MeshPart using Content.fromObject(mesh). Check its size and object origin. Apply the source node frame once. The sample sets a display translation of (6,8,0) separately. It generates an image from a palette and binds TextureContent. Replace this tile with the real input or omit the image section for geometry-only testing.
5. Keep editable objects alive while in use. Destroy the part and release editable resources when finished. Do not assume persistence or replication of transient object content. In the lab an Edit-mode object reference did not carry its mesh into Play. Rebuild inside the test client or use an authorized persistent asset route and verify on reload.

For larger transfers, avoid enormous command text. Split a reviewed data manifest into ordered local modules or use an authorized plugin input path. Check counts and hashes before constructing the final instance. Never execute arbitrary model scripts to import geometry.

### Use your own small static mesh

[static.cjs](../lab/static.cjs) accepts a Three.js BufferGeometry, its rigid world matrix and an optional top-row-first RGBA8 buffer. The helper packages the real image bytes instead of generating the test palette. Its two variants were generated and Luau-compiled. The calibration version above was the one executed in Studio.

```js
// Node CommonJS, working inside lab/. Inputs are supplied by your asset pipeline.
const fs = require("node:fs")
const {command} = require("./static.cjs")
mesh.updateWorldMatrix(true, false)
const luau = command(mesh.geometry, mesh.matrixWorld, {width, height, rgba})
fs.writeFileSync("MyMesh.command.luau", luau, {flag:"wx"})
```

For no image omit the third argument. Run `node lab/static.cjs MyMesh.command.luau` from the kit root to exercise the packaged checker. Use small reviewed inputs. The helper is limited to 16,384 image pixels to keep pasted text manageable. It requires a full draw range, no geometry groups, centered nonzero bounds and float32-representable positions, normals and UVs. It transfers one primitive and one UV channel. Keep tangents, colors, extra attributes, sampler choices and physical materials in the manifest for separate assessment. No skinning or PBR is implied.

If a static mesh has local bounds center b, use a copy with `v′ = v − b` and `C′ = C × Translate(b)`. Preserve the original pivot separately. Verify each world point before and after the operation. Centering in a float buffer can change values. If strict local data identity is essential, reject the adjustment and retain the original arrays. The rigid matrix and resulting MeshPart placement still require their own readback check.

## Skin and bones

**Documented workflow, unverified here.** Export the skinned mesh with its exact bone hierarchy, bind matrix, inverse binds, normalized weights, joint ordering and reference clip. Keep parent transforms consistent. Use a single test bending one weighted joint before attempting a full motion. Respect the current maximum of four influences per vertex and the general specification's root influence restriction. If pruning is necessary, record the changed vertices and residual displacement. Do not call that lossless.

For conventional linear skinning in mesh-local coordinates, compare `B⁻¹ Σ wᵢ (Wᵢ Iᵢ) B v` with the source, where B maps to bind space, W is each joint's current world matrix and I its inverse bind. Check the actual Three.js bindMode and bindMatrixInverse before using this expression. Confirm a single fully weighted point, a shared-weight seam, a rotating child with a moving parent and the bounding silhouette. Bone.TransformedWorldCFrame measures the animated joint, not the skinned vertex. An importer may drop zero-influence helper bones unless retained.

Use GLB or FBX when the complete skin is supported. A separately validated DCC conversion may help with unsupported export conventions. OBJ is appropriate only for a simple static fallback. Re-test pivots, units, normals and maps after any intermediate conversion.

[Importer](https://create.roblox.com/docs/studio/importer) · [EditableMesh](https://create.roblox.com/docs/reference/engine/classes/EditableMesh) · [Bone](https://create.roblox.com/docs/reference/engine/classes/Bone) · [GLTFExporter](https://threejs.org/docs/pages/GLTFExporter.html)
