# 3JSP — Three.js Roblox Studio Port

3JSP is a pair of ***Codex*** skills for Roblox Studio development. It lets Codex create detailed 3D models and animations in Three.js, showcase them in a browser, and then transfer the approved assets into Roblox Studio.

Instead of visually recreating the model in Studio, 3JSP transfers the actual geometry and animation data. Its SplitLoading system divides large meshes into smaller pieces while preserving their shape and alignment.

This skill is made primarily for 3D, 2D and other model types, but the option to port animations also exists

# Test statistics & Transfer accuracy

**100% triangle-count preservation (tested with 1.18M triangles)**

**99.999887% placement accuracy (maximum center error of 0.00001894 studs, normalized to model lenghts)**

**100% texture retention by count**

- results come from a single static model test.
- **Visual appearance may differ due to Roblox's rendering and material system**

# Requirements & Recommendations
- Codex with support for custom skills
- Roblox Studio and an authorized Studio MCP connection or native importer
- A browser supporting HTML and WebGL2 (Chrome, Edge, or similar)
- Python 3 for the mesh preparation tools
- Node.js 20+ for the included reference lab and animation tools

the skill is Recommended to be used with efforts **Medium-Max and Persistent**, although Low and Ultra are not excluded or banned

# How to use
1. Download this repository and copy both folders from `3JSP/skills/` into your project's `.agents/skills/` directory, or `~/.codex/skills/` for personal use
2. Open a fresh Codex chat and activate `$3js-authoring`.
3. Describe the model or animation you want. Codex creates it in Three.js and showcases it in your browser.
4. Review and approve the result when you are satisfied with its quality.
5. Activate `$3js-studio-port` and ask Codex to port the approved asset into your connected Roblox Studio place.
6. Test the imported model or animation in Studio before using it in a game.

Always use it in this sequence: first is Three.js Authoring, second is Three.js Studio Port

# Included skills
- Three.js Authoring — original creation, detailing, reference accuracy and visual review.
- Three.js Studio Port — data transfer, SplitLoading, conversion and verification.

The repository also includes a knowledge base, sample assets, offline comparison tools and tests.

Note: Geometry preservation and visual parity are not the same. Roblox's rendering, material support, animation playback and performance must be verified for each asset.
Technical documentation · Test results · Three.js license

# ❗IMPORTANT❗
this skill only allows your AI agent to recreate almost any Three.js creation in roblox studio, but it **does not** guarantee quality, the quality of the finished product is based on what was made, not based on how it was ported into studio, so it can recreate a very complex model in studio, but wether it can create amazing models from 0 depends on the model, reasoning effort and your setup
