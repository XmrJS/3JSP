# 3JSPScene v1 validation — 31 December 2026

- Entire existing Three.js to Roblox Knowledge Base copied verbatim: 46 files, each SHA-256 matched source.
- Built-in skill frontmatter validator passed.
- Original KB Node math/regression suite passed against its three existing recordings. Recorded native animation differences remain nonzero; the old measurements are not new native tests.
- Six new Python unit tests passed: 40,002 triangles across two materials split into 20,000 / 20,000 / 1 / 1, raw skin weight records and node placement preserved, small vertex budget, invalid budget rejection, unsupported mode rejection, nonindexed triangles, and the original 16-triangle GLB fixture split into four parts.
- Actual isolated headless Chrome/WebGL2 preview opened source Witness.glb then the exact prepared model.gltf. Both were visibly rendered (one vs four meshes, 16 triangles each, zero JS errors), with identical captured canvas PNG SHA-256 in this fixture and camera: 4fc07a19cdf7f72c86b64caf6b1f7265f360b45b343b53bc5dbeaafb540c3865. This demonstrates browser SplitLoading visual parity for this fixture, not arbitrary assets or Studio.
- New native glTF importer, skinned seams in Studio, animation playback in Studio, physics/effects, persistence, multiplayer and device performance have not been independently tested. Asset upload/publishing not performed. V1 relies on Roblox's native data importer and the existing KB direct animation/mesh code, not a bespoke Studio plugin. No visual reconstruction.
