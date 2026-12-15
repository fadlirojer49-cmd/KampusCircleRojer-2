# Kampus Circle Rojer

Forum kampus sederhana: pengguna bisa memposting aktivitas, dan pengguna lain bisa membalas (berkomentar) di postingan.

## Menjalankan

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya http://localhost:5173).

## Struktur

```
KampusCircleRojer/
├── index.html
├── package.json
└── src/
    ├── main.js     # tampilan & logika
    ├── store.js    # data, penyimpanan localStorage, helper
    └── style.css   # gaya
```

## Fitur

- Posting aktivitas dengan kategori (Akademik, Organisasi, Kegiatan, Lainnya), maksimal 300 karakter
- Filter linimasa per kategori
- Suka pada postingan
- Balasan pada postingan: klik "balasan", ketik, lalu tekan Enter atau tombol Kirim
- Nama profil bisa diubah; nama dipakai untuk postingan dan balasan
- Data tersimpan di localStorage browser
