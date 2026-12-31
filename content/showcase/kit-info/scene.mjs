// scene: what the kit is, for the Info tab of its showcase page (/showcase/scene/info). The
// shape and the rules are in index.mjs.

export default {
  id: 'scene',
  verb: 'Model in 3D.',
  pitch:
    'Scene is a 3D editor for modelling, sculpting, rigging, animation, simulation and rendering. ' +
    'Scenes save as .kscene. Models come in from glTF, FBX, USD, OBJ, STL and .blend, and go back out to all of them except .blend. ' +
    'Your AI models, lights, animates and renders in the same scene as you, and you can undo its steps without losing yours.',
  forWho: '3D artists, product designers and makers who want a modeller their AI can drive.',
  features: [
    {
      title: 'Modelling',
      lead: 'Build meshes from primitives and shape them in edit mode or with a modifier stack.',
      items: [
        'Mesh primitives (plane, cube, circle, UV sphere, icosphere, cylinder, cone, torus, grid), plus Bézier curves, paths, text, lattices and empties',
        'Edit mode tools: extrude, inset, bevel, loop cut, knife, bridge, bisect, spin, symmetrize, merge, dissolve, edge slide and proportional editing',
        'Modifiers, including mirror, array, subdivision, solidify, bevel, boolean, screw, shrinkwrap, lattice, multiresolution and Geometry Nodes',
        'Geometry Nodes with node groups, repeat and simulation zones, and Bézier, Catmull-Rom and NURBS splines',
        'Sculpt mode with brushes, masks, face sets, dynamic topology, remesh and multiresolution levels',
        'Seams and UV unwrapping (angle-based, conformal or minimum-stretch), box, cylinder, sphere and smart projections, pins and live relaxation in the UV editor',
      ],
    },
    {
      title: 'Materials and lighting',
      lead: 'Give objects physically based materials and light the scene.',
      items: [
        'Materials with base colour, metallic, roughness, transmission, IOR and emission',
        'Image textures for base colour, metallic-roughness and normal maps',
        'Shader node trees with Principled BSDF, glass, emission, volume, noise, Voronoi, colour ramp, bump and normal-map nodes',
        'Point, sun, spot and area lights; world colour or an HDR environment image',
        '`light.studio` builds a three-point key, fill and rim rig aimed at an object, in product, dramatic or soft presets',
        'A Landscape setting for fast renders: a sky with clouds and haze, and surface detail such as rock, grass, foliage, rivers and lakes',
      ],
    },
    {
      title: 'Rigging',
      lead: 'Make characters and mechanisms move with bones, weights and constraints.',
      items: [
        'Armatures with bones, pose mode, envelopes, dual-quaternion skinning and custom bone shapes',
        'Weight painting with brushes, linear and radial gradients and X mirror',
        'Constraints, including Track To, Child Of, IK, Stretch To, Floor and Spline IK',
        'Vertex groups and shape keys',
      ],
    },
    {
      title: 'Animation',
      lead: 'Key anything on a timeline and refine the motion in the graph editor and NLA.',
      items: [
        'Keyframes with Bézier, linear or constant interpolation on a timeline',
        'Graph editor with F-curve modifiers such as cycles, noise, stepped and limits',
        'Actions, keying sets, drivers, and NLA tracks with transition and meta strips',
        'Product-shot moves baked to keys in one step: `camera.move` presets (push in, orbit, crane rise, reveal, whip, follow, zoom through and more), `camera.shake`, `camera.handheld`, and `object.drop`, `object.pop`, `object.hop`, `object.gather`, `object.wave`',
      ],
    },
    {
      title: 'Simulation',
      lead: 'Let physics and particles do the motion for you, then bake it.',
      items: [
        'Rigid bodies with box, sphere, capsule, cylinder, hull and mesh shapes, and fixed, point, hinge, slider, spring and motor constraints',
        'Cloth and soft bodies, with per-body weights for force fields',
        'Force, wind, vortex, turbulence and drag fields, and collision objects',
        'Emitter and hair particles, hair grooming brushes, and airborne boids that flock, seek and avoid',
      ],
    },
    {
      title: 'Rendering and review',
      lead: 'Look through the camera and render a still, a movie, or a path-traced picture.',
      items: [
        'Solid, wireframe, material and rendered views; the editor draws the viewport on the GPU (WebGL2)',
        'Fast renders with ambient occlusion, or a progressive path tracer with denoising, glass, depth of field, motion blur and volumes',
        'Colour management with the Standard, AgX or Khronos PBR Neutral view, looks and exposure',
        'A compositor with render passes, Cryptomatte mattes, blur, glare, defocus, keying and colour nodes',
        'Animations render to an MP4 video, with music or sound cues you add',
        'Comments on an object or on the whole scene, with replies, kept in the .kscene file',
      ],
    },
  ],
  formats: [
    { ext: 'kscene', open: true, save: true, note: 'Scene\'s own file: objects, materials, modifiers, animation and comments. The workspace keeps its meshes and images; File › Send a Copy… puts them in one file with the scene for someone else.' },
    {
      ext: 'glb',
      open: false,
      imports: true,
      save: true,
      note: 'Imports into a scene and exports from one. Hierarchy, PBR materials and textures, cameras, lights, skins, shape keys and transform animation. Modifiers are applied on export.',
    },
    {
      ext: 'gltf',
      open: false,
      imports: true,
      save: true,
      note: 'Imports into a scene and exports from one, as JSON with the buffer embedded in the file. A .gltf comes in with the .bin file and the pictures it names when they lie beside it, up to 256 files and 512 MB.',
    },
    {
      ext: 'fbx',
      open: false,
      imports: true,
      save: true,
      note: 'Imports into a scene and exports from one. Reads binary 7.x and ASCII FBX; writes binary FBX 7400. Hierarchy, materials with their base colour image, cameras, lights, skins, blend shapes, and animation baked to one key per frame.',
    },
    {
      ext: 'usdz',
      open: false,
      imports: true,
      save: true,
      note: 'Imports into a scene and exports from one, with the material images packaged.',
    },
    ...['usda', 'usdc'].map((ext) => ({ ext, open: false, imports: true, save: true, note: 'Imports into a scene and exports from one, as a USD layer. Material values come across without image files.' })),
    { ext: 'obj', open: false, imports: true, save: true, note: 'Imports into a scene and exports from one. Positions, UVs, n-gon faces and object names in world space. Material names only; no .mtl file is read or written.' },
    { ext: 'stl', open: false, imports: true, save: true, note: 'Imports into a scene and exports from one. Triangles in world space. Reads binary and ASCII STL; writes binary. Geometry only.' },
    {
      ext: 'blend',
      open: false,
      imports: true,
      save: false,
      note: 'Imports into a scene; not saved back. Objects, hierarchy, meshes with the UV maps their materials read, curves, text, materials and the images packed in the file, cameras, lights, empties, armatures with their pose and weights, hair, object keyframes and common modifiers. Shape keys come with their values, and materials with their nodes and node groups. Editing the faces of a mesh drops its extra UV maps, and exports have only the mesh’s own.',
    },
    { ext: 'png', open: false, save: true, note: 'Export only: a render of the camera view. PNG and JPEG images also load as textures.' },
    { ext: 'mp4', open: false, save: true, note: 'Export only: the camera animation as video, with optional sound cues. Up to two minutes, about 50 seconds at 1920 × 1080 and 24 fps.' },
  ],
  prompts: [
    {
      ask: 'Make a simple wooden table: a top and four legs, with a camera that shows all of it.',
      does: 'Makes the wood with `material.new`, adds and names the parts with `mesh.add`, aims the camera with `object.transform` and `object.lookAt`, then runs `scene_check` and looks at the picture.',
    },
    {
      ask: 'Light this product for a studio shot and do a slow orbit around it over five seconds.',
      does: 'Builds a key, fill and rim rig with `light.studio`, sets the length with `frame.range`, then keys the camera with `camera.move` using the `orbit` preset.',
    },
    {
      ask: 'Round off the edges of the box and make it look like frosted glass.',
      does: 'Adds a bevel modifier with `modifier.add`, sets roughness, transmission and IOR with `material.set`, then renders it with the path tracer through `scene_export`.',
    },
    {
      ask: 'Drop the five cubes onto the floor one after another, then shake the camera when the last one lands.',
      does: 'Keys the falls with `object.drop` and adds a decaying jolt at the landing frame with `camera.shake`.',
    },
    {
      ask: 'This imported model renders black on one side. Fix it.',
      does: 'Runs `scene_check`, which flags inside-out or mixed normals, then applies the suggested `mesh.recalculateNormals` fix.',
    },
  ],
  agentChecks: [
    '`scene_check` lists problems with a code and, where one exists, a ready-to-run fix: zero scale, broken Geometry Nodes or booleans, empty or inside-out meshes, zero-area faces, mixed normals, image materials without UVs, no camera, no light, objects outside the shot, and unused materials.',
    '`scene_inspect` reports every object with its transform, dimensions and material, plus the camera, world and render size, and returns a picture through the camera or from any side, at any time.',
    '`scene_export` renders a still or a movie through the scene camera, so the agent can look at the result before it reports back.',
    'Drafts and undo: the agent can work in a draft that only you merge or discard, and it takes back its own steps without touching yours.',
  ],
  switchingFrom: [
    {
      from: 'Blender',
      line: 'Brings in your .blend files (meshes, curves, text, materials, cameras, lights, armatures, keyframes and common modifiers).',
    },
  ],
  limits: [
    'Your AI does not rig, sculpt, or make particles, hair, shape keys, object constraints, drivers, NLA tracks or a new compositing setup yet; those are for you in the editor.',
    'You cannot save back to .blend, and .blend import skips images that are not packed in the file and some material nodes.',
    'Text objects have one regular typeface each for Latin, Chinese, Japanese and Korean. Emoji, Arabic, Hebrew, Thai and Indian scripts come out as question marks, and the check says so.',
    'The timeline does not store sound: you add sound cues when you export a video. glTF export animates transforms, bones and shape keys; light power, lens and material colour stay out.',
    'The rendered viewport preview tops out at 512 pixels per side and 256 samples; motion blur and compositing appear only in final renders.',
  ],
  faq: [
    {
      q: 'Can Scene open Blender files?',
      a: 'It imports .blend files: objects and their hierarchy, meshes with the UV maps their materials read, curves, text, materials (the Principled BSDF values and packed images), cameras, lights, empties, armatures, object keyframes and common modifiers. Shape keys come with their values, and materials with their nodes and node groups. Editing the faces of a mesh drops its extra UV maps. It cannot save .blend.',
    },
    {
      q: 'Which 3D formats can I export?',
      a: 'GLB and glTF, FBX, USD (USDA, USDC and USDZ), OBJ and STL, plus PNG renders and MP4 video of a camera animation. Your editable scene stays in .kscene.',
    },
    {
      q: 'Can I export STL for 3D printing?',
      a: 'Yes. STL export writes binary triangles of the visible meshes in world space, with modifiers applied. Run the check first: it flags inside-out meshes, mixed normals and faces with no area.',
    },
    {
      q: 'Does Scene render photoreal images?',
      a: 'It has a fast renderer and a progressive path tracer with denoising, glass, depth of field, motion blur, volumes and HDR environment lighting, plus a compositor for the result.',
    },
    {
      q: 'Can my AI build and animate a scene?',
      a: 'Yes. The agent finds commands with `scene_commands`, runs them in steps with `scene_run`, inspects the scene and checks it. It can model, unwrap, assign materials, build shader and geometry nodes, light, key objects, stage camera moves, and simulate rigid bodies, cloth and soft bodies, and you can undo its steps separately from yours. Rigging, sculpting and particles are done in the editor.',
    },
    {
      q: 'Is Scene free?',
      a: 'Yes, Scene is free in the Kition desktop app.',
    },
  ],
  sources: [
    'kition-scene README.md, kit.json (formats, exports, imports, headless executable kition-scene, agent.editorOnly)',
    'kition-scene docs/writing-format.md, bindings/wasm/src/agent.rs (an agent\'s commands and their values)',
    'kition-scene bindings/wasm/src/commands_promo.rs, bindings/wasm/src/commands.rs (camera.move presets, camera.shake, camera.handheld, light.studio presets, object.drop/pop/hop/gather/wave)',
    'kition-scene bindings/wasm/src/check.rs, agent/checks.json, agent/guide.md (check codes, tools, fixes, previews, drafts, undo scope)',
    'kition-scene bindings/wasm/src/commands_anim.rs, bindings/wasm/src/movie.rs, web/src/RenderDialog.tsx (MP4 with sound cues and its length limit, stills, path tracer)',
    'kition-scene crates/engine/model/src/{modifiers,constraints,fmodifier,physics,text}.rs, crates/engine/model/src/sculpt/mod.rs (kinds; the one bundled font)',
    'kition-scene crates/formats/exchange/src/{lib,gltf,gltf_anim,gltf_skin,obj,stl}.rs, crates/formats/exchange/tests/round_trip.rs (glTF/OBJ/STL fidelity)',
    'kition-scene crates/formats/fbx/src/{lib,import,export}.rs (FBX read binary/ASCII, write binary 7400)',
    'kition-scene crates/formats/usd/src/{lib,import,export,skel}.rs, docs/features/usdc.md (USDA/USDC/USDZ, raw layers without images)',
    'kition-scene crates/formats/blend/src/{lib,mesh,rig,anim,shape,strands,surface}.rs, crates/formats/blend/tests/synthetic.rs (.blend import: UV map, packed images, armatures, hair, modifiers)',
    'kition-scene crates/render/raster/src/lib.rs, crates/render/trace/src/{lib,denoise}.rs, web/src/GlViewport.tsx (renderers)',
    'kition-scene docs/gaps.md, docs/parity/target-app-parity.md, docs/features/rendered-viewport.md (viewport and colour-management limits)',
    'kition 0.2.7 kit over kition mcp, 2026-12-22 (every prompt, every export and import format but a rigged .blend, comments, a draft)',
  ],
}
