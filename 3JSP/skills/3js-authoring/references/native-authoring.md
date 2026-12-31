# Native Three.js — full-fidelity authoring guide

This reference is for manually creating original visual assets with Three.js from the ground up. Use the sections appropriate to the user's subject and intended style. Do not treat every example as a requirement for every project.

## 1. Reference research without reusing assets

Build an understanding of the subject before coding. Search available images, technical drawings, photographs, videos, and legally accessible 3D reference models. For a known vehicle or machine, identify the exact model/year/variant if the user specifies it. Avoid combining incompatible variants without explanation. Study front, rear, side, top, three-quarter views, and details of important regions. For an animated subject, identify the action's anticipation, key contact, follow-through and recovery across time.

You may download a model exclusively as a separately stored visual reference if its license and access allow that use. Open it in an independent reference viewer; screenshots and visual inspection are appropriate. It must not be in the authored browser scene, asset dependency list, export, or output package. Do not extract/reuse vertices, faces, UVs, textures, rig weights, animation frames, materials or component meshes from it. Do not convert the downloaded object, trace its vertex data or call it your own. Observe and understand the design, then construct the asset yourself. Keep reference attribution and source links separate.

Create an internal design record before building:
- Intended style and exact subject; important silhouettes, proportions, movement cues.
- Main dimensions and relative measurement landmarks. Use verified dimensions where supplied; mark estimates, don't invent precision.
- Which details define identity, which create visual realism, and which only matter close up.
- Primary reference viewpoints and intended runtime views. Use at least one independent angle later during review so the result isn't only tuned to the hero shot.

## 2. Geometry and silhouette

Start from the largest forms and establish a reliable coordinate frame and scale, not just a collection of generic primitive blocks. Create the primary shape with techniques suited to its actual structure:
- For complex smooth bodywork, design profiles, longitudinal sections, cross sections, and smoothly sampled surface patches. Build custom indexed BufferGeometry with coherent vertex order, correct winding, normals, and UV mapping. Use common boundary curves for adjoining panels to avoid gaps and creases. Use sensible resolution, especially at curvature transitions. Keep distinct physical parts as distinct meshes so each can be edited.
- For mechanical or architectural shells, use hand-designed shapes, extrusions, beveled edges, revolved profiles, curves, tubing and purposeful cutouts. Shapes, curves, bevel profiles, and panels should serve the design, not just increase object count. A shape with a bevel and a clear seam often reads better than a perfectly smooth blob.
- For anatomy and organic objects, define the silhouette and major volumes with continuous surfaces and coherent proportions; add subtle curvature, natural asymmetry and anatomical landmarks where applicable. A collection of balls is not a convincingly integrated body.
- For repeating elements, author one accurate component and reuse/instance it. Distinguish legitimate symmetry from lazy duplication. Use separate details where the object actually differs left to right or front to back.
- Keep authored code organized into small builders, meaningful part names and explicit parameters so geometry can be inspected and refined. Preserve a reusable master.

Check the raw untextured silhouette against reference viewpoints. Use an orthographic or long-lens comparison when appropriate to avoid confusing focal length with incorrect proportions. Inspect seams and silhouette before spending time on texturing. Fix bad fundamental shapes; lighting cannot rescue incorrect geometry.

### Example: an original performance car in Three.js

Use this only when relevant, as an example of a useful construction strategy, not an instruction to make a particular car:
- Anchor wheelbase, track, wheel diameter, hood, roofline, cabin, rear deck, body cross sections, front and rear overhangs.
- Build continuous curved body panels with varying section profiles. Refine hood/fender/bumper transitions, wheel arches, character lines, glass opening profiles and rocker contour. Keep panel gaps narrow but visible where physically expected. Do not cover poor body geometry with black outline strokes.
- Build wheels from radial profiles, tire shoulder and sidewall, tread where visible, rims/spokes, brake discs and calipers. Use believable thickness rather than flat texture circles. Inspect contact with ground and suspension clearance.
- Author grille openings, inner grille/mesh, lamps with appropriate lenses and internal surfaces, trim, handles, mirrors, vents, badges or non-infringing identifying cues, seals and interior where visible. Detail the rear equally, not only the hero camera.
- Use realistic layering: paint over body, dark cavities behind openings, glass with an interior or credible opaque tint if the brief calls for it, tire rubber, metallic wheels, plastic/worn trims. Do not reuse any internet vehicle geometry.

## 3. Mandatory detail hierarchy

Use at least three scales of detail, judged by the actual view rather than a fixed count.
- Macro: primary shape, proportions, stance, weight, identity and large silhouette.
- Secondary: real subdivisions and structural features, joints, panel separations, material boundaries, inset regions, visible moving parts.
- Micro: appropriate chamfers, narrow seams, fasteners, fine textures, bevels, trim, tiny motion, realistic interruptions or asymmetries.

Every added feature must contribute to credibility, readable function, style or atmosphere. Avoid gratuitous greebles, giant neon borders, meaningless cylinders, random colors, texture noise, or tiny invisible complexity added solely to inflate the part count. A carefully constructed shape with a clean bevel can be more realistic than dozens of poorly placed parts.

After the base is functioning, take separate close-up captures of key regions. Write a short honest detail checklist: what is present in the reference but absent from the model? Add the missing meaningful features. Reinspect the complete scene; make sure detail does not destroy its overall visual readability. A mandatory pass must change the actual artifact if meaningful shortcomings are found, not simply report them.

## 4. Materials, lighting, presentation

Use physically plausible material response when the requested aesthetic is realistic. Pick appropriate base color, roughness, metalness, specular behavior, transmission/opacity, and clearcoat where the material needs it. Learn how the current Three.js materials and lighting behave, not just how a screenshot can be faked. Create original textures, gradients, patterns and maps from your own code (CanvasTexture or other suitable Three.js-native methods), if required. Do not use reference images as copied surface textures.

Distinguish materials through reflectance and roughness as well as color: painted surfaces, exposed metal, glass, rubber, ceramic, fabric and matte plastic should not all share one finish. Use color-management and texture color-space settings consistently. Environmental lighting and controlled highlights help reveal curvature; use neutral light plus deliberate showcase lighting. Provide shadows or contact cues so objects sit in the scene. Keep camera exposure and tone mapping appropriate to the chosen style. Avoid overblown bloom and saturated lights that hide shapes.

Give the user intuitive orbit/zoom or appropriate interactive movement. Use a purposeful camera focal length, framing, uncluttered background, and useful views. A hero view is important, but so are evidence views that expose weaknesses. Verify the actual rendered browser artifact at normal and close-up viewing distance.

## 5. Original animation, movement and mechanical articulation

Author motion from scratch through Three.js code, not a downloaded clip. Start with intent and target timing. Design a consistent rig or hierarchy with named joints and meaningful pivots. For mechanical movement, place pivots at the physical hinge or actuator, use linkage relationships and constraints where useful, and check collisions between parts. For organic movement, plan what the entire body is doing, not only the leading limb.

An animation pass has distinct phases:
1. Block the key poses or motion path, and ensure the direction, silhouette, contacts and timing are correct.
2. Refine weight, anticipation, acceleration, impact, follow-through, settling, and intentional pauses. Avoid one interpolation curve across the entire action unless it is genuinely appropriate.
3. Add secondary motion and believable small corrections: counterbalance, chest/head/shoulder coordination, finger motion when relevant, suspension travel, piston movement, flex and recoil for a fictional scene, or delayed loose parts. Choose the visible details that matter for this subject.
4. Add meaningful in-between keyframes where the motion needs correction. More keyframes alone do not guarantee realism; purpose, timing and physically credible transitions matter. Use Quaternion-based orientation tracks or other suitable interpolation to avoid unwanted axis flips. Keep source key times, endpoints and loop boundaries.
5. Play the actual motion at normal speed and slow speed. Inspect critical contact and transition frames. Verify no floating feet, penetration, unexplained teleportation, snapping, jitter, unwanted repeats, or limp meaningless movement. Compare to an appropriate visual reference. Improve actual motion where comparison identifies a weakness.

If user asks for multiple actions, design distinct mechanics and poses; do not mirror the same action and count it as entirely new. Test transitions and interruption behavior when interactivity is requested. Keep the final authored clip and rig information editable.

## 6. Performance without creative shortcuts

Maximize fidelity appropriate to the request, not the number of polygons. Use optimized geometry only where it preserves shape, valid normals, and visible detail. Share identical materials and repeated geometry when practical. Prefer efficient mesh generation over per-frame rebuilding. Reuse typed arrays and buffers, dispose of temporary resources, avoid unnecessary per-frame work, and use instancing for accurately repeated components.

Measure actual performance on the available browser/device if the task includes performance. Compare rendered frames and interaction latency under representative camera views and animation load. Document measured values and hardware context, rather than inventing performance claims. Address obvious bottlenecks while preserving reference-quality shapes and detail; discuss material quality/performance tradeoffs with the user if a significant visual compromise is necessary.

## 7. Self-review and re-improvement

Choose representative viewed reference examples as the required baseline before the final passes. Separate reference accuracy from render realism: e.g., a plausible-looking car can still have the wrong front-fascia shape, wheel-to-body ratio, vent shape or cabin profile. For key identity landmarks, compare normalized relative positions and proportions wherever views permit, using measured reference information when available. Rank and repair the largest mismatches first, then refine smaller details. Show remaining differences instead of calling an approximate silhouette complete. If the style is deliberately stylized, judge fidelity against that target rather than overriding the user's direction.

Treat completion as a quality threshold, not a step counter. Before showing the final artifact:
- Check the object from at least the relevant front, side, rear and three-quarter views. If available, inspect a distinct reference angle not used in construction.
- Review silhouette, primary proportions, meaningful details, materials, surface transitions, motion, lighting, controls, errors, and performance separately.
- Identify the weakest areas honestly. For each, state the precise observable shortcoming and perform a real improvement, then render again. Do not merely fix bugs; improve already functional but mediocre design.
- Keep the prior revision available. Compare before/after at matched framing and lighting. If an improvement degrades a different part, correct it or restore the better version.
- Stop only when the quality target is met, or a genuine blocker requires user information/decision. Be specific about what remains below target. Do not claim parity with reference images without actually checking them.

## 8. Deliverable and provenance

The fresh project must contain only the original authored scene and assets, authorized dependencies, and reproducible browser source. Keep reference downloads outside it. Use a separate source record showing which code generates which geometry and motion. Verify file paths and network requests; no hidden reference mesh or downloaded motion may be loaded by the finished preview. Do not substitute screenshots or video for a real working interactive 3D artifact.

Give the user the actual browser showcase, relevant alternate views and playback, plus original editable code/files and a stable version. Show the real results; never fabricate verification. Preserve everything needed to reproduce the approved result. This guide is about native authoring only.

## 9. Practical accuracy audit

Translate the reference into a compact, actionable feature inventory rather than a vague aesthetic description. For example, on a realistic vehicle, treat stance, wheel placement, cabin silhouette, bumper openings, light outlines, wing supports, mirrors and the relationship between panels as separate observations. For a character, identify body proportions, posture, silhouette, clothing construction, joint placement and facial structure. For a mechanical object, understand how its parts join and move. Select the most discriminating features first.

For a complex reference-based model, use a small comparison table with columns: observed feature, reference evidence, current deviation, intended correction, and verification after revision. Use the same coordinate basis for relative dimensions (e.g. width relative to overall length). Mark occluded or unknown features as uncertain. Never guess a dimension and describe it as reference-verified. When reliable dimensional diagrams exist, use them to constrain the primary form and validate measurements of your own geometry. Compare silhouette contours and landmark positions visually; a transparent overlay of properly aligned renders and reference images can reveal errors that separate screenshots hide. This is a review aid, never a way to extract geometry or mechanically trace a downloaded asset.

Do not hide deficiencies with dramatic lights, wide-angle distortion, framing, darkness, text labels, or heavy post-processing. Render an honest neutral inspection view, including the back and less flattering sides. For transparent surfaces or openings, inspect the interior at an appropriate angle. A real hole, recessed cavity, shaped lip or panel seam should have convincing depth where visible. A painted black patch pretending to be a deep vent is often inadequate. Inspect the authored scene without decorative effects if needed to distinguish a shape problem from a lighting problem. Correct structural problems at the geometry level rather than disguising them.

## 10. Progressive refinement with a meaningful stopping condition

First create a simple, editable blockout to establish space, scale, silhouette and motion. It is an intermediate artifact, not the finished deliverable. Use that blockout to identify errors before investing in decorative details. Then replace insufficient placeholder forms with appropriate shaped surfaces, consciously designed topology and visible joins. Rebuild a weak core instead of endlessly adding details around it. Add surface transitions, distinct functional structures, then micro-detail and purposeful imperfections at the appropriate scale. Make changes to the editable source, not a screenshot.

At each substantial review, separate defects from opportunities: a bad seam is a defect; more convincing curvature, a richer wheel assembly, or subtle material response may be an opportunity even if the existing object functions. Prioritize a small number of the largest visual improvements, execute them, render again, and compare. Record actual changed areas and observed results. Keep earlier snapshots for regression checks. Do not inflate work with cosmetic variations, meaningless repetitions, or arbitrary counts of keyframes and meshes. If another pass would bring the asset materially closer to the specified target, do it. If an inaccessible reference, tool failure, conflicting requirement or authorized resource limit genuinely prevents further progress, report what is missing and what remains unfinished rather than pretending success. Do not run indefinitely when evidence shows no further worthwhile improvement.

For animation, evaluate the motion as a sequence, not merely a few attractive poses. Compare action timing by normalized progress or explicit timestamps. Check ease-in, acceleration, impact, holding, release and recovery separately. Use browser recording or frame sampling when available, and inspect unusual intermediate poses at reduced playback speed. More keyframes are only helpful if they improve the motion trajectory, timing, contacts or subtle secondary movement. Verify that joining consecutive motions does not break their continuity.

## 11. Evidence and reusable source

Keep a small final acceptance record in the project: precise subject and reference sources, observed reference landmarks, verified original authorship, actual review views, substantial improvements, runtime checks, and explicit remaining limitations. Store at least the relevant neutral comparison views or actual motion samples when practical. If a browser cannot produce evidence, mark the visual check unverified instead of substituting a code-only assertion. Test a clean reload from the delivered source, including material and texture availability, scene dimensions, and animation playback. Keep geometry recipes, material parameters, names, pivot transforms and animation tracks accessible as structured source data rather than baking everything into an opaque rendering trick. The approved visual result should be reproducible without the original reference viewer or private downloads.

## Primary technical resources
- https://threejs.org/docs/ — official API reference
- https://threejs.org/examples/ — official examples to learn techniques, not prebuilt asset downloads
- Read current documentation for whichever native geometry, materials, renderer, animation or controls APIs you choose. Avoid assuming features without checking actual library version.
