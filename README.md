<p>
  <img src="./public/logo.svg" alt="Waivrio" height="52" />
</p>

# Waivrio — Global Master's & Free Waiver Consultant

**Live App:** [https://elgptr.github.io/waivrio/](https://elgptr.github.io/waivrio/)

**Waivrio** is an open-source, bilingual (**English & Bahasa Indonesia**) Master's degree & tuition-waiver discovery platform. It combines live official university & government program catalogs with a **100% offline, instant browser PDF CV analyzer** so applicants worldwide can match their skills, IELTS/TOEFL score, and GPA to tuition-free and full-waiver Master's programs.

> **Waivrio** adalah aplikasi konsultan pendidikan S2 (*open-source*, dwi-bahasa **Indonesia & Inggris**) untuk menyaring program Master dunia berdasarkan keahlian, CV PDF secara offline, negara tujuan, syarat bahasa Inggris (IELTS/TOEFL), durasi, dan skema *Free Tuition / Full Waiver*.

---

## Key Features

- **Multi-Source Global Catalog (`1,790+` Master's Programs across `40+` Countries)**
  - **DAAD Official API (Germany):** ~1,600 English-taught Master's degrees (mostly €0 tuition-free public universities).
  - **Studyinfo.fi / Opintopolku Official API (Finland):** Finnish Master's programs with 50%–100% tuition waiver pathways.
  - **Erasmus Mundus & Global Flagship Curated Catalog:** Erasmus Mundus Joint Masters (EMJM), MEXT (Japan), KAIST/GKS (South Korea), Stipendium Hungaricum, Swedish Institute, Chevening/Gates/Oxford/Cambridge (UK), ETH/EPFL (Switzerland), DSU (Italy), KAUST/MBZUAI (Middle East), Australia Awards, Manaaki NZ, Fulbright/GRA/GTA (US & Canada).
- **World Universities Directory (`10,250+` Institutions)**
  - Powered by [`Hipo/university-domains-list`](https://github.com/Hipo/university-domains-list) with instant country filtering and 1-click Master's & waiver search on each institution's official domain.
- **100% Offline PDF CV Matcher (Zero Server Upload)**
  - Runs locally in the browser using `pdfjs-dist` + weighted skill-domain & keyword NLP extraction.
  - Automatically detects **Skill Domains**, **Specific Keywords**, **IELTS / TOEFL iBT scores**, **GPA / IPK**, **Degree level**, and **Years of Experience** in milliseconds.
- **Bilingual UI (`ID` / `EN`) + Light & Dark Mode**
  - Clean Swiss-style Light Mode default (with Dark Mode toggle), responsive scrollable table, multi-column sorting, Shortlist bookmarking (`localStorage`), and Excel-ready UTF-8 CSV export.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Refresh global datasets from DAAD, Studyinfo.fi & Hipo
npm run sync:data

# 3. Start local dev server
npm run dev

# 4. Type-check and build production bundle
npm run build
```

---

## Data Sources & Attributions

Waivrio aggregates public educational metadata and open-source directories:
- **DAAD International Programmes API** — German Academic Exchange Service (`www2.daad.de`)
- **Opintopolku / Studyinfo.fi API** — Finnish National Agency for Education (`opintopolku.fi`)
- **Hipo University Domains List** — [`Hipo/university-domains-list`](https://github.com/Hipo/university-domains-list) (MIT License)
- **Curated Erasmus Mundus & Global Waiver Catalog** — Community-maintained inside [`scripts/curated-global.mjs`](./scripts/curated-global.mjs)

---

## Automated GitHub Workflows

- [`.github/workflows/sync-data.yml`](./.github/workflows/sync-data.yml): Monthly scheduled job (`cron`) to refresh `public/data/programs.json` and `public/data/universities.json`.
- [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml): Automatic build and deployment to **GitHub Pages** on every push to `main`.

---

## Contributing

Want to add more tuition-free or scholarship-supported Master's programs? See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
