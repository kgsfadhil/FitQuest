# FitQuest 30 Hari

PWA untuk iPhone yang mengubah program turun berat badan 30 hari menjadi misi harian. Spesifikasi lengkap: [SPEC.md](SPEC.md).

**Live:** https://kgsfadhil.github.io/FitQuest/ (buka di Safari → Bagikan → Add to Home Screen)

## Status

- [x] Fase 1: fondasi, onboarding, misi harian, offline, deploy
- [x] Fase 2: Mode Latihan
- [x] Fase 3: gamifikasi dan karakter
- [x] Fase 4: progres, data, Shortcuts

## Pengembangan

```bash
npm install
npm run dev      # server lokal
npm test         # Vitest
npm run build    # build produksi ke dist/
```

Setiap push ke `main` (atau branch kerja) otomatis di-deploy ke GitHub Pages lewat `.github/workflows/deploy.yml`.
