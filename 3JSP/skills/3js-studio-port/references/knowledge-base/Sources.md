# Official reference map

Reviewed for this edition on 29 December 2026. Runtime tests and their limits are in [Results](evidence/Results.md). These are external references for future verification. The local guides, code, fixture and replay data work without these links.

## Rig and animation

| Question | Primary references |
|---|---|
| Which matrix order, space and convention? | [Three.js Matrix4](https://threejs.org/docs/pages/Matrix4.html) · [Object3D](https://threejs.org/docs/pages/Object3D.html) · [Quaternion](https://threejs.org/docs/pages/Quaternion.html) · [Roblox CFrame](https://create.roblox.com/docs/reference/engine/datatypes/CFrame) |
| What does the target joint actually do? | [Motor6D](https://create.roblox.com/docs/reference/engine/classes/Motor6D) · [AnimationConstraint](https://create.roblox.com/docs/reference/engine/classes/AnimationConstraint) · [Bone](https://create.roblox.com/docs/reference/engine/classes/Bone) |
| How are samples evaluated and stored? | [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) · [Pose](https://create.roblox.com/docs/reference/engine/classes/Pose) · [KeyframeSequence](https://create.roblox.com/docs/reference/engine/classes/KeyframeSequence) · [KeyframeMarker](https://create.roblox.com/docs/reference/engine/classes/KeyframeMarker) |
| What changes between local and live playback? | [AnimationClipProvider](https://create.roblox.com/docs/reference/engine/classes/AnimationClipProvider) · [Animator](https://create.roblox.com/docs/reference/engine/classes/Animator) · [AnimationTrack](https://create.roblox.com/docs/reference/engine/classes/AnimationTrack) · [Animation Editor](https://create.roblox.com/docs/animation/editor) · [Using animations](https://create.roblox.com/docs/animation/using) |

## Geometry and shading

| Question | Primary references |
|---|---|
| What survives serialization? | [BufferGeometry](https://threejs.org/docs/pages/BufferGeometry.html) · [GLTFExporter](https://threejs.org/docs/pages/GLTFExporter.html) · [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) · [Khronos glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) · [Validator](https://github.com/KhronosGroup/glTF-Validator) |
| What does Studio accept? | [Importer options and hierarchy](https://create.roblox.com/docs/studio/importer) · [Mesh and skin specifications](https://create.roblox.com/docs/art/modeling/specifications) |
| Which maps and controls exist? | [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html) · [Roblox PBR textures](https://create.roblox.com/docs/art/modeling/surface-appearance) · [SurfaceAppearance](https://create.roblox.com/docs/reference/engine/classes/SurfaceAppearance) |
| Which data can be edited directly? | [EditableMesh](https://create.roblox.com/docs/reference/engine/classes/EditableMesh) · [EditableImage](https://create.roblox.com/docs/reference/engine/classes/EditableImage) |

## Effects and review

- [Particle emitter guide](https://create.roblox.com/docs/effects/particle-emitters) and [ParticleEmitter](https://create.roblox.com/docs/reference/engine/classes/ParticleEmitter) cover burst controls, lifetime, texture animation and rendering constraints.
- [Beam guide](https://create.roblox.com/docs/effects/beams) and [Beam](https://create.roblox.com/docs/reference/engine/classes/Beam) define the two attachment handles and segment controls.
- [Trail guide](https://create.roblox.com/docs/effects/trails) and [Trail](https://create.roblox.com/docs/reference/engine/classes/Trail) cover attachment motion, lifetime and fading.
- [Camera](https://create.roblox.com/docs/reference/engine/classes/Camera) defines projection, focus, field-of-view modes and viewport coordinates.

## Maintenance procedure

Before reusing numerical limits, checking permissions, upgrading a dependency or publishing, consult the linked page for the installed version. For machine-readable Roblox documentation append `.md` to a Creator Hub reference path. Record version and date with each measurement. If behavior changes, compare a minimal isolated repro with both the older record and the current documentation. Append new evidence alongside the original. Never generalize from one client or rely on undocumented compression thresholds.
