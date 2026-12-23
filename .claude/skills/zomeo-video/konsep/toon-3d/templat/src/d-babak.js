// =====================================================================
// GARIS MASA: setiap gerakan ikut perkataan VO
// =====================================================================
const JENAMA = 'NAMA CHANNEL'; // GANTI dengan <CHANNEL> (jenama.json)
// belum ada timings.json? masa dianggar daripada ../vo.md supaya preview boleh ditonton sebelum VO dijana
async function anggar() { const md = await (await fetch('../vo.md')).text(), o = {}; for (const m of md.matchAll(/^## (c\d+)[^\n]*\n([\s\S]*?)(?=^## |^---|$(?![\s\S]))/gm)) { let t = 0; const words = m[2].split(/\r?\n/).filter(l => l.startsWith('>')).join(' ').replace(/[>*]/g, ' ').trim().split(/\s+/).map(w => { const x = { w, t: +t.toFixed(2) }; t += 0.42 + (/[.?!…]$/.test(w) ? 0.4 : 0); return x; }); o[m[1]] = { dur: +t.toFixed(2), words }; } console.log('masa ANGGARAN daripada vo.md'); return o; }
const TR = await fetch('timings.json?v=' + Date.now());
const TIM = TR.ok ? await TR.json() : await anggar();
const ORDER = Object.keys(TIM);
const LEAD = 0.15, GAP = 0.6, TAIL = 2.0;
let acc = LEAD; const START = {};
for (const c of ORDER) { START[c] = acc; acc += TIM[c].dur + GAP; }
const TOTAL = acc - GAP + TAIL;
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9\-]/g, '');
// WT('c3', 'perkataan') = saat perkataan itu disebut, dari mula klip (nth = kali ke berapa, bermula 0)
function WT(c, word, nth = 0) { let n = 0; for (const x of TIM[c].words) if (norm(x.w).startsWith(norm(word))) { if (n++ === nth) return x.t; } console.warn('tiada perkataan', c, word); return 0; }
const KEY = new Set(['follow']); // GANTI: perkataan kuning dalam caption, huruf kecil
const CAPS = {};
for (const c of ORDER) { const ws = TIM[c].words, out = []; let cur = []; ws.forEach((x, i) => { cur.push(x); if (/[.,!?…:]$/.test(x.w) || cur.length >= 3 || i === ws.length - 1) { out.push({ t: cur[0].t, words: cur.map(y => y.w) }); cur = []; } }); CAPS[c] = out; }

// ---------- UI ----------
const ui = document.getElementById('ui');
ui.innerHTML = `<div class="stamp" id="stamp"></div><div class="label" id="lb1"></div><div class="num" id="num"></div><div class="caption" id="cap"></div><div class="brand">${JENAMA}</div>`;
const $ = (id) => document.getElementById(id);
const el = { stamp: $('stamp'), lb1: $('lb1'), cap: $('cap'), num: $('num') };
function show(e, on) { e.style.display = on ? '' : 'none'; }
function label(e, txt, p, color, k, px = 58) { if (k <= 0.01) return; const q = p.clone().project(camera); show(e, true); if (e.innerHTML !== txt) e.innerHTML = txt; e.style.left = ((q.x + 1) / 2 * W) + 'px'; e.style.top = ((1 - q.y) / 2 * H) + 'px'; e.style.fontSize = px + 'px'; e.style.transform = `translate(-50%,-50%) scale(${backOut(clamp(k))})`; e.style.setProperty('--c', color); }
function num(html, k, cls = '') { if (k <= 0) return; show(el.num, true); el.num.className = 'num ' + cls; if (el.num.innerHTML !== html) el.num.innerHTML = html; el.num.style.transform = `scale(${backOut(clamp(k / 0.35))})`; }

// ---------- kamera ----------
const TGT = V(0, 0, 0); let BLEND = null;
// orbit mengelilingi p: jarak d, yaw dan pitch dalam darjah
function cam(p, d, yaw = 0, pitch = 10) { const y = yaw * PI / 180, q = pitch * PI / 180; let c = V(Math.sin(y) * Math.cos(q), Math.sin(q), Math.cos(y) * Math.cos(q)).multiplyScalar(d).add(p), t = p.clone(); if (BLEND) { c = LV(BLEND.c, c, BLEND.k); t = LV(BLEND.t, t, BLEND.k); } camera.position.copy(c); camera.lookAt(t); camera.updateMatrixWorld(); TGT.copy(t); }
const JOINB = 0.9; // saat kamera bersambung selepas setiap sempadan klip

// ---------- babak: satu fungsi setiap klip, lt = saat dalam klip ----------
// GANTI isi setiap babak ikut storyboard. Kamera sentiasa bergerak; sorot benda tepat pada perkataannya.
const C0 = V(0, 0.6, 0);
const CTA = ORDER[ORDER.length - 1];
function contoh(c, lt, yaw) { const u = lt / TIM[c].dur; cam(C0, lerp(3.6, 3.0, u), yaw + 14 * u, 12); poseHero(HERO, { turn: (START[c] + lt) * 0.4, lift: 0.04 * Math.sin((START[c] + lt) * 2), hi: env(lt, 0.8) }); hring(C0, 120, env(lt, 0.8), HICOL, lt); }
const SCN = Object.fromEntries(ORDER.map((c, i) => [c, (lt) => {
  contoh(c, lt, -30 + 14 * i);
  if (c === CTA && lt >= WT(c, 'follow') - 0.1) num(`Follow ${JENAMA}`, lt - WT(c, 'follow') + 0.1, 'cta');
}]));

// ---------- satu frame ----------
function resetWorld() { HRI = RPI = SPI = 0; [...HRING, ...RIP, ...ARWS, ...SPR, XM, CHK].forEach(o => { o.visible = false; }); show(el.lb1, false); show(el.num, false); show(el.stamp, false); ACTORS.forEach(a => { a.visible = true; }); }
function postFrame() { ACTORS.forEach(a => olFit(a, 3.4 + 2 * (a.userData.hi || 0))); OLE.userData.uW.value = clamp(pxW(camera.position.distanceTo(TGT), 3), 0.001, 0.06); }
function frame(T) {
  let i = 0; ORDER.forEach((k, j) => { if (T >= START[k] - (j ? GAP / 2 : LEAD)) i = j; }); const c = ORDER[i], lt = T - START[c], tb = START[c] - GAP / 2; BLEND = null;
  if (i && T < tb + JOINB) { const p = ORDER[i - 1]; resetWorld(); SCN[p](tb - START[p]); BLEND = { c: camera.position.clone(), t: TGT.clone(), k: smooth(0, 1, (T - tb) / JOINB) }; }
  resetWorld(); SCN[c](lt); BLEND = null; postFrame();
  const cs = CAPS[c]; let ci = -1; cs.forEach((x, j) => { if (lt >= x.t) ci = j; }); const off = ci < 0 || lt > TIM[c].dur + 0.2 || el.num.style.display !== 'none' && el.num.classList.contains('cta');
  el.cap.innerHTML = off ? '' : cs[ci].words.map(w => KEY.has(norm(w)) ? `<b>${w}</b>` : w).join(' ');
  // cop: perkataan selepas "Itulah"
  const ws = TIM[c].words, it = ws.findIndex(x => x.w.startsWith('Itulah'));
  if (it >= 0 && lt >= ws[it].t && lt < TIM[c].dur + 0.35) { const k = clamp((lt - ws[it].t) / 0.3), txt = ws.slice(it + 1).map(x => x.w.replace(/[.,!?:]/g, '')).join(' ').toUpperCase(); el.stamp.textContent = txt; el.stamp.style.fontSize = txt.length > 15 ? '45px' : ''; el.stamp.style.transform = `rotate(-5deg) scale(${lerp(2.2, 1, backOut(k))})`; show(el.stamp, true); }
  renderer.render(scene, camera);
}

// ---------- thumbnail: hero besar menghadap kamera ----------
function thumbFrame() {
  resetWorld(); cam(C0, 2.6, 24, 10); poseHero(HERO, { turn: 0.5, hi: 1 }); postFrame();
  ui.innerHTML = `<div style="position:absolute;left:0;right:0;top:44px;text-align:center;font-weight:800;line-height:.95;color:#fff;-webkit-text-stroke:13px #1d1d24;paint-order:stroke fill"><div style="font-size:72px">BARIS SATU</div><div style="font-size:92px;color:#ffcf3a;margin-top:4px">BARIS DUA?</div></div>
    <div style="position:absolute;left:0;right:0;bottom:70px;text-align:center;font-weight:800;font-size:36px;color:#fff;-webkit-text-stroke:9px #1d1d24;paint-order:stroke fill">subtajuk mudah</div><div class="brand" style="top:8px;font-size:18px">${JENAMA}</div>`;
  renderer.render(scene, camera); window.__thumb = true;
}
window.ZOMEO_THUMB = thumbFrame;
