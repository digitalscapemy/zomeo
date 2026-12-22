// =====================================================================
// DUNIA: satu tempat sahaja. Unit = meter, y 0 = tanah. Tulis koordinat penting di sini.
// =====================================================================
scene.background = new THREE.Color('#cfe6ee'); scene.fog = new THREE.Fog('#cfe6ee', 14, 60);
const hemi = new THREE.HemisphereLight('#f2f6ff', '#9c8a62', 1.7); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0cc', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.position.set(5, 9, 6);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); scene.add(sun, sun.target);
const OLE = outlineMatU(0.01); // garis luar persekitaran, dilaras dalam postFrame
const GROUND = add(scene, new THREE.CylinderGeometry(40, 40, 0.2, 64), '#8fbf5a', [0, -0.1, 0], { line: false, cast: false });
// GANTI: bina tempat sebenar topik anda (bangunan, perabot, pokok, prop) dengan add(...) dan ol: OLE
