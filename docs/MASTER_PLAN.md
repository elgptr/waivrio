# Waivrio — Master Product & Architecture Plan

> **Visi:** Platform konsultan pendidikan S2 (*Master's Explorer*, *Free Tuition / Full Waiver*, & *Gratis Daftar LoA*) dengan sistem **"Kumpul Sekali → AI Tailor per Course → Multi-Apply LoA"** berbasis prinsip **Gradual Engagement** (pencarian & matching gratis tanpa login; penyimpanan favorit, Brankas Dokumen, & pelacak LoA terautentikasi dengan Google Account).

---

## Arsitektur Akses: Guest vs Logged-In (Gradual Engagement)

| Kemampuan | Guest (Tanpa Login) | Logged-In (Google Account) |
| :--- | :---: | :---: |
| Eksplor 1.801+ Program & Semua Filter (*Gratis Daftar LoA*, Biaya, IELTS, Negara) | ✅ | ✅ |
| Offline PDF CV Matcher + Input Minat & Skor P-E Fit (*Explainable*) | ✅ | ✅ |
| Lihat Rincian Biaya Daftar LoA & Daftar Persyaratan per Course | ✅ | ✅ |
| Direktori 10.254 Kampus Dunia & Ekspor CSV | ✅ | ✅ |
| Simpan Favorit (*Bookmark*) & Apply Hub / LoA Tracker | 🔒 Trigger Login* | ✅ Cloud Firestore |
| Brankas Dokumen (*Vault*: Paspor, Ijazah, Transkrip, IELTS, Referee) | 🔒 Trigger Login | ✅ Private Storage + Firestore |
| Auto-Checklist Lintas Course, Gap Detector & Smart Prompt Studio | 🔒 Preview | ✅ Cloud Drafts + Export PDF |
| Download ZIP Application Pack per Kampus & Service Masa Depan | 🔒 | ✅ |

*\*Intent Preservation: saat Guest klik Bookmark, course tersebut langsung otomatis tersimpan begitu proses Login Google selesai.*

---

## Roadmap Bertahap (Fase 0 – Fase 4)

### Fase 0 — Scientific P-E Fit Matching Engine + Parameter Minat *(Sedang Dikerjakan)*
- Mengganti skor heuristik lama dengan **Person–Environment Fit (P-E Fit)** + **Cosine Similarity** + **MCDA Weighted Aggregation**:
  1. **Demands–Abilities Fit (`abilityScore`):** Kemiripan kosinus vektor domain & kata kunci CV terhadap program tujuan.
  2. **Needs–Supplies Fit (`interestScore`):** Input eksplisit **Minat Bidang Studi** + **Kata Kunci Minat Bebas** + 3 mode **Orientasi Jalur** (*Seimbang 45/35/20*, *Linier CV 65/15/20*, *Pindah Jalur / Pivot 20/60/20*).
  3. **Eligibility Fit (`eligibilityScore`):** Evaluasi pemenuhan syarat IELTS/TOEFL & IPK.
- Memisahkan biaya kuliah (*Free Waiver*) dan biaya pendaftaran (*Gratis Daftar LoA*) dari persentase Match agar skor murni mencerminkan kecocokan akademik & minat.
- Menampilkan rincian (*Explainable Breakdown*) di kartu dan modal detail.

### Fase 1 — Pondasi Firebase Auth, Hosting & Persyaratan Terstruktur
- Setup **Firebase** (Google Sign-In Auth, Cloud Firestore, Firebase Storage, Firebase Hosting).
- Terapkan **Strict Security Rules** (`request.auth != null && request.auth.uid == uid`), validasi ukuran/mime file (`PDF/JPG/PNG`, maks. 5 MB/file, 35 MB/user), serta kontrol **Hapus Akun & Data Permanen** (kepatuhan privasi/UU PDP).
- Tambah `requiredDocuments` terstruktur (*Passport, CV, Diploma, Transcript, English Cert, SOP/Motivation Letter, LoR, Portfolio, GRE/GMAT, Research Proposal, VPD*) di `src/types.ts`, `scripts/curated-global.mjs`, dan `scripts/sync-data.mjs`.

### Fase 2 — Cloud Vault + Apply Hub + Auto-Checklist & Gap Detector
- **Halaman Vault Dokumen:** Form profil terstruktur (auto-populate dari CV PDF yang sudah di-parse) + kontak 2–3 Referee + upload/preview/hapus dokumen statis ke private Firebase Storage.
- **Upgrade Tab Tersimpan → Apply Hub:** Auto-map dokumen dari Vault ke checklist setiap course favorit (`Auto-Attached ✓`), **Gap Detector** (IELTS kurang, butuh LoR tambahan, butuh VPD/Portofolio), dan pelacakan status LoA (`Shortlist → Tailoring → Siap Daftar → Submitted → Interview → LoA Conditional → LoA Unconditional`).

### Fase 3 — Smart Prompt Studio (Gratis 100%) + ZIP Application Pack
- **Smart Prompt Studio (Anti-Hallucination):** 4 generator prompt terstruktur yang menggabungkan profil Vault + target course:
  1. SOP / Motivation Letter (patuh batas kata & anti-halusinasi)
  2. Tailored CV Summary & Achievement Bullets
  3. Batch LoR Request Email & Brag Sheet untuk Dosen/Atasan
  4. Cold Email Calon Supervisor & Research Outline
- Alur cepat: *1-Click Copy Prompt* → Jalankan di ChatGPT/Gemini/Claude gratis user → *Paste-back* ke Editor Waivrio → Simpan di Firestore & Export PDF.
- **ZIP Application Pack (`jszip`)**: Unduh 1 arsip `.zip` siap unggah per kampus (dokumen statis dari Vault + PDF hasil tailoring + `QuickCopy_Fields.txt`), **Quick-Copy Drawer**, dan ekspor deadline kalender `.ics`.
- *(Catatan: Arsitektur prompt dibuat modular agar mudah ditambah integrasi LLM API langsung / BYOK pada v2.)*

### Fase 4 — Chrome Extension (*Waivrio Autofill Companion*)
- Ekstensi Chrome **Manifest V3** terpisah di folder `extension/` yang membaca profil terstruktur dari Waivrio untuk mengisi otomatis form standar (*Personal Info, Education, English Scores, SOP*) di portal *DreamApply, UK Direct, RWTHonline, Slate, Søknadsweb* secara aman (user tetap login, review, melewati CAPTCHA, dan klik *Submit* sendiri).
