# 3JSP - Three.js Studio Port

Two complementary Codex skills for original native Three.js authoring and verified data-based transfer into Roblox Studio. Authoring is independent of the destination engine: finish and approve the browser artwork before applying the transfer skill.

## Skills and requirements

- **[3js-authoring](skills/3js-authoring/SKILL.md) v2.4**: manually create original Three.js models and animations, compare against references, improve details and validate in a WebGL-capable browser. Read external models only as legally accessible visual references; final geometry and animation must be original.
- **[3js-studio-port](skills/3js-studio-port/SKILL.md) v2.0**: transfer an approved asset using existing Three.js data, glTF and the 3JSPScene manifest. SplitLoading partitions triangle geometry without simplifying it; the Roblox import and playback must be independently verified.

Requires a compatible Codex client, a modern WebGL2 browser, and (for the second skill) Roblox Studio with an authorized Studio MCP connection or native import access. The transfer utilities use Python 3 and the offline lab uses Node.js 20+. The included reference lab works without API keys.

## Installation and use

Copy each folder inside `skills/` into the Codex user skills directory (typically `~/.codex/skills/`), preserving each folder's contents. Open a fresh Codex chat and explicitly invoke:

1. `$3js-authoring` with the subject, visual references and intended quality. Review the real browser result.
2. After approving the master, invoke `$3js-studio-port` and request transfer of that exact revision. Do not instruct the agent to visually reconstruct it. Check geometry, materials, animation, rendering and performance independently.

The two stages can also be used separately when appropriate. Keep the approved authoring master and work on a conversion copy.

## Reproducible checks and limitations

Run from the repository root:

```sh
python skills/3js-studio-port/tests/test_prepare.py
cd skills/3js-studio-port/references/knowledge-base/lab
node test.cjs ../evidence/playback.json ../evidence/refined.json ../evidence/alternate.json
```

See the [scene format](skills/3js-studio-port/references/3JSPScene.md), [split validation](skills/3js-studio-port/references/3JSPScene-validation.md), and [native test ledger](skills/3js-studio-port/references/knowledge-base/evidence/Results.md). The measured fixture preserves checked geometry attributes; recorded R6 playback has a nonzero error. General exact rendering across engines, native split skinning, persistence and device performance are not established. The per-mesh cap is not a total performance budget.

The bundled Three.js subset retains its original [MIT attribution and license](skills/3js-studio-port/references/knowledge-base/lab/vendor/THREE-LICENSE.txt).
