// Zon selamat teks Toon 3D: satu video untuk Shorts, Reels dan TikTok. Unit 540x960 (darab 2 = piksel 1080x1920).
// Dimuat dalam scene/index.html SEBELUM scene.js:  <script src="/.claude/skills/zomeo-video/konsep/toon-3d/enjin/zon-teks.js"></script>
// Scene tetap melukis teks seperti biasa; selepas setiap frame fail ini mengalihkan (translate/scale) teks yang keluar zon.
// Tiada keadaan disimpan antara frame: frame yang sama sentiasa memberi kedudukan yang sama.
// Subtitle menutup objek utama? Tetapkan aras untuk satu ayat penuh:  <script>window.ZON_ARAS = [[dari, hingga, 'atas' | y], ...]</script>
// Cop, nombor atau tajuk menutup objek utama?  window.ZON_BLOK = [[dari, hingga, y tengah], ...]
(() => {
  const Z = { atas: 90, bawah: 725, kiri: 20, kanan: 520, butang: 450, butangDari: 420, tera: 108, tajuk: 164, cap: 700, capLebar: 345 };
  const qs = new URLSearchParams(location.search), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  if (qs.has('thumb')) return;                                       // thumbnail ada susun atur sendiri
  const css = document.createElement('style'); css.textContent = `
    #ui .caption { left: ${270 - Z.capLebar / 2}px; right: auto; width: ${Z.capLebar}px; bottom: ${960 - Z.cap - 22}px; text-wrap: balance; }
    #ui .brand { top: ${Z.tera - 14}px !important; right: 27px; line-height: 28px; }`;
  document.head.append(css);
  const ui = document.getElementById('ui'), frame = document.getElementById('frame'), ctx = document.createElement('canvas').getContext('2d'), M = new Map();
  let seekT = null, obs;
  const masa = () => seekT ?? +(document.getElementById('scrub')?.value || 0);
  const aras = () => { const t = masa(), a = (window.ZON_ARAS || []).find(r => t >= r[0] - .002 && t < r[1] - .002); return a ? a[2] : Z.cap; };
  const arasBlok = () => { const t = masa(), a = (window.ZON_BLOK || []).find(r => t >= r[0] - .002 && t < r[1] - .002); return a ? a[2] : null; };
  const nampak = e => e.style.display !== 'none' && e.textContent.trim() !== '' && +(e.style.opacity || 1) > .02;

  // kotak dakwat sebenar (bukan kotak baris) tanpa transform, dalam unit 540x960
  function dakwat(e) {
    const key = e.id + '|' + e.className + '|' + e.style.fontSize + '|' + (e.classList.contains('label') ? '' : e.style.top + '|' + e.style.bottom) + '|' + e.innerHTML;
    let r = M.get(key); if (r) return r;
    const S = e.style, simpan = [S.transform, S.translate, S.scale]; S.transform = 'none'; S.translate = 'none'; S.scale = 'none';
    const F = frame.getBoundingClientRect(), k = F.width / 540, B = e.getBoundingClientRect(), garis = parseFloat(getComputedStyle(e).webkitTextStrokeWidth) / 2 || 0;
    const L = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      if (!n.data.trim()) continue;
      const cs = getComputedStyle(n.parentElement), rg = document.createRange(); rg.selectNodeContents(n);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const m = ctx.measureText(n.data), A = m.fontBoundingBoxAscent, D = m.fontBoundingBoxDescent, g = parseFloat(cs.webkitTextStrokeWidth) / 2 || garis;
      for (const q of rg.getClientRects()) { if (q.width < 1) continue; const y = (q.top - F.top) / k + (q.height / k) * A / (A + D);
        L.push({ x0: (q.left - F.left) / k - g, x1: (q.right - F.left) / k + g, y0: y - m.actualBoundingBoxAscent - g, y1: y + m.actualBoundingBoxDescent + g }); }
    }
    [S.transform, S.translate, S.scale] = simpan;
    const o = getComputedStyle(e).transformOrigin.split(' ').map(parseFloat), bx = (B.left - F.left) / k, by = (B.top - F.top) / k;
    r = L.length ? { x0: Math.min(...L.map(q => q.x0)), x1: Math.max(...L.map(q => q.x1)), y0: Math.min(...L.map(q => q.y0)), y1: Math.max(...L.map(q => q.y1)), ox: bx + o[0], oy: by + o[1], bx, by, bw: B.width / k, bh: B.height / k } : null;
    if (r) { const t = Math.min(...L.map(q => q.y0)); r.b1 = Math.max(...L.filter(q => q.y0 < t + 14).map(q => q.y1)); }   // hujung bawah baris pertama
    if (document.fonts.status === 'loaded') { if (M.size > 4000) M.clear(); M.set(key, r); }
    return r;
  }
  const letak = (e, tx, ty, f) => { const a = `${tx.toFixed(2)}px ${ty.toFixed(2)}px`, b = f === 1 ? 'none' : f.toFixed(4); if (e.dataset.zt !== a) { e.style.translate = a; e.dataset.zt = a; } if (e.dataset.zs !== b) { e.style.scale = b; e.dataset.zs = b; } };
  // had kanan mengecil beransur-ansur menghampiri lajur butang supaya label yang bergerak tidak melompat
  const kanan = y1 => Z.kanan - (Z.kanan - Z.butang) * clamp((y1 - (Z.butangDari - 70)) / 66, 0, 1);

  function susun() {
    if (!ui.firstChild) return;
    const cap = document.getElementById('cap'), a = aras(), ada = cap && nampak(cap); let bawah = Z.bawah - 2, atas = 126, capKotak = null;
    if (ada) {
      const r = dakwat(cap), f = Math.min(1, (Z.capLebar + 8) / (r.x1 - r.x0)), naik = a === 'atas' ? atas + 92 - 722 : a - Z.cap;
      letak(cap, r.x1 - r.x0 > Z.capLebar ? -f * ((r.x0 + r.x1) / 2 - 270) : 0, naik + (1 - f) * (r.bh / 2), f);
      capKotak = { y0: 722 + naik - 92, y1: 722 + naik };             // ruang dua baris sentiasa disimpan
      if (a === 'atas') atas = capKotak.y1 + 8; else bawah = Math.min(bawah, Math.min(capKotak.y0, r.y0 + naik) - 4);
    }
    // blok: tajuk, nombor, cop, ajakan follow
    const blok = [...ui.children].filter(e => /(^| )(num|stamp|title|ttl)( |$)/.test(e.className + ' ' + e.id) && nampak(e)).map(e => ({ e, r: dakwat(e) })).filter(b => b.r).sort((p, q) => p.r.y0 - q.r.y0), K = [];
    for (const { e, r } of blok) {
      const senget = e.classList.contains('stamp') ? (r.x1 - r.x0) * .044 : 0, rendah = (r.y0 + r.y1) / 2 > 480, w = r.x1 - r.x0, h = r.y1 - r.y0 + 2 * senget;
      let f = Math.min(1, (rendah ? Z.butang - Z.kiri : Z.kanan - Z.kiri - 8) / w); if (h * f > bawah - atas) f = (bawah - atas) / h;
      let y0; const tetap = arasBlok();
      if (tetap !== null && !rendah) { f = Math.min(f, 2 * (Z.butang - 270 - 6) / w); y0 = clamp(tetap - h * f / 2, 122, bawah - h * f); }
      else if (rendah) y0 = Math.min(r.y0 - senget, bawah - h * f);
      else y0 = Math.max(atas, r.y0 - senget, Z.tajuk - (r.b1 - r.y0) * f / 2 - senget);
      y0 = Math.min(y0, bawah - h * f);
      const y1 = y0 + h * f, hw = w * f / 2, cx = clamp((r.x0 + r.x1) / 2, Z.kiri + hw, Math.max(Z.kiri + hw, (y1 > Z.butangDari ? Z.butang : Z.kanan) - hw));
      letak(e, cx - (r.ox + f * ((r.x0 + r.x1) / 2 - r.ox)), y0 + senget * f - (r.oy + f * (r.y0 - r.oy)), f);
      if (tetap !== null && !rendah) ; else if (rendah) bawah = y0 - 6; else atas = y1 + 6;
      K.push({ x0: cx - hw, x1: cx + hw, y0, y1 });
    }
    // label penunjuk: ikut objek, tetapi kekal dalam zon dan tidak menindih subtitle atau tajuk
    const J = [];
    for (const e of ui.querySelectorAll('.label')) {
      if (!nampak(e)) continue; const r = dakwat(e); if (!r) continue;
      const x = parseFloat(e.style.left) || 0, y = parseFloat(e.style.top) || 0, w = r.x1 - r.x0, h = r.y1 - r.y0, dy = (r.y0 + r.y1) / 2 - (r.by + r.bh / 2), f = Math.min(1, (Z.butang - Z.kiri) / w), hw = w * f / 2, hh = h * f / 2;
      let cy = clamp(y + dy, 126 + hh, bawah - hh), cx = x;
      for (const b of [...K, ...J]) if (x + hw > b.x0 && x - hw < b.x1 && cy + hh > b.y0 - 4 && cy - hh < b.y1 + 4) cy = (cy < (b.y0 + b.y1) / 2 && b.y0 - 4 - 2 * hh > 126) ? b.y0 - 4 - hh : b.y1 + 4 + hh;
      cy = clamp(cy, 126 + hh, bawah - hh); cx = clamp(cx, Z.kiri + hw, kanan(cy + hh) - hw);
      letak(e, cx - x - r.bw / 2 * (1 - f), cy - dy * f - y - r.bh / 2 * (1 - f), f); J.push({ x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh });
    }
    obs?.takeRecords();
  }
  // kotak sebenar pada skrin selepas semua transform (untuk semak-teks.mjs)
  function kotak() {
    return [...ui.querySelectorAll('.caption, .num, .stamp, .title, .ttl, #title, #ttl, .label, .brand')].filter(nampak).map(e => {
      const r = dakwat(e); if (!r) return null; const c = getComputedStyle(e), sc = c.scale === 'none' ? 1 : parseFloat(c.scale), tr = c.translate === 'none' ? [0, 0] : c.translate.split(' ').map(parseFloat), m = new DOMMatrix(c.transform === 'none' ? '' : c.transform);
      const lb = e.classList.contains('label'), ex = lb ? (parseFloat(e.style.left) || 0) - r.bx : 0, ey = lb ? (parseFloat(e.style.top) || 0) - r.by : 0;
      const P = [[r.x0, r.y0], [r.x1, r.y0], [r.x0, r.y1], [r.x1, r.y1]].map(([x, y]) => { const q = m.transformPoint(new DOMPoint(x - r.ox, y - r.oy)); return [r.ox + ex + (tr[0] || 0) + sc * q.x, r.oy + ey + (tr[1] || 0) + sc * q.y]; });
      const s = Math.hypot(m.a, m.b);
      return { k: e.className.split(' ')[0] || e.id, id: e.id, s: e.innerText.replace(/\s+/g, ' ').trim(), skala: s, kecil: sc, x0: Math.min(...P.map(p => p[0])), x1: Math.max(...P.map(p => p[0])), y0: Math.min(...P.map(p => p[1])), y1: Math.max(...P.map(p => p[1])) };
    }).filter(Boolean);
  }
  // teks dalam #ui yang tidak diuruskan (nama kelas lain): penyemak gagal supaya ia tidak terlepas
  const asing = () => [...ui.children].filter(e => nampak(e) && getComputedStyle(e).display !== 'none' && e.innerText.trim() && !e.matches('.caption, .num, .stamp, .title, .ttl, #title, #ttl, .label, .brand')).map(e => e.innerText.trim().slice(0, 40));
  let pemain; Object.defineProperty(window, 'ZOMEO', { configurable: true, get: () => pemain, set: v => { const s = v.seek; v.seek = t => { seekT = t; s(t); susun(); }; v.zon = kotak; v.asing = asing; pemain = v; } });
  document.addEventListener('pointerdown', () => { seekT = null; }, true);   // pratonton: ikut garis masa semula
  obs = new MutationObserver(susun); obs.observe(ui, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
  document.fonts.ready.then(() => { M.clear(); susun(); }); document.fonts.addEventListener('loadingdone', () => { M.clear(); susun(); });
  window.ZON = { ...Z, susun, kotak };
})();
