// ---------- player + audio ----------
const scrub = $('scrub'), timeEl = $('time'), playBtn = $('play'), clipsEl = $('clips');
scrub.max = TOTAL.toFixed(2);
for (const c of ORDER) { const b = document.createElement('button'); b.textContent = c; b.onclick = () => seek(START[c] - 0.3); clipsEl.appendChild(b); }
const actx = new (window.AudioContext || window.webkitAudioContext)();
const BUF = {};
await Promise.all(ORDER.map(async c => { const r = await fetch(`../assets/vo/${c}.mp3`); if (r.ok) BUF[c] = await actx.decodeAudioData(await r.arrayBuffer()); })); // tiada mp3 = senyap
let playing = false, t0 = 0, pos = qs.has('t') ? parseFloat(qs.get('t')) : 0, srcs = [];
function stopAudio() { srcs.forEach(s => { try { s.stop(); } catch (e) {} }); srcs = []; }
function startAudio(from) {
  stopAudio();
  for (const c of ORDER) { if (!BUF[c]) continue; const st = START[c], d = BUF[c].duration; if (st + d <= from) continue;
    const s = actx.createBufferSource(); s.buffer = BUF[c]; s.connect(actx.destination); s.start(actx.currentTime + Math.max(0, st - from), Math.max(0, from - st)); srcs.push(s); }
}
function play() { actx.resume(); playing = true; t0 = actx.currentTime - pos; startAudio(pos); playBtn.textContent = '⏸ Pause'; }
function pause() { playing = false; stopAudio(); playBtn.textContent = '▶ Main'; }
function seek(t) { pos = clamp(t, 0, TOTAL); if (playing) play(); }
playBtn.onclick = () => playing ? pause() : play();
scrub.oninput = () => seek(+scrub.value);
window.ZOMEO = { seek: (t) => { pause(); pos = t; frame(t); }, TOTAL, START, LEAD, ORDER };
if (qs.has('dbg')) window.ZDBG = (s) => eval(s);
window.__ready = true;
if (qs.has('thumb')) thumbFrame();
else renderer.setAnimationLoop(() => {
  if (playing) { pos = actx.currentTime - t0; if (pos >= TOTAL) { pause(); pos = 0; } }
  scrub.value = pos; timeEl.textContent = pos.toFixed(1) + ' / ' + TOTAL.toFixed(1) + ' s';
  frame(pos);
});
