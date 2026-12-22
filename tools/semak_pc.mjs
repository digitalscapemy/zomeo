// Semak sama ada komputer ini (Windows / Mac / Linux) ada semua yang diperlukan:  npm run semak
import { spawnSync } from 'node:child_process';
import { CANDS, launchBrowser } from './browser.mjs';
let gagal = 0;
const lapor = (ok, nama, info, cara) => { console.log(`${ok ? 'OK   ' : 'TIADA'} ${nama}${info ? ': ' + info : ''}${ok ? '' : '  → ' + cara}`); if (!ok) gagal++; };
const cuba = (cmd, a) => { const r = spawnSync(cmd, a, { encoding: 'utf8' }); return r.status === 0 ? (r.stdout + r.stderr).split('\n')[0].trim() : null; };
const mac = process.platform === 'darwin';
lapor(+process.versions.node.split('.')[0] >= 20, 'Node', process.version, 'pasang Node 20 atau lebih baharu');
for (const f of ['ffmpeg', 'ffprobe']) { const v = cuba(f, ['-version']); lapor(!!v, f, v, mac ? 'brew install ffmpeg' : 'winget install Gyan.FFmpeg'); }
const bash = cuba('bash', ['--version']); lapor(!!bash, 'bash', bash, 'pasang Git for Windows dan guna Git Bash');
const py = ['python', 'python3'].find(p => cuba(p, ['--version'])); lapor(!!py, 'Python', py && `${py} (${cuba(py, ['--version'])})`, 'pasang Python 3.10+');
if (py) lapor(cuba(py, ['-c', 'import PIL, numpy; print(PIL.__version__, numpy.__version__)']) !== null, 'Pillow + numpy', '', `${py} -m pip install -r requirements.txt`);
lapor(CANDS.length > 0, 'Chrome / Edge', CANDS[0], 'pasang Google Chrome');
if (CANDS.length) {
  try {
    const b = await launchBrowser({ headless: true }); const p = await b.newPage();
    const g = await p.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); if (!c) return null; const e = c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'ada'; });
    await b.close(); lapor(!!g, 'WebGL2 headless', g, 'cuba ZOMEO_ANGLE=swiftshader');
  } catch (e) { lapor(false, 'WebGL2 headless', '', e.message); }
}
console.log(gagal ? `\n${gagal} perkara perlu dibetulkan.` : '\nKomputer ini sedia.'); process.exit(gagal ? 1 : 0);
