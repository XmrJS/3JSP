# 05 · Texture and material handoff

A material transfer has three separate tests. Compare source pixels and channel meaning, verify the assigned target properties, then compare the shaded appearance. In this kit only the fixture's GLB reload and a native EditableImage write/read were checked. The following production assignments are documented guidance.

## Map the inputs

| Three.js or glTF input | Native candidate | What to verify |
|---|---|---|
| Base color map and factor | SurfaceAppearance.ColorMap and Color, or MeshPart texture for a simple diffuse test | Inspect tint, vertex colors, UV origin and alpha. Start with white tint. Multiply color factors in linear light if baking them. |
| Tangent-space normalMap | NormalMap | Roblox expects OpenGL tangent-space orientation. For a known DirectX normal map invert green once. Keep normals as data. Check tangent sign on mirrored UVs and inspect a raking light. |
| Roughness | RoughnessMap | glTF metallicRoughnessTexture **G** × roughnessFactor. Black is smoother. Invert gloss only for a verified complementary convention. |
| Metalness | MetalnessMap | Same texture **B** × metallicFactor. Confirm specular environment contribution is present. |
| Occlusion | No independent equivalent among these SurfaceAppearance maps | Read glTF occlusionTexture **R** only when assigned. Baking occlusion into base color changes the lighting response. Preserve the unmodified albedo. |
| Emission | EmissiveMaskContent, EmissiveTint, EmissiveStrength where available | An arbitrary RGB emissive texture need not factor into a scalar mask and one tint. Compare the pattern in light and darkness. |
| Transparent / cutout | SurfaceAppearance.AlphaMode and relevant part transparency | Inspect the actual compositing and sorting against bright and dark backgrounds. Alpha test thresholds and custom blending can differ. |

SurfaceAppearance overrides the ordinary mesh texture path. Prepare assets in Studio and check property security and pre-processing before assuming runtime map replacement. MaterialVariant is appropriate for a reusable material system where its mapping fits. A projected Texture on a face does not reproduce an authored UV atlas.

## Unpack without changing the meaning

1. Preserve original images and record width, height, channel depth, transfer function, UV set, wrap mode, sampler and every texture transform. glTF packed metal/rough channels are linear data. Color images normally use sRGB. Alpha is coverage data. No gamma conversion on normal, occlusion, roughness or metalness channels.
2. Inspect whether occlusion actually references the same image and UV set. A texture called ORM is a clue, never proof. Check the glTF material JSON. If the channels share a texture, extract G and B as independent grayscale planes.
3. For an 8-bit channel value g and factor f, the intended linear scalar is `g / 255 × f`. PNG re-encoding to 8 bits gives `round(g × f)` for f in [0,1]. For example, g = 133 and f = 0.5 yields 66.5, which cannot be stored exactly in an 8-bit plane. Record the quantization. Do not silently flatten factors when exactness is required.
4. GLTFLoader conventions and hand-built textures can differ. Inspect flipY and the image origin. Use a labeled asymmetric four-quadrant map. If top and bottom swap, correct either the UV convention or the image orientation once. A geometric reflection is a different failure.
5. Check wrap, offset, rotation, UV channel and padding with a numbered checker. Bake a texture transform into a copy of UV0 only if every map uses the same transform. Different UV sets may require an atlas or rebake. Both require new evidence. Check gutters under minification.
6. Render a neutral diffuse pass, then introduce one map at a time. Compare a broad highlight and a sharp highlight. Match camera and illumination. Check high and low graphics settings and content streaming. Texture compression and tone mapping can change the result after upload.

### What the sample proves

[fixture.js](../lab/fixture.js) creates a 64×64 top-row-first RGBA DataTexture with flipY false. [view.js](../lab/view.js) exports and reloads a PNG-bearing GLB, checks decoded bytes and the roughness 0.625 and metalness 0.25 factors. [Mesh.luau](../studio/Mesh.luau) independently generates the palette in Studio, checks the byte buffer and assigns it to a MeshPart. This is a simple texture test. No native PBR response or image orientation was verified by a Studio screenshot.

[Roblox PBR](https://create.roblox.com/docs/art/modeling/surface-appearance) · [SurfaceAppearance](https://create.roblox.com/docs/reference/engine/classes/SurfaceAppearance) · [glTF material specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials) · [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html)
