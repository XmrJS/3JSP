# Verification ledger

**29 December 2026** · Windows · Three.js r188 · Node 20.20.0 · Chrome with WebGL2 · Roblox Studio 0.751.0.7511605 · Khronos glTF Validator 2.0.0-dev.3.10. These are observations from one isolated environment. No existing game was used as the test scene. No assets were uploaded or published.

## Native R6 playback

The same one-second analytic source in [fixture.js](../lab/fixture.js) was evaluated at three rates. The key set includes both endpoints and the exact 0.375 s marker. At 60 Hz the marker adds one extra off-grid key. Each key contains six animated child poses under an identity root. A temporary AnimationClipProvider ID was loaded on an AnimationController and Animator in a blank Studio Play client.

For each run, 12 paused reads covered 11 distinct track times including an intentional repeat at 0.5. The probe waited three Heartbeats per seek. Values are actual Motor6D.Transform and root-relative child CFrames. The source was re-evaluated at the returned track time. Each sample tested six part centers and all eight corners per part. Values below are rounded **for display only**. See raw reports for numerical comparisons.

| Source sampling | Stored keys | Changed pose scalars / compared | Worst center, studs | Worst corner, studs | Worst rotation, degrees |
|---|---:|---:|---:|---:|---:|
| [60 Hz](playback.json) | 62 | 2,132 / 4,464 | 0.0010349 | 0.0023363 | 0.062083 |
| [120 Hz](refined.json) | 121 | 4,224 / 8,712 | 0.00028593 | 0.00047970 | 0.010085 |
| [240 Hz](alternate.json) | 241 | 8,404 / 17,352 | 0.00028593 | 0.00047970 | 0.010085 |

**Exact animation verdict — different.** The stored scalar count compares each Pose.CFrame readback to its Studio-decoded input, excluding the identity root. Maximum stored absolute component change was about 2.98 × 10⁻⁸. Maximum stored time change was about 2.78 × 10⁻⁸ seconds. Actual part playback diverged more than storage. The rest sample matched exactly for these measured channels.

**Improvement and regression.** The peak corner error decreased by about 79% from 60 to 120 Hz across these probes. At 0.5 s the original 60 Hz pass was closer, about 0.000000365 versus 0.000168 studs. At roughly 0.993 s the 240 Hz pass was worse than 120 Hz. No internal cause was established. The kit defaults to 120 for this diagnostic. This does not establish an optimum for a different clip, a higher render rate, or continuous accuracy. The test excluded the non-looped playback endpoint, which may stop or reset a track. It verified the stored final key and one-second track length.

**Events.** In a separate normal-speed run of the 60 Hz clip, the named marker fired once. [Recorded callback](marker.json) at about 0.37917 s versus stored time 0.375 s. The track ended. Callback scheduling and key storage are distinct.

## Geometry and image

| Boundary | Evidence | Verdict and scope |
|---|---|---|
| Source BufferGeometry → GLB → GLTFLoader | [GLB report](glb.json) · [File](../lab/Witness.glb) | Zero changed position, normal, UV, ordered index and transform entries. Zero changed decoded RGBA bytes. Both scalar material factors matched. One mesh and one material. Validator found no errors or warnings. |
| Source arrays → EditableMesh | [Native report](mesh.json) · [Probe](../studio/Mesh.luau) | 30 records, 16 faces, 48 ordered corners. Exact face ID mapping was asserted against allocated IDs. Zero changed position, normal and UV scalar values on readback. MeshPart size was 4 × 2 × 1. |
| Native buffer → EditableImage → native buffer | [Native report](mesh.json) | 16,384 RGBA bytes compared equal. The fixture generated the same palette independently in each runtime. This test did not compare GPU sampling or published textures. |
| GLB → Studio file importer | No run | Unknown. The direct array path bypassed the importer. |
| Production PBR, bones, skinning, rendering, LOD | No native visual proof | Unknown. The fixture tests neither a skinned model nor a native PBR match. |

The mesh test succeeded in Edit and when rebuilt on the Play client. The Edit object-backed MeshContent was missing in the Play copy. Keep the two lifecycles separate. The local recreated test used no persistent mesh IDs.

## Other checks

- [Beam and burst](effects.json) ran on a Studio client. Both reconstructed cubic handles and final position had zero measured error. Midpoint Y was 1.5. One Emit call occurred and the holder was destroyed. Actual particle count, raster output, deforming vertices and sustained performance remain unverified.
- [Node checks](../lab/test.cjs) covered the measured R6 rest pose, matrix order, a fixed pivot, 300 varying rigid forward/inverse cases, a real AnimationMixer interpolation, event union, duration, invalid time collisions, invalid transforms and degenerate geometry. [Example.cjs](../lab/Example.cjs) produced 61 frames and a native sequence command. The specific standalone ServerStorage wrapper was not executed in Studio.
- The [viewer](../lab/Compare.html) was exercised in Chrome offline at desktop and narrow viewport sizes. Both panels were inspected, the rate and camera controls changed and the GLB was saved and validated. Studio screenshots showed no scene geometry. The viewer renders Studio's **measured matrices in Three.js**. There is no cross-engine pixel comparison claim.
- The optional image comparator reported zero changes for duplicate captures and 230,695 changed pixels for two intentionally different 1080 × 860 viewer captures. These were tool sanity checks, not native comparisons.

**Compile-only coverage.** Lune 0.10.4 compiled all seven shipped Luau sources and commands, plus separately generated outputs for a Mixer clip and both [static mesh helper](../lab/static.cjs) variants. These three generated variants did not receive additional Studio execution. Compilation checks syntax and cannot verify engine APIs or appearance.

## Failures worth preserving

1. An early manual Three.js matrix update left stale world frames. The rest test exposed impossible socket translations. Forcing propagation from the top fixed it. The tests now check both rest and a moving frame.
2. Studio Edit accepted and stored a native sequence but returned identity motor transforms when seeking. A Play client provided evaluated data. Reading keys alone cannot establish motion.
3. Increasing sample density did not monotonically improve every probe. Keep critical per-time comparisons, including a held-out time.
4. Captures without geometry cannot verify appearance even if the camera projection is correct. The numerical reports remain useful within the stated scope.

See [Lab](../lab/README.md) to reproduce. Repeat after any engine update, import pipeline change or new rig.
