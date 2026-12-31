# 02 · Rebuild the rig around its joints

**Tested** on a stock, unnamed R6 assembly generated from an empty HumanoidDescription in a disposable Studio file. The captured [JSON](../lab/r6.json) describes seven frames, six joints and part dimensions. Rendered boxes are measurement proxies. The file contains no avatar appearance, clothing or player data.

## Read the target

In Studio Edit, select one isolated rig and run [Capture.luau](../studio/Capture.luau). Save the returned JSON verbatim. It reads Motor6D endpoints and both bind frames, then walks the tree from HumanoidRootPart. It rejects disabled, disconnected or ambiguous joints. The test used the same capture function on an in-memory rig. The manual selection wrapper is a convenience path.

A model's Explorer hierarchy does not define its motor tree. Use Part0 and Part1. Record attachments, mesh offsets, visual extents and actual assembly root separately. A Model's PrimaryPart or a custom pivot can differ from the physical assembly root. An anchored root and movable descendants give the lab a stable frame. Never anchor all animated limbs.

## The equation

All transforms below use column vectors. A product acts on a point from right to left. P and C are world frames of the parent and child parts. A and D are C0 and C1. T is the animated joint transform.

```text
P A T = C D
C     = P A T D⁻¹
T     = A⁻¹ P⁻¹ C D
```

At rest T is identity. With no translation in T, the two socket positions coincide even when the limb turns. With translation, the gap expressed in the parent socket frame must equal T's translation. This is a useful diagnostic for unexpected shoulder separation.

For a real Three.js graph, give each joint three nodes under the parent part.

```text
parent part
└── fixed socket                matrix = C0
    └── animated slot           matrix = T
        └── child part origin   matrix = inverse(C1)
            ├── visual mesh     fixed visual offset, if any
            └── sockets of the next joints
```

[core.js](../lab/core.js) implements `build`, `solve`, `fk`, `pack` and `unpack`. Reuse an existing local slot directly when it already holds T. If sampling world matrices, evaluate the entire tree first. The kit calls `top.updateMatrixWorld(true)` because manually edited matrices with automatic updates disabled otherwise returned stale data during testing. For Mixer-controlled position/quaternion channels, switch on `matrixAutoUpdate` for that driven node and initialize its TRS correctly. Do not let an automatic update overwrite a manually assigned matrix.

## Measured stock R6

The rotation column gives the common C0 and C1 rotation for this capture only. Use the JSON matrices for computation.

| Motor | Parent → child | C0 position | C1 position | Rotation |
|---|---|---|---|---|
| RootJoint | HumanoidRootPart → Torso | 0,0,0 | 0,0,0 | Q |
| Neck | Torso → Head | 0,1,0 | 0,−0.5,0 | Q |
| Right Shoulder | Torso → Right Arm | 1,0.5,0 | −0.5,0.5,0 | Y +90° |
| Left Shoulder | Torso → Left Arm | −1,0.5,0 | 0.5,0.5,0 | Y −90° |
| Right Hip | Torso → Right Leg | 1,−1,0 | 0.5,1,0 | Y +90° |
| Left Hip | Torso → Left Leg | −1,−1,0 | −0.5,1,0 | Y −90° |

Q has rows `[-1,0,0], [0,0,1], [0,1,0]`. Local +Z at the root points up in part space. The head center is 1.5 studs above the torso. Arm centers are ±1.5 on X. Leg centers are ±0.5 on X and −2 on Y. A hip pivot lies at the outside edge, one half stud from the leg centerline.

**Worked pivot check.** With the torso fixed, swing the right arm +90° around torso X through (1,0.5,0). The center starts at (1.5,0,0). Subtracting the pivot gives (0.5,−0.5,0). Rotate and add the pivot back to get (1.5,0.5,−0.5). The lower face center goes to (1.5,0.5,−1.5). Rotation around the mesh center fails this test.

If R is the desired rotation in parent axes about the socket and U is just the rotation of C0, use `T = U⁻¹ R U`. For a general parent-space operation W, including its pivot translation, use `T = A⁻¹ W A`. For rotation around another point p, `W = Translate(p) R Translate(−p)`. Avoid translating the pivot twice. A pre-applied parent-space overlay gives `(A⁻¹ W A) Tbase`.

## Matrix interchange

Three.js Matrix4.set accepts rows. Matrix4.elements uses column-major storage. Roblox CFrame.new takes position followed by the nine rotation entries in row order. For an element array e, use

```js
const flat = [12,13,14, 0,4,8, 1,5,9, 2,6,10].map(i => e[i])
```

Read with `CFrame.new(table.unpack(flat))`. The third rotation column is back, equal to negative LookVector. Test an asymmetric rotation and nonzero translation. Identity alone cannot detect a transpose. The kit assumes +X right, +Y up, camera forward −Z. Three object conventions vary. Verify a visible front mark before applying any axis correction.

## Other targets

**Documented, untested here.** Inspect the joint classes at runtime. R15 and upgraded assemblies can use AnimationConstraint. Its attachment frames define the sockets, and its endpoint and bind aliases are read-only. Read Attachment0/1 and their parents. Use Transform for permitted procedural layers. With physical compliance, actual poses can lag the target. Record that separately. The supplied capture intentionally refuses this route.

For a skinned Bone use the parent bone's animated world frame and the local rest frame. If the local transform is `rest × delta`, solve `delta = rest⁻¹ × localAnimated`. Verify against TransformedWorldCFrame and a deformed vertex. Mesh bind transforms are additional inputs. See [skin and bones](04-Models.md#skin-and-bones).

R15 → R6 loses elbow, knee and spine degrees of freedom. Choose the observable endpoint or silhouette to prioritize and measure the residual. Renaming bones cannot recover missing degrees of freedom.

[Motor6D](https://create.roblox.com/docs/reference/engine/classes/Motor6D) · [Pose](https://create.roblox.com/docs/reference/engine/classes/Pose) · [AnimationConstraint](https://create.roblox.com/docs/reference/engine/classes/AnimationConstraint) · [Matrix4](https://threejs.org/docs/pages/Matrix4.html)
