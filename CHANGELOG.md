# SELA Lyrics 0.5.3 Beta 1 · Pengembangan

- Kursor dan kontrol bisa muncul lagi saat Spotify terdeteksi dalam Pure Immersive. Pesan status lirik tetap terlihat jika tidak ada visualizer yang aktif.
- Panel visual di sisi kanan menampilkan perubahan langsung di area lirik. Pada jendela sempit, panel berada di bawah.
- Perbaikan area klik saat masuk layar penuh. Pilihan jendela, maksimal, layar penuh atau ingat kondisi terakhir.
- Smart Mix berbasis centang, bobot, item tersembunyi, pengaturan waktu, interval dan pergantian manual.
- Analisis spektrum bersama untuk gradasi dan filter. Kontrol gerak teks dan latar terpisah. Preset mix lokal dan per lagu.
- 13 template bawaan termasuk Gentle. Pengaturan geometri spektrum, pemetaan zoom dan tambahan layer lirik serta logo.
- Preset dan editor di cabang ini bersifat beta. Pengujian perangkat Windows 10 22H2, Windows 11, output audio sebenarnya serta banyak monitor fisik masih diperlukan.
- Pembaca VIZ mempertahankan batas format sebelumnya. Beberapa filter merupakan pendekatan grafis. Dukungan untuk semua target, semua layer dan semua transisi belum lengkap.

# SELA 0.5.2 Beta V1 · Pratinjau pengembangan

- Tambah Template, konversi VIZ v10, editor langsung, koleksi lokal dan ekspor [SELA v1](docs/templates.md).
- Pilihan untuk menganalisis audio keluaran Windows melalui WASAPI. Spektrum, gelombang, bass dan partikel mengikuti sinyal yang tersedia. Simulasi pratinjau ditandai.
- Tiga gaya baru di bagian Brat dan Efek lirik. Total 44 latar dan 15 efek yang dapat dipilih terpisah.
- Layar utama membuka layar penuh secara bawaan. Tekan Esc untuk keluar. Opsi saat membuka aplikasi tersedia di Umum.
- Nama artis Spotify memicu Jeda iklan. Pemutaran tetap berada di aplikasi asal.

# SELA 0.5.1 Beta R3 · 26 Desember 2026

- Dua mata dan lambaian tangan menyambut saat aplikasi dibuka. Spektrum SELA berganti menjadi ikon jeda saat pemutaran dijeda.
- Pilih beberapa dari 41 latar dan 12 efek lirik secara terpisah. Latar dan efek berganti sesuai urutan pilihan. Ukuran huruf bisa diatur dari 50% sampai 200%.
- Pengaturan baru dengan navigasi samping, bahasa Indonesia dan Inggris, halaman Tentang SELA dan dukungan melalui Trakteer.
- Centang monitor untuk menampilkan atau membagi lirik melalui Windows Extend. Uji otomatis memakai tiga jendela simulasi. Monitor fisik masih perlu diuji.
- SELA mengikuti sesi media Windows dan mencari lirik melalui LRCLIB secara otomatis. File .lrc yang dipilih mendapat prioritas. Lihat [privasi dan verifikasi](SIGNING.md).
- [Build Windows x64](https://github.com/YTRafli457/sela-desktop/actions/runs/51867652557) memakai nama SELA Preview dan terpasang terpisah dari 0.5.0. Installer belum ditandatangani secara digital.

# SELA 0.5.0 Beta
- Studio visual baru dengan empat palet, font lokal dan pratinjau yang menyesuaikan ukuran panel.
- Satu garis waktu lirik dengan 0 di tengah dan rentang ±2 detik. Koreksi disimpan untuk semua mode dan saat lagu berganti.

# SELA 0.4.0
- Tampilan satu layar dengan pemutar ringkas, lima tema dan lima efek plus Variasi.
- Warna rata-rata sampul dan sorotan kontras. Hujan mengikuti waktu lagu.
- Mode lama tersedia di Tema → Mode lainnya.

# SELA 0.3.0
- Engine Canvas dengan komposisi efek, pemilihan berbobot dan latar RGB.
- F11, kontrol sementara, layar kedua, preset JSON, LRC dengan penanda kata.
- Web Audio untuk berkas lokal. Sesi Windows menggunakan metadata dan timeline.
- Pengujian model dan tampilan Edge pada GitHub Actions, bundel NSIS dan MSI.
