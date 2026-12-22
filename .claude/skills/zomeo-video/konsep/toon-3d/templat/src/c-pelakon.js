// =====================================================================
// PELAKON: fungsi make…() membina, pose…() menggerakkan. Setiap pelakon ada garis luar sendiri (userData.ol).
// =====================================================================
// GANTI objek contoh ini. Ukir bentuk (lathe, extrude, ubah bucu), jangan cantum bola sahaja.
function makeHero() {
  const G = new THREE.Group(), ol = outlineMatU(0.01); G.userData.ol = ol; scene.add(G);
  const body = add(G, new THREE.IcosahedronGeometry(0.5, 1), '#4aa3df', [0, 0.62, 0], { ol });
  add(G, new THREE.CylinderGeometry(0.42, 0.5, 0.12, 40), '#e9dcc2', [0, 0.06, 0], { ol });
  Object.assign(G.userData, { body, hi: 0 }); return G;
}
function poseHero(G, { turn = 0, lift = 0, hi = 0 } = {}) { G.userData.body.rotation.y = turn; G.userData.body.position.y = 0.62 + lift; G.userData.hi = hi; G.userData.ol.color.copy(OLBASE).lerp(new THREE.Color(HICOL), clamp(hi)); }
const HERO = makeHero(), ACTORS = [HERO];
