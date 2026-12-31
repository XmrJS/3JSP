# Offline lab and Studio reproduction

Use a working copy. All inputs for the reference examples are here. A browser with WebGL2 opens [Compare.html](Compare.html) locally. The command-line examples use Node.js 20 or newer. No npm install is required. Native checks need Roblox Studio. The optional [image comparator](diff.py) needs Python 3 and Pillow. No cloud API keys or external assets are used by the fixtures.

## Fast path

Run these commands **from this lab directory**. Each line is independent.

```sh
node test.cjs
node test.cjs ../evidence/playback.json ../evidence/refined.json ../evidence/alternate.json
node Example.cjs my-transfer
node static.cjs Direct.command.luau
node build.cjs r6.json 120
```

- `test.cjs` uses the recorded 60 Hz baseline when no path is specified. The first PASS line is the math suite. Check the final exit code for the playback regression checks.
- `Example.cjs` creates a real Mixer clip and calls [port.cjs](port.cjs). Pick a fresh output directory for each run. Its generated sequence command targets an unpublished Studio Edit file. This is the shortest path to adapting the converter.
- `build.cjs` regenerates the **diagnostic** files under [generated](generated/). It overwrites only those generated names. The supplied version uses 120 samples/s. Substitute 60 or 240 to reproduce the other rates. This diagnostic is a one-second R6 calibration. Changing the rig alone will not retarget missing channels.
- The viewer's frozen [records.js](records.js) mirrors the three JSON reports and original rig, independently of generated output. It does not automatically ingest new results. Use the CLI for fresh reports. To adapt the viewer change the records, the source evaluator in [fixture.js](fixture.js), and the sample list and geometry in [view.js](view.js) together.

The [static helper](static.cjs) generates a stand-alone command from a centered, single-primitive BufferGeometry. Its CLI demonstration writes a new file and refuses to overwrite an existing one. See [the custom mesh procedure](../guides/04-Models.md#use-your-own-small-static-mesh).

## Strict equality

In PowerShell, from lab, run

```powershell
$env:EXACT = '1'
try { node test.cjs ../evidence/refined.json } finally { Remove-Item Env:EXACT }
```

In a POSIX shell use `EXACT=1 node test.cjs ../evidence/refined.json`. A nonzero exit with **Strict equality failed** is the expected result for the measured clip. Default regression limits of 0.01 studs at a corner and 0.25 degrees are example alarms against large breakage. They never redefine equality. Strict mode checks reported storage changes, time and sampled frames. It does not inspect all continuous times, orthogonal subsystems, missing source events or the rendered image.

## Re-run the native probes

Use a fresh unpublished local file with PlaceId 0. Review command text first. Do not paste the suffix files by themselves. Use Studio's Command Bar or an authorized Studio execution tool scoped to that test file. No selected production game is needed.

1. For a rig capture only, insert a generic R6 rig in the blank Edit file, select its Model and run [Capture.luau](../studio/Capture.luau). Save its JSON as a separate file. This step is optional because [r6.json](r6.json) is included.
2. Start a local Play session. Switch to **Client**. Paste [Animation.command.luau](generated/Animation.command.luau) in full. It creates a box rig at (0,8,0), a native sequence and a temporary paused track. It prints and returns the report. The output ends on a 0.5 s pose. For a visual check aim at (0,7.5,0) from (−5,10,−10). Keep the player on a floor away from the test.
3. Save the returned JSON alone as `fresh.json`. Use the complete return from a local tool if the Output panel truncates it. In lab run `node test.cjs fresh.json`. The metric code assumes the supplied R6 fixture and one-second function. Substitute your own evaluator before comparing another clip.
4. For continuous playback of the same paused track, use the snippet below in the same Play client. Re-registering the clip is also possible. A temporary identifier is local to Studio.
5. In a separate run paste [Mesh.command.luau](generated/Mesh.command.luau). It creates the 4 × 2 × 1 asymmetric MeshPart at (6,8,0). Look toward that point from (2.5,10,−8). Expect 16 faces and zero changed attributes. If Studio reports a permission or memory error, keep that result unknown. Do not silently change project permissions.
6. In a Play client paste [Effects.command.luau](../studio/Effects.command.luau). The curve is centered around (0,8,0). It runs once and removes the holder. Inspect [the evidence](../evidence/Results.md) for what was measured.
7. Stop Play to discard client probes. Use a fresh run for each variant. Close the blank file without keeping diagnostic objects. Edit-mode creations must be removed separately. No production IDs should be assigned to these samples.

```lua
-- Optional replay of the paused probe, after the animation command finishes.
local animator = workspace.TransferProbe.AnimationController.Animator
local track = assert(animator:GetPlayingAnimationTracks()[1])
local conn = track:GetMarkerReachedSignal("Probe"):Connect(function(value)
    print(value, track.TimePosition)
end)
track.TimePosition = 0
track:AdjustSpeed(1)
track.Ended:Once(function() conn:Disconnect() end)
```

## Adaptation map

| File | Responsibility |
|---|---|
| [core.js](core.js) | Rigid validation, transform packing, FK, inverse solve, rig assembly, sample grid, static geometry extraction |
| [port.cjs](port.cjs) | World rows to poses and a guarded Studio sequence command |
| [Example.cjs](Example.cjs) | Independent source clip and end-to-end file generation |
| [fixture.js](fixture.js) | Shared analytic R6 motion, clipped mesh, color tile and physical material |
| [metrics.js](metrics.js) | Source versus recorded centers, corners, angles and scalar changes |
| [Sequence.luau](../studio/Sequence.luau) | Luau ModuleScript body for a version 1 clip. Pass a decoded clip to the returned function. |
| [Probe.luau](../studio/Probe.luau) and [Mesh.luau](../studio/Mesh.luau) | Suffixes embedded by build.cjs after the data declaration |
| [vendor/three.js](vendor/three.js) | Bundled Three.js subset, GLTFExporter and GLTFLoader, global THREE. [MIT license](vendor/THREE-LICENSE.txt) |

For a new mesh in a Three.js application, load core.js after exposing the application's THREE namespace. Call `Bridge.meshData(mesh.geometry)`, preserve the mesh frame separately and replace the fixture payload in build.cjs. The palette generator is specific to the checker. For a real texture replace the palette section with the decoded source RGBA or use [the authored GLB route](../guides/04-Models.md). Never treat the calibration palette as source material.

## Rebuild the offline library only if needed

The supplied subset uses three 0.188.0 and esbuild 0.28.2. In an isolated npm project with those exact dependencies, copy [entry.mjs](vendor/entry.mjs) beside its package.json and run the local esbuild binary with the following arguments. Copy the resulting script and the matching Three.js license back to vendor. No third-party installation is needed for routine tests.

```sh
esbuild entry.mjs --bundle --format=iife --global-name=ThreeSubset --footer:js="globalThis.THREE=ThreeSubset;" --minify --outfile=three.js
```

Preserve the previous version, check the exported revision and re-run every relevant probe before replacing the reference measurements.
