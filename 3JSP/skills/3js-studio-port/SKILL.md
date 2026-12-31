---
name: 3js-studio-port
description: Transfer an already approved Three.js master asset and animation data directly into Roblox Studio using 3JSPScene, SplitLoading, native mesh imports, and deterministic rig conversion. Invoke only after the standalone browser version is approved.
---

# Approved Three.js to Roblox transfer

This is stage two only. The creative work must already exist as an independently authored, approved, high-fidelity Three.js master. Its source is the quality baseline. Never introduce engine limitations into an unfinished creative brief or use this skill to make the initial browser model. Do not substitute screenshots or try to remake an approved model by eye.

## Requirements
- Explicit user approval of the source browser revision and a request to begin its Studio port.
- The full editable authored source, actual geometry, textures, material parameters, animation data, and versioned snapshot; no screenshot-only handoff.
- Codex, access to the relevant files, a WebGL2-capable browser, Roblox Studio with a connected and authorized MCP or native importer.
- Node 20+ for the existing animation lab, Python 3 for 3JSPScene. Verify the correct Studio target before editing.

## Transfer workflow
1. If no approved master exists, stop; ask for the approved source. Do not start a creative redesign. Preserve its exact revision, backup and asset paths. Read [the KB index](references/knowledge-base/README.md) and task-specific guides. The entire original KB is bundled unchanged; advice about target compatibility applies exclusively during transfer.
2. Inventory exact source mesh hierarchy, geometry buffers, material IDs, rig binds, named joints, transforms, UVs, textures, key times, animation curves and events. Identify any unsupported features only now. Export from the actual source with Three.js GLTFExporter, using clips explicitly. Preserve master files; operate on a separate conversion copy.
3. **SplitLoading**: use [3JSPScene](references/3JSPScene.md) and [prepare.py](scripts/prepare.py) for large meshes. Split actual authored geometry per primitive/material and logical component then Roblox triangle/vertex budgets. Keep original corner values, normals, UVs, winding, skin weights and node transforms. Use the native importer for prepared meshes; use the original KB's captured rig conversion for native R6 poses. Preserve the actual data, not a visual imitation. For unsupported shaders/effects or rig differences, choose a defensible translation only with evidence and user approval of deviations. Never silently decimate or replace details.
4. Use the [browser inspection tool](assets/preview.html) to load the prepared asset with the same geometry data intended for import. Compare to the approved master: silhouette, counts, landmarks, details, materials, movement, timing, contact and relevant effects. Record exact source and prepared hashes and measurable differences. A reduced or otherwise changed prepared result must be shown and explicitly approved before Studio edits. If data parity is exact within the supported domain, only proceed with the approved port scope. A matching browser image does not prove native pixel parity.
5. Import actual prepared data into the correct Studio place using the native 3D Importer or the documented deterministic code route, not manual reconstruction. Calibrate units, pivots, transform conventions, rig and material bindings. Use a rollback checkpoint for actual integration and an isolated place for calibration; do not permanently upload assets or publish a place without authorization.
6. Verify imported mesh/skin/animation data and playback against the approved native master. Inspect normal and close-up rendering, key times, landmarks, joint transforms, collision, performance and reload where applicable. Test actual target devices and multiplayer when in scope. Identify unsupported features, nonzero differences and untested domains. Fix conversion faults instead of reducing artistic quality. Stop and seek the user's decision before a material approximation. Do not claim exact 1:1 parity for properties that differ or were not measured.

## Supporting resources
- [3JSPScene and SplitLoading](references/3JSPScene.md): format, packer commands and native import.
- [Original knowledge base](references/knowledge-base/README.md): 46 byte-identical original files, read relevant guides only.
- [3JSPScene validation](references/3JSPScene-validation.md): packer and browser proof; actual native split import still unverified.
- [Original test results](references/knowledge-base/evidence/Results.md): proven results and untested domains.
- [Job record](references/knowledge-base/workflows/Job.md): copy per transfer; track exact versions and measurements.

Stay direct, preserve the master, continue improving the transfer, and never conflate a passing export with a native visual-quality approval.
