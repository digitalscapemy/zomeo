// Lancar pelayar headless untuk still/thumb/render di Windows, Mac dan Linux: Chrome dulu, kemudian Edge.
// ZOMEO_BROWSER=<laluan pelayar> untuk paksa satu pelayar.  ZOMEO_ANGLE=<d3d11|metal|swiftshader|...> untuk tukar pemacu grafik.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let pc;
try { pc = (await import('puppeteer-core')).default; }
catch { console.error('puppeteer-core belum dipasang. Jalankan sekali dalam akar repo:  npm install'); process.exit(1); }
export const puppeteer = pc;

const WIN = ['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].map(k => process.env[k]).filter(Boolean);
const MAC = ['/Applications', path.join(os.homedir(), 'Applications')];
// Chrome dulu: Edge 158 (10 Dis 2026) gagal dilancar oleh puppeteer ("Code: 0").
const PATHS = {
  win32: [...WIN.map(d => path.join(d, 'Google/Chrome/Application/chrome.exe')), ...WIN.map(d => path.join(d, 'Microsoft/Edge/Application/msedge.exe'))],
  darwin: ['Google Chrome', 'Microsoft Edge', 'Chromium'].flatMap(n => MAC.map(d => `${d}/${n}.app/Contents/MacOS/${n}`)),
  linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'],
}[process.platform] || [];
export const CANDS = [process.env.ZOMEO_BROWSER, ...PATHS].filter(p => p && fs.existsSync(p));

// Linux tanpa kad grafik (cth. Claude Code di cloud): WebGL guna perisian. Mesa llvmpipe ±3x lebih laju daripada swiftshader
// (apt-get install -y libgl1-mesa-dri libegl1 libgles2); swiftshader jika Mesa tiada.
const TANPA_GPU = process.platform === 'linux' && !fs.existsSync('/dev/dri');
const MESA = TANPA_GPU && ['x86_64', 'aarch64'].some(a => fs.existsSync(`/usr/lib/${a}-linux-gnu/dri/swrast_dri.so`) && fs.existsSync(`/usr/lib/${a}-linux-gnu/libEGL.so.1`));
const ANGLE = process.env.ZOMEO_ANGLE || { win32: 'd3d11', darwin: 'metal' }[process.platform] || (MESA ? 'gl-egl' : TANPA_GPU ? 'swiftshader' : undefined);
if (MESA && ANGLE === 'gl-egl') { process.env.EGL_PLATFORM ||= 'surfaceless'; process.env.LIBGL_ALWAYS_SOFTWARE ||= '1'; }
export const GPU_ARGS = ['--ignore-gpu-blocklist', '--enable-gpu', ...(ANGLE ? [`--use-angle=${ANGLE}`] : []),
  ...(ANGLE === 'swiftshader' ? ['--enable-unsafe-swiftshader'] : []), '--hide-scrollbars'];

// pelancaran gagal kadang-kadang tinggalkan profil sementara yang terkunci (EBUSY); jangan biar ia hentikan proses
process.on('unhandledRejection', (e) => { if (e && e.code === 'EBUSY') return; throw e; });
// three.js dari CDN dalam scene dilayan daripada node_modules (npm install), supaya render jalan walaupun CDN disekat (cloud).
const CDN = /^https:\/\/cdn\.jsdelivr\.net\/npm\/three@([\d.]+)\/([^?#]+)/, THREE = fileURLToPath(new URL('../node_modules/three/', import.meta.url));
let versi; try { versi = JSON.parse(fs.readFileSync(THREE + 'package.json', 'utf8')).version; } catch {}
function tempatan(b) {
  if (!versi && !TANPA_GPU) return b;
  const asal = b.newPage.bind(b);
  b.newPage = async (...a) => {
    const page = await asal(...a);
    // tanpa GPU: hentikan gelung pratonton (setAnimationLoop) selepas scene sedia; dalam mod render setiap frame dilukis oleh ZOMEO.seek,
    // dan gelung itu melukis semula frame yang sama tanpa henti (tangkapan skrin jadi ±10x lebih lambat)
    if (TANPA_GPU) await page.evaluateOnNewDocument(() => {
      if (!new URLSearchParams(location.search).has('render')) return;
      const asal = window.requestAnimationFrame.bind(window); let sedia = false;
      window.requestAnimationFrame = f => sedia ? 0 : asal(f);
      Object.defineProperty(window, '__ready', { configurable: true, get: () => sedia, set: v => { sedia = v; } });
    });
    if (!versi) return page;
    await page.setRequestInterception(true);
    page.on('request', (r) => {
      const m = CDN.exec(r.url()), f = m && m[1] === versi && path.join(THREE, m[2]);
      if (f && f.startsWith(THREE) && fs.existsSync(f)) r.respond({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(f) });
      else r.continue();
    });
    return page;
  };
  return b;
}
let good = null;
export async function launchBrowser(opts) {
  const list = good ? [good, ...CANDS.filter(p => p !== good)] : CANDS;
  let err;
  for (const p of list) {
    try { const b = await puppeteer.launch({ ...opts, args: [...GPU_ARGS, ...(opts.args || [])], executablePath: p }); good = p; return tempatan(b); }
    catch (e) { err = e; console.error('pelayar gagal, cuba seterusnya:', p); }
  }
  throw err || new Error('Tiada Chrome/Edge dijumpai. Pasang Google Chrome, atau tetapkan ZOMEO_BROWSER=<laluan pelayar>');
}
