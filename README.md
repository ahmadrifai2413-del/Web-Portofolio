# Portofolio Ahmad Rifai

Portofolio pribadi Ahmad Rifai, mahasiswa Informatika di Depok. Dibangun dengan Vite 7, HTML, CSS, dan JavaScript.

## Pratinjau lokal

Jalankan perintah berikut dari direktori proyek dengan Node.js yang mendukung Vite 7.

```sh
npm ci
npm run dev
```

Buka alamat yang dicetak Vite, biasanya http://127.0.0.1:5173/. Untuk menguji hasil produksi, jalankan `npm run build` lalu `npm run preview`.

## Interaksi

- Pada kunjungan pertama, monogram AR mengantar pembaca ke lipatan kain grafit. Garis progres mengikuti dekode gambar pembuka dan awan. Gulir untuk melewati tiga lapisan awan dan masuk ke About. Navigasi mengarah ke bagian halaman melalui URL fragment.
- Gerakkan penunjuk di atas potret Ahmad untuk menyingkap bagian kostum Doctor Doom di bawah kursor. Klik, ketuk, Enter, atau Spasi mengunci atau mengembalikan potret. Escape mengembalikannya ke keadaan awal.
- Folder proyek dan sertifikat menampilkan lembar pratinjau. Aktifkan folder untuk menahan pratinjau dan membuka tautan ke koleksinya.
- Bagian kontak memakai Formspree. Pengujian lokal memakai respons tiruan agar tidak mengirim pesan sungguhan.
- Preferensi pengurangan gerak melewati intro dan transisi awan dan membuat perubahan potret seketika.

## Sumber dan pemeliharaan

- `index.html` memuat profil, riwayat pendidikan dan pengalaman, proyek, sertifikat, dan formulir. CV dan sertifikat asli berada di `public/`. Tanggal penerbitan GE-EPT adalah 10 Juli 2025 dengan masa berlaku hingga 10 Juli 2026.
- `styles.css` mengatur komposisi, topografi, lipatan folder, serta tata letak responsif. `script.js` menangani navigasi aktif, koleksi, pencahayaan dan mask potret, dan status formulir.
- `assets/ahmad.webp` memakai resolusi asli foto Ahmad (941 × 1672 piksel). Mask mengikuti siluet pada koordinat foto asli. `assets/doom-reveal.webp` adalah potongan gambar transparan yang diberikan pemilik melalui WixMP. Kedua lapisan ditampilkan pada kotak potret yang sama dengan garis mata sejajar. Ganti lapisan Doom dengan WebP transparan pada kanvas 750 × 1333 piksel dengan posisi mata dan dagu yang sama.
- `assets/graphite-twill.webp` dan `assets/graphite-twill-mobile.webp` berasal dari satu gambar kain berlipit buatan ImageGen dengan komposisi potret khusus ponsel. Ketiga lapisan transisi memakai ulang satu aset transparan, `assets/cloud-bank.webp`. Potret pribadi Ahmad digunakan di bagian About.
- Pratinjau Fathi Decoration menggunakan tangkapan layar asli. Domain yang sebelumnya tercantum tidak dapat diakses saat verifikasi. Tautan situs langsung dapat dipulihkan setelah alamat barunya terkonfirmasi.
