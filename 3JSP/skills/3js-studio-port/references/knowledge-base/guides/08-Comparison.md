# 08 · Compare, isolate and improve

Use three views of the same experiment. The [viewer](../lab/Compare.html) covers the first two for the supplied fixtures. Native screen captures are required for the third.

1. **Data.** Compare stored geometry, pose deltas and marker times to the canonical inputs. Check counts and names first. A missing channel must fail even when the remaining channels agree.
2. **Common renderer.** Render the original pose and actual Roblox-evaluated part matrices with the same meshes, camera and lighting in Three.js. This isolates geometric drift. Treat any missing native record as unknown. Do not interpolate absent measurements and label them observed.
3. **Two renderers.** Capture Studio or a client and the Three.js source at the same camera and time. This reveals material, projection, texture, animation and renderer differences. The supplied Studio screenshot path returned blank geometry, so there is no native screenshot claim in this edition.

## Reproduce the camera

Set a perspective camera with the same viewport aspect and vertical field of view. Disable auto framing and dynamic camera effects in the isolated comparison. Set Roblox FieldOfViewMode to Vertical and use a scriptable camera. Set Three.js camera.zoom to 1 and call updateProjectionMatrix after changing FOV or aspect. Use the same position, target, up direction and roll. For a rolled camera transfer the entire camera frame. Verify at least three projected landmarks before comparing shaded frames.

The lab's oblique view has vertical FOV 35°, aim (0,−0.5,0) relative to the rig root and direction from target to camera proportional to (−0.5,0.25,−1). Distance is `11.5 × max(1,0.92 / panelAspect)` studs. The mesh target is the origin and uses 7.8 in place of 11.5. Use one panel's dimensions, excluding its labels and controls. For a Studio root at (0,8,0), add that translation to the target and eye. For the mesh use (6,8,0).

Use front, side, rear and oblique views. Lock the background, light direction, ambient fill, exposure, shadows and post-processing as closely as possible. Avoid avatar camera shake and editor selection outlines. First use an untextured silhouette, then a checker, then individual maps and final lighting. Compare the same action at normal speed and slow speed. Inspect the first frame after startup, not just a warmed-up repeat.

## Motion measurements

Let p be the chosen local landmark. Its error is `length(sourceWorld × p − nativeWorld × p)`. For rotation normalize both quaternions and use `2 acos(clamp(abs(dot(qA,qB)),0,1))`. The implementation uses atan2 of the relative quaternion for better small-angle behavior. Compare raw entries separately. A normalized diagnostic cannot establish identical input matrices.

- Check all eight box corners, the shoulder socket, a distal weapon socket, a sole center and the tip of a long object. A small angle near the shoulder can produce visible displacement at the end of a tool.
- For a planted interval compute maximum displacement from contact start in a common ground frame. For moving platforms use platform-local coordinates. Plot velocity from consecutive positions divided by the actual elapsed seconds. Inspect seams and one-frame spikes.
- Compare the **requested seek**, **actual track time**, **stored marker time** and **callback time** separately. A paused seek is useful for geometry. Test callbacks with continuous playback. Do not infer frame delivery from the key count.
- For VFX, compare onset, peak area, trajectory, color, duration and last visible particles. Compare individual deterministic traces where available. With random native particles report several runs and distributions, never exact identity.

## Image checks

Save lossless captures with matching dimensions and color profiles. Exclude UI at capture time. Never resize, warp, recolor or auto-align a failing result to make the strict comparison pass. A diagnostic overlay can use a separate clearly labeled copy.

```sh
python lab/diff.py source.png native.png difference.png
```

The optional script uses Python and Pillow. Use matching RGB or RGBA inputs. It reports changed pixel count, maximum channel difference and mean absolute channel error. The output shows each pixel's largest channel change amplified eight times. Exit 0 means matching decoded samples. Exit 1 indicates differences or another runtime failure, so read the printed result. Existing output files are protected. Equal images alone prove neither equivalent offscreen geometry nor equal animation between frames.

## Find the cause

| Symptom | First diagnostic | Corrective experiment |
|---|---|---|
| Rest pose shifted | Compare C0, C1 and root placement | Set T to identity and reconstruct every origin |
| Limb circles its center | Plot both socket positions | Move the delta onto the joint slot and apply inverse C1 |
| Whole pose mirrored | Compare determinant, labelled corners and basis columns | Remove duplicate axis conversion or repair winding |
| Right pose at keys, drift between | Compare local deltas and real time halfway | Add protected samples, remove duplicate ease, test native evaluation again |
| Stored poses change, model stays still | Check Play client, Animator ancestry and anchored parts | Isolate one track and wait for simulation updates |
| Surface looks inside out | Check UV tile separately from directional highlights | Isolate face winding, normal convention and tangent basis |
| Correct preview, wrong live result | Inspect asset ID, permissions, streaming, LOD and conflicting tracks | Reload in the intended environment and capture again |

Always keep a baseline, change one variable and repeat the same probes plus unseen times. Record best, worst and regressions at previously protected moments. The [sample-rate experiment](../evidence/Results.md) shows why the largest key count is an unreliable quality metric.
