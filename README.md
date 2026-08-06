# LapakTani 🌱

Aplikasi pasar sayur online: petani posting sayur, konsumen belanja, pesanan diteruskan ke WhatsApp petani.

## Cara coba di komputer sendiri

1. Install [Node.js](https://nodejs.org) (pilih versi LTS) — cukup sekali di awal
2. Buka folder ini lewat terminal, lalu ketik:
   ```
   npm install
   ```
   (ini mengunduh semua "kotak LEGO" yang dibutuhkan — sekali saja, tunggu sampai selesai)
3. Jalankan:
   ```
   npm run dev
   ```
4. Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`) di browser

## Cara taruh di GitHub

1. Buat repository baru di [github.com](https://github.com) (tombol hijau "New")
2. Di terminal, dari dalam folder ini:
   ```
   git init
   git add .
   git commit -m "LapakTani versi awal"
   git branch -M main
   git remote add origin <link-repo-github-kamu>
   git push -u origin main
   ```

## Cara jalankan di Vercel

1. Masuk ke [vercel.com](https://vercel.com), login pakai akun GitHub
2. Klik "Add New Project", pilih repository LapakTani yang tadi di-push
3. Vercel otomatis mengenali ini project Vite — biarkan pengaturan default
4. Klik "Deploy", tunggu sebentar → dapat link aplikasi yang bisa dibuka siapa saja

## Struktur folder

```
lapak-tani/
├── index.html        ← halaman pembuka
├── package.json       ← daftar "kotak LEGO" yang dibutuhkan
├── vite.config.js     ← pengaturan alat build
└── src/
    ├── main.jsx        ← titik masuk aplikasi
    └── App.jsx         ← semua logika & tampilan LapakTani
```

## Catatan penting

Data sayur & pesanan saat ini masih tersimpan sementara di memori browser (hilang kalau di-refresh). Ini belum masalah untuk demo/belajar, tapi sebelum dipakai sungguhan, perlu dipasang database (lihat obrolan sebelumnya soal "gudang data").
