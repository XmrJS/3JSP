# 03 · From Three.js motion to native Roblox animation

**Tested path** — a rigid Motor6D tree → sampled joint deltas → KeyframeSequence → temporary Studio registration → Animator playback. The procedural diagnostic used all six R6 joints. A separate Three.AnimationMixer example exercised quaternion interpolation and export in Node. Public asset publication, track compression after publication and retargeting are unverified.

## 1. Choose what to sample

Prefer original local keys if the animated nodes are exactly the [joint slots](02-Rigs.md), units and basis match and the interpolation functions are equivalent. Copy the original local matrices with `Bridge.pack(slot.matrix)` in rig.joints order. This avoids inverse/multiply roundoff. Check the reconstructed part frames with `Bridge.worlds`. A limb's local mesh matrix often includes the bind offset and is unsuitable for this shortcut.

For a complex hierarchy, evaluate the source including constraints, parents, mixer weights and final procedural corrections. Supply its **part origins** in world space to [port.cjs](../lab/port.cjs). For an arbitrary bone origin with a constant bind offset, calculate `offset = inverse(boneRestWorld) × targetPartRestWorld` after basis and scale alignment. At time t use `boneWorld(t) × offset` as the candidate part frame. This assumes rigid correspondence. Test each socket. Changing proportions, deformation or a nonconstant offset require a separate retargeting decision.

### Runnable conversion

From the folder root run `node lab/Example.cjs my-transfer`. The sample writes a clip and a stand-alone Studio command in a new directory. Its two-step motion exercises a Three.js quaternion track, one marker and a clamped endpoint. Replace the track and mapping in a copy of [Example.cjs](../lab/Example.cjs).

For a source running in a different process, run `node lab/port.cjs input.json new-directory`. Supply an object with `rig` from [Capture](../studio/Capture.luau) and `rows` as follows. The diagram is abbreviated. Each row needs every part, including the root.

```text
rig                     root, sizes, joints in parent-first order
rows[i].time            seconds, starting at zero, strictly increasing
rows[i].parts[name]     12 numbers for a rigid WORLD frame, in studs
rows[i].events          optional list of {name, value} strings at this time
```

The converter preserves supplied times and solves each local delta independently. It creates no missing in-betweens. Insert a row at each marker. In a disposable local Studio **Edit** place paste the entire generated `Sequence.command.luau`. It creates ServerStorage.TransferProbe and refuses to replace an earlier one. This packaging wrapper was generated locally. The underlying [sequence builder](../studio/Sequence.luau) ran in Studio. For automatic playback of the included fixture use the separate [Play command](../lab/README.md).

### Real Mixer requirements

- Start from rest with a fresh mixer. Enable only the intended actions, weights, loop modes and timescales. For a finite clip use LoopOnce, clampWhenFinished and a forward pass. Mixer.setTime uses seconds and honors time scaling. A looping action at its duration may already show the first frame.
- For deterministic sampling advance to absolute times in sorted order. Reset and replay stateful springs, IK and physics with the same initial conditions and timestep. Seeking the mixer alone cannot replay an external simulation.
- Update the highest ancestor before reading matrixWorld. Preserve a static visual offset between part frame and rendered mesh. Reject animated scale and shear in a rigid channel. Keep any root trajectory in a separate stream.

## 2. Choose a time grid that preserves the action

Keep zero, the exact end time, original track keys, anticipation extrema, impact, planted intervals, contact release, holds and marker times. Preserve a rational frame rate such as 30000/1001 by evaluating `i × 1001 / 30000`. Never accumulate rounded frame durations. If two times collapse in the target representation, report the collision. No implicit epsilon merge.

For nonlinear motion, add regular samples or refine adaptively. The lab [bake function](../lab/core.js) unions a grid, endpoints and events. For additional protected times use the row converter. A practical refinement loop follows.

1. For each adjacent key pair predict the interpolated local translation and shortest-path quaternion rotation. Use this only as an estimate until native playback confirms it.
2. Evaluate the original at ¼, ½ and ¾ of the interval. Reconstruct the entire hierarchy, then compare the most distant corner, grip and sole. Midpoint-only checks can miss symmetric oscillation.
3. Insert the worst failing time and repeat within the available size budget. For strict work keep a nonzero residual marked different. Protect fast turns with explicit intermediate orientations less than 180° apart. Equal endpoint orientations can conceal a full revolution.
4. Test native playback at independent times, including both sides of markers and loop boundaries. Preserve the earlier build if any critical comparison worsens. The lab found that higher density could improve the worst sample while degrading particular original keys.

Use linear pose easing on already sampled curves to avoid applying ease twice. A discontinuous step needs true hold semantics verified in the target. Dense linear sampling alone introduces a ramp. Quaternion sign continuity improves custom interpolation, but cannot recreate missing spin counts. A finite bake cannot guarantee a general analytic curve between samples.

## 3. Build the native object

[Sequence.luau](../studio/Sequence.luau) creates each Keyframe at its time in seconds. The root Pose is named HumanoidRootPart with identity transform. The next Pose is Torso. Head, both arms and both legs are children of Torso. Use **part names** including spaces. The Right Shoulder motor is driven by the Right Arm pose.

Each Pose.CFrame holds T from the rig equation. Never put a world transform in a Pose. Add KeyframeMarker children through AddMarker. Keep marker name, value and time distinct from the keyframe name. Duration comes from the last key. Set Loop and Priority for the intended use. The lab is a one-shot at Action priority with a full-body key on every sample.

For partial animation, emitting identity keys on omitted limbs can override locomotion. Choose an explicit channel mask, preserve the necessary ancestor paths, and verify blended playback separately. RootJoint motion moves Torso relative to HumanoidRootPart. It does not by itself implement authoritative world travel. Either drive the root from the saved trajectory with the appropriate controller or document the in-place conversion. Counting that travel a second time produces drift.

## 4. Preview, save and deploy separately

Place a server-created Animator under a Humanoid or AnimationController in Workspace for normal replicated playback. In the isolated preview the Animator and temporary ID are local. RegisterAnimationClip returns a Studio-only content ID. Use Animator:LoadAnimation, Play with no fade for a comparison, wait for a positive Length with a timeout, set speed zero and TimePosition while playing, then allow evaluation and physics to complete. Recheck actual track time. Edit mode returned identity motor transforms in this test despite valid stored keys.

A saved KeyframeSequence is editable data. The preview ID expires. For an authorized release, keep the original sequence, use Studio's animation asset publishing workflow for the intended owner, verify target experience permissions and load the resulting asset ID on a clean client. Re-run the measurements and marker tests. Do not assume a sequence placed in ServerStorage is automatically linked to the Animation Editor. The editor's own saves create their own references. Verify the supported import or save-to-Roblox action in that Studio version.

For player characters, a server-created Animator allows appropriate owner-client playback to replicate. NPC animations intended to replicate are normally started on the server. Keep authoritative events independent of cosmetic marker delivery. The included marker callback arrived around 0.37917 s for a stored 0.375 s key in one run.

For a procedural overlay, sample the Animator result in PreSimulation and compose a single final Transform. Guard against accumulating the previous overlay when evaluation is skipped, a joint lacks a track or EvaluationThrottled is true. Keep and restore a known base. Local Transform writes are not a replication mechanism. Validate overlaps, track priority, weight, frame-rate changes, respawn and cancellation in the actual game separately.

[AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) · [KeyframeSequence](https://create.roblox.com/docs/reference/engine/classes/KeyframeSequence) · [AnimationClipProvider](https://create.roblox.com/docs/reference/engine/classes/AnimationClipProvider) · [Animator](https://create.roblox.com/docs/reference/engine/classes/Animator) · [Editor](https://create.roblox.com/docs/animation/editor)
