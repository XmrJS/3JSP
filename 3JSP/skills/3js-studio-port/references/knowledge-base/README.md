# Three.js to Roblox Knowledge Base

**Agent index · Edition 1 · 29 December 2026**

Use Three.js as a precise authoring and inspection environment. Measure the actual Roblox target, carry over the quantities it can represent, and check what survived inside the engine. This folder contains a reference implementation, an offline comparison tool and the measurements from an isolated test. It has no dependency on a particular game, account, Studio plugin or previous conversation.

**When a request says one-to-one, treat every nonzero difference as a failure of exact equality for that property.** Keep the original, explain the first difference and obtain a decision before relaxing that requirement. A passing appearance review cannot establish identical geometry. A matching mesh cannot establish identical pixels.

## Choose a path

| Your task | Read in order | Start with |
|---|---|---|
| A new transfer, especially a strict one | [Precision](guides/01-Precision.md) → [Evidence](evidence/Results.md) | [Job record](workflows/Job.md) |
| Copy an R6 rig or diagnose a bad pivot | [Rig frames](guides/02-Rigs.md) → [Animation](guides/03-Animation.md) | [Capture](studio/Capture.luau) · [Measured R6](lab/r6.json) |
| Export animated Three objects into native poses | [Rig frames](guides/02-Rigs.md) → [Animation](guides/03-Animation.md) → [Lab](lab/README.md) | [Mixer example](lab/Example.cjs) · [Project converter](lab/port.cjs) |
| Port a static mesh without losing its shape | [Models](guides/04-Models.md) → [Materials](guides/05-Materials.md) | [Reference GLB](lab/Witness.glb) · [Direct mesh](studio/Mesh.luau) |
| Import skeletons, deforming geometry or a different avatar | [Rig variants](guides/02-Rigs.md#other-targets) → [Skinning](guides/04-Models.md#skin-and-bones) → [Deformation](guides/06-Effects.md) | Inspect the actual bind pose first |
| Translate particles, trails, shaders or motion | [Effects](guides/06-Effects.md) → [Limits](guides/07-Limits.md) | [Native beam and burst](studio/Effects.command.luau) |
| Compare results or find a regression | [Comparison](guides/08-Comparison.md) → [Lab](lab/README.md) | [Offline viewer](lab/Compare.html) · [Playback measurements](evidence/Results.md) |
| Verify API changes or maintain this kit | [Source map](Sources.md) → [Reproduction steps](lab/README.md) | Re-run the same fixtures and retain the prior results |

**Bring your own data.** [static.cjs](lab/static.cjs) packages a small centered static mesh with optional raw texture bytes. [port.cjs](lab/port.cjs) converts sampled rigid part frames. Read the limitations in [Models](guides/04-Models.md) and [Animation](guides/03-Animation.md) before adapting either.

## First ten minutes

1. Open **[lab/Compare.html](lab/Compare.html)** in a modern WebGL2 browser. No install or server. Try the final slider position at 60 and 120 samples/s, then view the mesh from the front and back. The right-hand pose is recorded Studio data drawn in Three.js.
2. From this folder, run `node lab/test.cjs ../evidence/playback.json ../evidence/refined.json ../evidence/alternate.json`. The script resolves input paths from `lab/`. It checks the reference math and regression bounds. [Strict mode](lab/README.md#strict-equality) deliberately fails on these nonzero animation errors.
3. For an independent Studio run use only an unpublished local blank file. Read [Lab](lab/README.md) before pasting code. Use Play on the client for animation. No upload or game edit is needed.
4. Copy the toolkit to a scratch directory for adaptations. Preserve the reference fixtures. Never overwrite an artist's master, change a game's rig type, enable experience settings or publish assets as part of a diagnostic.

## What was proven

* **Equal in the measured domain** — The 16-triangle fixture preserved its checked position, normal, UV and index data in the direct Studio test. A 64×64 RGBA buffer survived a native image write/read. A separate GLB export/reload matched its checked attributes, decoded texels and two material factors.
* **Measured difference** — Three sample rates were tested on the same one-second native R6 clip. At 120 Hz the largest measured corner displacement was about 0.000480 studs. Exact equality failed.
* **Unverified** — Studio GLB importer output, pixel parity across renderers, published playback, multiplayer, skinned imports and device performance. See [the full ledger](evidence/Results.md) for precise boundaries.

## Five working rules

Improve each pass using measured evidence. Keep quality ahead of completion. Test function, stability and appearance separately. Question assumptions when the data disagrees. Use the best available documentation and tools, keeping the process reproducible without a specific assistant.
