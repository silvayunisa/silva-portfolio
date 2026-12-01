# Silva Yunisa Portfolio (React + Vite)

Migrasi dari site HTML/CSS/JS lama ke React, lalu didesain ulang.

**Status: Fase 4 selesai** — tampilan baru sudah jadi dan semua isi/link/PDF
dari site lama tetap ada. Site lama (HTML biasa) tidak diubah, jadi bisa
dipakai kalau mau kembali.

## Menjalankan di komputer

```bash
cd portfolio-react   # masuk dulu ke foldernya
npm install
npm run dev          # buka alamat yang muncul (biasanya http://localhost:5173)
npm run build        # hasil build ada di folder dist/
npm run preview      # coba hasil build secara lokal
```

Butuh Node.js 20.19+ atau 22.12+. Kalau `npm install` menampilkan saran
`npm audit fix --force`, abaikan saja.

## Struktur

```
index.html               cangkang halaman + script mode gelap (harus tetap di sini)
public/                  file yang ditayangkan apa adanya (foto, gambar, PDF, favicon)
src/data/                SEMUA isi konten: profil, project, skills, menu
src/components/layout/   Navbar (tombol tema menggantikan ikon bintang di depan logo), ThemeToggle, SkipLink, Intro (layar pembuka)
src/components/sections/ About, Projects, Skills, Contact
src/components/projects/ ProjectCard (satu baris project), ProjectModal (popup View Details)
src/components/ui/       Reveal, SplitTitle (judul muncul huruf per huruf), CursorFollower,
                         Sticker, ScrollProgress, BackToTop, ikon
src/hooks/               useTheme, useScroll, useActiveSection,
                         useTilt (foto miring), useMagnetic (tombol "tertarik" kursor)
src/styles/              CSS per bagian; urutan impornya diatur di index.css
extras/                  TIDAK ikut tayang: CV, preview_center.jpg, foto lama
```

Mengubah teks/link? Edit file di `src/data/` saja. Popup "View Details" ikut
berubah otomatis karena isinya dibaca dari data yang sama dengan barisnya.

## Tampilan (fase 5 — editorial bento / scrapbook)

- **Warna** — palet Mother Earth `#513229`, Something Blue `#D8EBF9`,
  The Bay `#FCE6B7`, Warm Cream `#F4F1E2` (tanpa putih/hitam murni). Light:
  latar cream, teks & bingkai cokelat, tile bergantian biru/bay. Dark: latar
  `#2D1B16`, tile `#3E261F` berbingkai biru/bay, teks cream, judul bay;
  stiker, badge, dan tombol tetap biru/bay dengan teks cokelat. Semua token
  ada di `src/styles/tokens.css`.
- **Font** — Inter untuk semua teks; nama besar di hero memakai Cabin Sketch
  Bold (`@fontsource/cabin-sketch`), font display bergaya sketsa kasar. Ganti lewat `--font-name` di tokens.css.
- **Layar pembuka** (`Intro.jsx`) — ketuk 3 stiker (1-2-3) untuk membuka
  tirai, atau tombol Skip / Esc. Muncul sekali per tab (sessionStorage);
  hapus `intro-seen` di sessionStorage untuk melihatnya lagi.
- **Stiker** (`Sticker.jsx`) — kotak kecil berbingkai dengan ikon; bergoyang
  pelan, wiggle saat hover, berputar saat diklik.
- **Ukuran** — setiap section minimal setinggi satu layar di bawah navbar
  (`--nav-h`), jadi About tampil utuh tanpa terpotong di desktop.
- **About** — satu kotak biru lembut berisi teks (nama, bio, tombol View My
  Work, lalu ikon email/LinkedIn/GitHub di bawahnya) di kiri dan foto di
  kanan, tanpa kotak lain di dalamnya. Foto (`public/silva-profile.webp`,
  cutout berlatar transparan, rasio 4:5) berbentuk kotak bersudut lembut di
  atas dua kartu bay/biru yang bertumpuk; klik foto =
  flip 3D yang menampilkan catatan singkat di baliknya.
- **Projects** — grid bento, kartu terangkat dengan bayangan datar saat hover;
  project `layout: 'full'` memenuhi satu baris.
- **Interaksi per section** — kartu project: sudut kertas terlipat (page
  curl) dan coretan tangan di bawah judul saat hover, dan juga otomatis
  pada kartu yang sedang melintas di tengah layar saat di-scroll (di desktop
  dan HP; kalau kartunya sejajar, efeknya berpindah kiri → kanan); garis
  jahitan di antara
  section yang terjahit dari kiri ke kanan saat di-scroll, dengan jarum dan
  benang di ujungnya (`StitchLine.jsx`); navigator slide
  "02 / 04" dengan tombol ↑/↓ di kiri bawah (`SlideNav.jsx`, desktop lebar);
  konfeti mini saat stiker diklik; huruf judul section melompat saat di-hover;
  deskripsi project muncul kata per kata, chip/tag/baris kontak muncul
  berurutan (`RevealText.jsx`, `.stagger-item`).
- **Ganti tema = balik lembar buku** — tombol dark/light memakai View
  Transitions API: ke dark, lembar terang ditarik ke kiri seperti membalik
  halaman; ke light, lembar terang ditarik kembali menutupi halaman gelap
  (`useTheme.js`, `effects.css`). Browser tanpa dukungan atau pengguna
  *reduced motion* mendapat transisi warna biasa.
- **Pixel cursor** (`CursorFollower.jsx`, gaya versi lama) — panah pixel,
  jadi tangan pixel di atas elemen yang bisa diklik, mengecil saat ditekan.
  Warna: cokelat bergaris cream (terang), bay bergaris cokelat (gelap).
  Hanya desktop; tidak dirender di layar sentuh / pointer kasar / < 900px.
