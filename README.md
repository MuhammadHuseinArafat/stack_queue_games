# Stack & Queue Arena

Stack & Queue Arena adalah website edukasi berbasis mini-game untuk membantu siswa SMA Kelas X Informatika memahami konsep Stack (LIFO) dan Queue (FIFO).

## Menjalankan lokal

Buka `index.html` langsung di browser. Project ini tidak membutuhkan server, dependency, atau build tool.

## Deploy ke GitHub Pages

1. Push repository ke GitHub pada branch `main`.
2. Buka **Settings → Pages**.
3. Pilih branch `main` dan folder `root`.
4. Simpan pengaturan, lalu buka URL GitHub Pages yang diberikan.

## Struktur folder

```text
/
├── index.html
├── README.md
├── css/
│   └── shared.css
├── js/
│   └── shared.js
└── assets/
```

Empat game direncanakan berada di root repository: `game1-stack-piring.html`, `game2-queue-loket.html`, `game3-balap-struktur.html`, dan `game4-prediksi-output.html`. Semua halaman game menggunakan `css/shared.css` dan `js/shared.js` dengan path relatif.
