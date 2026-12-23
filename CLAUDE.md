# Zomeo: skill video pendek 9:16

Repo ini mengandungi skill Claude Code `zomeo-video` dan alatnya. **Tiada video, tajuk atau skrip siap dalam repo.** Topik dan nama channel datang daripada pengguna.

```
.claude/skills/zomeo-video/   kaedah, peraturan, konsep (enjin + templat kosong)
tools/                        preview, frame, thumbnail, render, timing, semakan
assets/                       kod model dan bahan 3D yang dikongsi
style-test/<konsep>/          contoh teknikal setiap konsep (kod dan rupa sahaja; jangan guna topiknya)
videos/<kategori>/NN-<slug>/  hasil pengguna; dalam PC sahaja (gitignore)
```

- Video baharu, skrip, scene, render atau thumbnail: guna skill `zomeo-video`.
- Nama channel setiap konsep: `jenama.json`; suara: `suara.json` (gitignore; skill bertanya dan mengisinya). Rekod video dan peraturan sendiri: `CLAUDE.local.md` (gitignore, cipta jika tiada). Bukan di sini, dan tiada nama jenama dalam skill.
- Bahasa: Bahasa Melayu Malaysia atau English. Bahasa Indonesia tidak digunakan.
- Repo mesti berjalan di Windows dan Mac: tiada laluan tetap dalam kod. Semak: `npm run semak` dan `npm run semak:skill`.
- Jangan commit video, idea, suara, bahan rujukan orang lain atau kunci API.
