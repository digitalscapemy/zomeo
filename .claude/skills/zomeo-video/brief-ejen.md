# Brief ejen: satu ejen = satu video

Sesi utama isi: nama channel (dari `jenama.json`) dan suara (dari `suara.json`; ejen jangan tanya), topik, konsep (sudah dipilih user; ejen jangan tanya), folder, kategori, flow id, kebenaran render (ya/tidak), apa yang sudah siap (skrip / VO), dan panduan visual ringkas setiap klip.

## Baca dulu
- `SKILL.md` (semua peraturan + langkah), `konsep/<slug>/KONSEP.md`, `gaya-bahasa.md`.
- `CLAUDE.local.md`: bahagian "Peraturan kerja" sahaja. Fail besar: guna grep/sed.

## Langkah
Ikut `SKILL.md` bahagian 2–9 mengikut turutan: skrip → storyboard → VO + Scribe → timing → scene → semak → thumbnail → render → social.md (Facebook, Instagram, TikTok, YouTube; `node tools/semak_social.mjs videos/<folder>` mesti LENGKAP).
- Jika skrip sudah siap dalam `vo.md`, jangan tukar; lapor jika ada fakta salah.
- Render hanya jika sesi utama kata user sudah beri kebenaran.
- Jika alat ElevenLabs tidak boleh dicapai: cuba sekali lagi, kemudian berhenti dan lapor teks tepat setiap klip. Sesi utama akan jana VO dan menyambung ejen.

## Berkongsi PC
- Subfolder scratchpad sendiri (cth `h28/`); jangan tulis terus dalam scratchpad yang dikongsi.
- Satu panggilan `still.mjs` pada satu masa.
- Render melalui `tools/render_lock.sh` di latar belakang; tunggu notis siap, jangan tinjau berulang kali.
- Hentikan hanya proses yang ejen sendiri mulakan.
- Jangan edit `CLAUDE.local.md`, `gaya-bahasa.md`, `idea/topik.md`, `tools/` atau folder video lain. Tiada git commit.

## Laporan akhir
START setiap klip + durasi; flow dan id VO; fail render (saiz, durasi, masa render, VO max); apa yang disemak dengan mata; kelemahan yang masih ada; satu perenggan rekod siap tampal untuk `CLAUDE.local.md`; baris baharu untuk `gaya-bahasa.md` jika ada.
