# SELA Desktop 0.5.0 Beta untuk Windows 11 x64

[Unduh versi terbaru (0.5.0)](https://github.com/YTRafli457/sela-desktop/releases/download/v0.5.0-beta/SELA-0.5.0-Beta-Setup.exe)

SELA menampilkan lirik tersinkron, sampul dari sesi media Windows, dan animasi layar penuh. Aplikasi ini dibangun dengan Rust dan Tauri 2. Pengujian otomatis belum mencakup instalasi di PC fisik. Tidak perlu PowerShell, server lokal, atau login Spotify untuk membaca sesi media. Windows perlu WebView2 dan pemutar yang membagikan informasi media.

## Pengembangan 0.5.1 Beta

Tautan di atas membuka rilis publik 0.5.0. Cabang pengembangan ini masih memakai nomor paket 0.5.0. Jangan gunakan hasil build cabang ini untuk menggantikan rilis publik.

Saat SELA dibuka, aplikasi mencoba membaca sesi media aktif di Windows. Jika belum ada lagu, layar menampilkan petunjuk untuk mulai memutar musik. Buka **Musik** untuk berhenti mengikuti Windows atau mengatur perilaku saat startup. SELA mengikuti sesi yang dipilih Windows. Pemilihan di antara beberapa pemutar belum tersedia.

Pencarian otomatis di LRCLIB awalnya nonaktif, termasuk untuk file lokal. Aktifkan melalui **Musik → Cari lirik otomatis di LRCLIB**. Pilihan ini dan pilihan startup disimpan di perangkat. Pencarian manual di **Sinkron lirik** tetap dapat digunakan. Impor berkas .lrc untuk memakai lirik tanpa pencarian online.

## Membuat installer lewat GitHub Actions

1. Fork repositori ini lalu aktifkan GitHub Actions pada fork milikmu.
2. Buka Actions → SELA Windows → Run workflow pada branch utama. Proses berjalan saat push atau jika dipicu manual, dan memakai menit build sesuai paket GitHub.
3. Jika build berhasil, unduh artefak SELA-Windows-x64. Ekstrak untuk menemukan installer NSIS (.exe) dan MSI (.msi). Installer belum ditandatangani. Jangan menonaktifkan proteksi Windows.

## Build lokal

Pasang Rust stable MSVC, Visual Studio Build Tools dengan Desktop development with C++, Windows SDK, Node.js 22 dan WebView2. Jalankan dari akar proyek.

```powershell
node tests/sync.cjs
npx --yes @tauri-apps/cli@2 build --bundles nsis
```

Hasil ada di src-tauri/target/release/bundle/nsis. Referensi [prasyarat Tauri](https://v2.tauri.app/start/prerequisites/) dan [build Windows](https://v2.tauri.app/distribute/windows-installer/).

## Uji setelah instalasi

- Putar lagu di Spotify atau pemutar lain. Periksa deteksi otomatis dan pilihan LRCLIB di menu Musik. Uji pindah lagu dengan album berbeda dan album sama, jeda, lanjut, geser posisi dan tutup pemutar.
- Pemutar asal tetap mengontrol audio. Sela hanya membaca sesi Windows yang sedang aktif. Jika Windows tidak mengirim thumbnail, Sela menampilkan ilustrasi. Pilih sampul sendiri lewat menu tiga titik. Iklan dan beberapa pemutar mungkin tidak menyediakan waktu atau metadata yang akurat.
- Buka Sinkron untuk memilih LRC atau memperbaiki pencarian. LRC dengan waktu kata memakai penandanya. Tanpa penanda, waktu kata dan huruf hanya perkiraan. Untuk rekaman instrumental, lirik bisa tidak tersedia.
- Coba Mini dan Selalu di atas. Aktifkan lagi tombol Mini untuk kembali. Lepas Windows mengembalikan demo. Mode File lokal dan Cari musik tetap tersedia.
- Ketika pencarian otomatis diaktifkan, LRCLIB menerima judul, artis, album bila ada dan durasi. Pencarian manual mengirim informasi yang sama untuk lagu yang dipilih. Pencarian katalog menghubungi Wikimedia Commons. Audio pribadi dan gambar sesi tidak diunggah ke Vercel. Favorit disimpan di perangkat.
- Tes JavaScript menggunakan data sintetis. Tes ini tidak menjalankan Windows, WebView2, atau Spotify. Catat judul, nama pemutar, dan selisih waktu jika muncul masalah. Jangan bagikan token atau data login.

## Studio visual

Tekan F11 untuk masuk dan Esc untuk keluar. Gerakkan mouse untuk membuka kontrol sementara. Gunakan H untuk menyembunyikan atau menampilkan kontrol, S untuk pengaturan, M untuk berganti mode, R untuk mengacak, dan Spasi untuk menjeda atau melanjutkan audio lokal. Tutup dialog dan pindahkan fokus dari kolom isian sebelum memakai pintasan.

Pilih efek, atur bobot pengacakan, lalu pilih latar RGB atau berkas lokal. Ekspor preset JSON untuk mencadangkan pengaturan. Simpan aset lokal secara terpisah. Jika gerakan terasa berlebihan, turunkan intensitas dan gunakan latar diam. Pemilih monitor memindahkan seluruh jendela. Belum ada jendela pengaturan kedua.

Analisis Web Audio memakai audio lokal. Tempo adalah perkiraan. Sesi Windows mengikuti waktu yang dilaporkan pemutar tanpa merekam suara sistem. Jika posisi meleset, periksa versi lagu, koreksi waktu lewat Sinkron, atau impor LRC yang cocok. Deteksi chorus dan drop belum terverifikasi.

## Verifikasi

Jalankan node tests/sync.cjs dan node tests/visual.cjs. Untuk uji antarmuka pasang Playwright dan Edge lalu jalankan node tests/browser.cjs. Uji tersebut mencakup pergantian mode, kontrol dan keluar dari layar penuh dalam browser. Periksa sendiri WebView2, dua monitor dengan DPI berbeda, stabilitas selama satu album dan sinkronisasi pemutar nyata sebelum rilis publik.

## Kontribusi

Fork proyek ini dan buat branch untuk perubahanmu. Sertakan langkah reproduksi untuk laporan bug dan hasil tes untuk pull request. Hapus informasi pribadi dari tangkapan layar. Gunakan data sintetis saat menambahkan pengujian. Jangan sertakan rekaman, sampul, atau lirik yang tidak boleh didistribusikan.

## Lisensi

Copyright (C) 2026 YTRafli457. SELA Desktop didistribusikan berdasarkan [GNU General Public License versi 3](LICENSE) (GPL-3.0-only), tanpa jaminan. Dependensi dan konten dari layanan eksternal tetap mengikuti lisensi masing-masing.

## Satu layar

Pilih Musik untuk membuka berkas atau mengikuti sesi Windows. Tema membuka pilihan Aura, Sampul, Video, Gelap, Terang dan Hujan. Efek Variasi berganti per baris. Pilih Stabilo, Per kata, Gema, Halaman atau Tenang untuk mengunci satu efek. Tema Sampul menghitung rata-rata RGB dari area sampul persegi. Warna diturunkan atau dinaikkan kecerahannya agar lirik tetap terbaca. Tanpa sampul, SELA memakai ungu lembut.

Tekan F11 untuk menampilkan lirik saja. Esc kembali. Gerakkan mouse untuk melihat kontrol sementara. Dalam mode satu layar, S membuka Tema, M mengganti efek dan R mengaktifkan Variasi. Buka Tema → Mode lainnya untuk mengakses Klasik, Motion, atau Immersive. Untuk Studio visual, pilih Tema → Studio visual. Menu tiga titik berisi Sinkron lirik, Unduh poster, Mini dan Selalu di atas. Pengaturan tema tersimpan lokal.

## Waktu lirik

Buka Lirik di bagian atas pemutar atau tab Lirik di Studio visual. Geser ke kiri jika lirik terlalu cepat dan ke kanan jika terlambat. Rentangnya −2 sampai +2 detik dengan langkah 0,1 detik. Klik Reset untuk kembali ke 0. Waktu ini digunakan bersama oleh semua mode dan disimpan di perangkat. Posisi musik asli tidak berubah.

## Studio visual 0.5

Buka Tema → Studio visual. Pilih Orbit, Bloom, Laguna atau Mono untuk mengubah latar dan aksen. Font Space Grotesk dan DM Sans tersedia secara lokal dan disertai lisensi di ui/fonts. Pilih Gerak untuk mengubah transisi, atau Lainnya untuk preset, kenyamanan dan performa. Efek satu layar tersedia dari menu Tema. Pilih Aura untuk nuansa violet baru atau Sampul untuk mengikuti warna lagu.
