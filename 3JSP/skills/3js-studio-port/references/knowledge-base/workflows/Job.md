# Transfer job record

Copy this file per asset or clip. Keep supporting data beside it. Use explicit unknowns for missing evidence.

## Source and target

| Field | Record |
|---|---|
| Source asset, revision, owner and allowed use | |
| Immutable master location and digest | |
| Authoring tools, exporter settings and runtime versions | |
| Target rig class, root, joint manifest and constraints | |
| Units, axes, handedness, scene origins and basis conversion | |
| Mesh counts, primitives, vertex layout, pivot and sockets | |
| Color spaces, UV channels, maps, material factors and sampler | |
| Source duration, keys, protected events, root travel, loop | |
| Target devices, graphics level, camera and lighting | |
| Exact properties required and any explicitly approved deviations | |

## Execution

- [ ] Work on a copy in a disposable environment. Keep masters, project files and test fixtures separate.
- [ ] Capture rest pose, orientation witness, front and side views, source arrays and source timing.
- [ ] Confirm the target can represent the required features. Flag impossible properties before substituting anything.
- [ ] Transfer one joint, primitive or effect first. Compare both stored and evaluated values.
- [ ] Expand only after the calibration passes. Record input and output revision for each attempt.
- [ ] Verify custom pivot, contact, loop, cancellation, reactivation, normal playback and slow playback as applicable.
- [ ] Check native appearance and runtime performance. Check release ownership and replication only when authorized.
- [ ] Restore temporary state, release test objects and preserve the evidence.

## Measurement log

| Pass | Changed variable | Input / output | Domain and sample count | Worst delta, units, location, time | Equal / different / unknown | Evidence |
|---|---|---|---|---|---|---|
| 0 | Baseline | | | | | |
| 1 | | | | | | |
| 2 | Independent holdout | | | | | |

## Handoff

List the reproducible commands, verified properties, nonzero differences, unsupported properties, excluded tests and the next smallest diagnostic. State whether the full requested result is exact. Keep any approved approximation separately named.
