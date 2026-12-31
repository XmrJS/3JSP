# 3JSP — Three.js Roblox Studio Port

3JSP is a pair of Codex skills for Roblox Studio development. It lets Codex create detailed 3D models and animations in Three.js, showcase them in a browser, and then transfer the approved assets into Roblox Studio.

Instead of visually recreating the model in Studio, 3JSP transfers the actual geometry and animation data. Its SplitLoading system divides large meshes into smaller pieces while preserving their shape and alignment.

# Requirements
- Codex with support for custom skills
- Roblox Studio and an authorized Studio MCP connection or native importer
- A browser supporting HTML and WebGL2 (Chrome, Edge, or similar)
- Python 3 for the mesh preparation tools
- Node.js 20+ for the included reference lab and animation tools

# How to use
- Download this repository and copy both folders from `skills/` into your Codex skills directory (usually `~/.codex/skills/`).
- Open a fresh Codex chat and activate `$3js-authoring`.
- Describe the model or animation you want. Codex creates it in Three.js and showcases it in your browser.
- Review and approve the result when you are satisfied with its quality.
- Activate `$3js-studio-port` and ask Codex to port the approved asset into your connected Roblox Studio place.
- Test the imported model or animation in Studio before using it in a game.

# Included skills
- Three.js Authoring — original creation, detailing, reference accuracy and visual review.
- Three.js Studio Port — data transfer, SplitLoading, conversion and verification.

The repository also includes a knowledge base, sample assets, offline comparison tools and tests.

Note: Geometry preservation and visual parity are not the same. Roblox's rendering, material support, animation playback and performance must be verified for each asset.
Technical documentation · Test results · Three.js license
