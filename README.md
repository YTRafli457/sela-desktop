# SELA Preview 0.5.1 Beta R3 · Windows x64

[Unduh installer Windows x64](https://github.com/YTRafli457/sela-desktop/releases/download/v0.5.1-beta/SELA-Preview-0.5.1-r3-x64-Setup.exe) · [Catatan rilis dan SHA-256](https://github.com/YTRafli457/sela-desktop/releases/tag/v0.5.1-beta) · [Situs SELA](https://raflistudio.vercel.app/sela)

SELA menampilkan lirik tersinkron, sampul dari sesi media Windows, dan animasi layar penuh. Aplikasi ini dibangun dengan Rust dan Tauri 2. Pengujian otomatis belum mencakup instalasi di PC fisik. Tidak perlu PowerShell, server lokal, atau login Spotify untuk membaca sesi media. Windows perlu WebView2 dan pemutar yang membagikan informasi media.

[Code signing policy](SIGNING.md) · Pemeriksaan SHA-256, status tanda tangan installer dan privasi.

## Memulai dengan 0.5.1 Beta R3

Unduh EXE, periksa [SHA-256](SIGNING.md), lalu ikuti petunjuk pemasangan. Installer beta belum ditandatangani secara digital. Buka **SELA Preview** dari Start. Aplikasi ini terpasang terpisah dari [SELA 0.5.0](https://github.com/YTRafli457/sela-desktop/releases/tag/v0.5.0-beta). Pengaturan 0.5.0 tidak otomatis disalin ke Preview. Simpan ekspor preset bila diperlukan.

Saat SELA dibuka, aplikasi mencoba membaca sesi media aktif di Windows. Jika belum ada lagu, layar menampilkan petunjuk untuk mulai memutar musik. Buka **Musik** untuk berhenti mengikuti Windows atau mengatur perilaku saat startup. Gunakan Music → Player untuk memilih sesi lain jika ada. English menjadi bahasa awal. Menu tiga titik → Settings → General → Language menyediakan Bahasa Indonesia.

SELA mencari lirik di LRCLIB secara otomatis untuk sesi Windows dan audio lokal dengan judul dan artis. Tidak perlu mengaktifkan pilihan di menu Musik. Pencarian dimulai setelah jeda singkat. Gunakan **Sinkron lirik → Buka file .lrc** untuk langsung memakai lirik sendiri. Memilih file membatalkan pencarian aktif. Metadata yang sudah dikirim tidak dapat ditarik kembali.

Untuk audio lokal, pilih satu audio dan satu .lrc bersamaan di **Musik → Buka file lokal** agar SELA mengutamakan lirik lokal sejak awal. SELA mengingat lirik yang dibuka untuk lagu yang sama selama aplikasi berjalan. Isi file tidak diunggah. Pencarian ulang secara manual mengganti pilihan lokal untuk lagu tersebut.

## Membuat installer lewat GitHub Actions

1. Fork repositori ini lalu aktifkan GitHub Actions pada fork milikmu.
2. Buka Actions → SELA Windows → Run workflow pada branch pengembangan. Proses berjalan saat push atau jika dipicu manual, dan memakai menit build sesuai paket GitHub.
3. Jika build berhasil, unduh artefak SELA-Windows-x64. Ekstrak untuk menemukan installer NSIS (.exe) dan MSI (.msi). Installer belum ditandatangani. Jangan menonaktifkan proteksi Windows.

## Build lokal

Pasang Rust stable MSVC, Visual Studio Build Tools dengan Desktop development with C++, Windows SDK, Node.js 22 dan WebView2. Jalankan dari akar proyek.

```powershell
node tests/sync.cjs
npx --yes @tauri-apps/cli@2 build --bundles nsis
```

Hasil ada di src-tauri/target/release/bundle/nsis. Referensi [prasyarat Tauri](https://v2.tauri.app/start/prerequisites/) dan [build Windows](https://v2.tauri.app/distribute/windows-installer/).

## Uji setelah instalasi

- Putar lagu di Spotify atau pemutar lain. Periksa deteksi otomatis dan prioritas file .lrc. Uji pindah lagu dengan album berbeda dan album sama, jeda, lanjut, geser posisi dan tutup pemutar.
- Pemutar asal tetap mengontrol audio. SELA meminta perintah play, pause, previous, next, seek, repeat atau shuffle melalui sesi Windows sesuai dukungan pemutar. Uji dua sesi bersamaan, termasuk dua tab dari browser yang sama. Volume hanya untuk file lokal. Jika Windows tidak mengirim thumbnail, Sela menampilkan ilustrasi. Pilih sampul sendiri lewat menu tiga titik. Iklan dan beberapa pemutar mungkin tidak menyediakan waktu atau metadata yang akurat.
- Buka Sinkron untuk memilih LRC atau memperbaiki pencarian. LRC dengan waktu kata memakai penandanya. Tanpa penanda, waktu kata dan huruf hanya perkiraan. Untuk rekaman instrumental, lirik bisa tidak tersedia.
- Coba Mini dan Selalu di atas. Aktifkan lagi tombol Mini untuk kembali. Lepas Windows mengembalikan demo. Mode File lokal dan Cari musik tetap tersedia.
- Saat pencarian otomatis berjalan, LRCLIB menerima judul, artis, album bila ada dan durasi. Pencarian manual mengirim informasi yang sama untuk lagu yang dipilih. Pencarian katalog menghubungi Wikimedia Commons. Audio pribadi dan gambar sesi tidak diunggah ke Vercel. Favorit disimpan di perangkat.
- Tes JavaScript menggunakan data sintetis. Tes ini tidak menjalankan Windows, WebView2, atau Spotify. Catat judul, nama pemutar, dan selisih waktu jika muncul masalah. Jangan bagikan token atau data login.

## Studio visual

Tekan F11 untuk masuk dan Esc untuk keluar. Gerakkan mouse untuk membuka kontrol sementara. Gunakan H untuk menyembunyikan atau menampilkan kontrol, S untuk pengaturan, M untuk berganti mode, R untuk mengacak, dan Spasi untuk menjeda atau melanjutkan audio lokal. Tutup dialog dan pindahkan fokus dari kolom isian sebelum memakai pintasan.

Pilih efek, atur bobot pengacakan, lalu pilih latar RGB atau berkas lokal. Ekspor preset JSON untuk mencadangkan pengaturan. Simpan aset lokal secara terpisah. Jika gerakan terasa berlebihan, turunkan intensitas dan gunakan latar diam. Pemilih monitor di Studio memindahkan seluruh jendela. Menu Displays menyediakan keluaran terpisah untuk Immersive.

Analisis Web Audio memakai audio lokal. Tempo adalah perkiraan. Sesi Windows mengikuti waktu yang dilaporkan pemutar tanpa merekam suara sistem. Jika posisi meleset, periksa versi lagu, koreksi waktu lewat Sinkron, atau impor LRC yang cocok. Deteksi chorus dan drop belum terverifikasi.

## Verifikasi

Jalankan node tests/sync.cjs dan node tests/visual.cjs. Untuk uji antarmuka pasang Playwright dan Edge lalu jalankan node tests/browser.cjs. Uji tersebut mencakup pergantian mode, kontrol dan keluar dari layar penuh dalam browser. Periksa sendiri WebView2, dua monitor dengan DPI berbeda, stabilitas selama satu album dan sinkronisasi pemutar nyata sebelum memakai versi beta ini untuk acara.

## Kontribusi

Fork proyek ini dan buat branch untuk perubahanmu. Sertakan langkah reproduksi untuk laporan bug dan hasil tes untuk pull request. Hapus informasi pribadi dari tangkapan layar. Gunakan data sintetis saat menambahkan pengujian. Jangan sertakan rekaman, sampul, atau lirik yang tidak boleh didistribusikan.

## Lisensi

Copyright (C) 2026 YTRafli457. SELA Desktop didistribusikan berdasarkan [GNU General Public License versi 3](LICENSE) (GPL-3.0-only), tanpa jaminan. Dependensi dan konten dari layanan eksternal tetap mengikuti lisensi masing-masing.

## Pengaturan R3

- Saat menyapa, SELA membuka dua mata dan melambaikan tangan. Sesudah lambaian, mata berubah menjadi spektrum. Ikon jeda mengikuti status pemutar dan kembali ke spektrum saat lagu dilanjutkan.
- Di **Pengaturan → Layar**, centang monitor yang diinginkan pada desktop Windows yang memakai Extend. Buka pengaturan tiap layar aktif untuk menyesuaikan urutan, waktu, font, latar dan efek. Tekan Esc pada layar keluaran untuk menutupnya.
- **Tentang SELA** menampilkan versi, kredit, privasi, GitHub dan Trakteer. **Pembaruan** memiliki halaman sendiri.

## Satu layar

Pilih Musik untuk membuka berkas atau mengikuti sesi Windows. Di **Tema → Latar**, centang satu atau beberapa dari 41 latar. Jika beberapa dicentang, latar berganti setiap baris sesuai nomor centang. Font dan ukuran mengikuti latar pertama. Kosongkan pilihan untuk kembali ke Aura. Di **Efek lirik**, centang satu efek untuk semua baris, atau beberapa untuk berganti sesuai urutan centang. Pilih semua memakai 12 efek. Kosongkan pilihan atau tekan Variasi untuk kembali ke rotasi otomatis. Pilihan tetap disimpan saat berganti latar dan membuka ulang aplikasi. Layar tambahan mengikuti rotasi utama kecuali jika efeknya diatur sendiri.

Di **Tema → Ukuran lirik** atau **Pengaturan → Huruf**, geser ukuran dari 50% sampai 200% per latar. Klik angka untuk kembali ke 100%. Baris yang terlalu panjang otomatis diperkecil agar muat di layar.

Tema Sampul menghitung rata-rata RGB dari area sampul persegi. Warna diturunkan atau dinaikkan kecerahannya agar lirik tetap terbaca. Tanpa sampul, SELA memakai ungu lembut.

Tekan F11 untuk menampilkan lirik saja. Esc kembali. Gerakkan mouse untuk melihat kontrol sementara. Dalam mode satu layar, S membuka Tema, M mengganti efek dan R mengaktifkan Variasi. Buka Tema → Mode lainnya untuk mengakses Klasik, Motion, atau Immersive. Untuk Studio visual, pilih Tema → Studio visual. Menu tiga titik berisi Sinkron lirik, Unduh poster, Mini dan Selalu di atas. Pengaturan tema tersimpan lokal.

## Waktu lirik

Buka Lirik di bagian atas pemutar atau tab Lirik di Studio visual. Geser ke kiri jika lirik terlalu cepat dan ke kanan jika terlambat. Rentangnya −2 sampai +2 detik dengan langkah 0,1 detik. Klik Reset untuk kembali ke 0. Waktu ini digunakan bersama oleh semua mode dan disimpan di perangkat. Posisi musik asli tidak berubah.

## Studio visual 0.5

Buka Tema → Studio visual. Pilih Orbit, Bloom, Laguna atau Mono untuk mengubah latar dan aksen. Font Space Grotesk dan DM Sans tersedia secara lokal dan disertai lisensi di ui/fonts. Pilih Gerak untuk mengubah transisi, atau Lainnya untuk preset, kenyamanan dan performa. Efek satu layar tersedia dari menu Tema. Pilih Aura untuk nuansa violet baru atau Sampul untuk mengikuti warna lagu.


## Catatan versi Preview 0.5.1

- Style membuka Video 1–8, dua belas tema pastel dan merah muda, sembilan varian Brat, enam DJ & Rave, serta Smart Random. Font awal tetap Space Grotesk dan DM Sans. Pilihan tambahan termasuk Arial Black menggunakan font terpasang dan kembali ke font cadangan bila tidak tersedia.
- F11 dengan Pure Immersive menyembunyikan kontrol selama layar penuh. Esc mengembalikannya. Settings → Typography menyimpan tipografi per mode. Lyric effects mengatur empat baris Vocal Echo untuk bagian dalam kurung, spektrum audio lokal dan variasi acak. Penentuan vokal adalah perkiraan. Nonaktifkan Vocal Echo untuk melihat teks asli.
- Saat menunggu sesi, logo spektrum menyapa pengguna. Matikan animasi di General. Deteksi iklan hanya memakai petunjuk metadata yang terbatas dan dapat salah. Pulse, Wave, Orbit, Ambient dan Minimal merupakan tampilan visual. SELA tidak melewati iklan.
- Tampilan DJ memakai audio file lokal melalui Web Audio. Untuk sesi Windows dan layar tambahan, gerak latar bersifat ambient. Mode aman dan opsi kenyamanan Studio membatasi gerak.
- Untuk layar kabel, atur Windows ke Extend lalu pilih menu tiga titik → Displays. Centang monitor tambahan. Gunakan Identify, atur urutan dan selisih waktu. Normal menampilkan baris sama, Split membagi kata, Sequential membagi baris, Surround Echo memisahkan vokal, Extended meregangkan kanvas. Tutup layar tambahan sebelum melepaskan kabel. Uji ulang saat susunan monitor atau skala DPI berubah. Penerima Wi-Fi belum tersedia.
- About menautkan situs, sumber, lisensi, pelaporan dan Trakteer Rafli Studio. Pemeriksaan rilis opsional menghubungi API GitHub. Tidak ada unggahan audio untuk pemeriksaan tersebut.

### Pembaruan bertanda tangan

Build standar cabang ini hanya memeriksa daftar rilis. Untuk distribusi terverifikasi, pengelola perlu memasukkan kunci **publik** Tauri melalui SELA_UPDATER_PUBLIC_KEY pada saat kompilasi, menyimpan kunci privat terpisah dari repositori dan menandatangani paket pengganti. Gunakan tag versi yang cocok dan manifest sela-preview.json untuk Windows x64 di aset rilis yang sama, termasuk signature dan URL installer EXE. Paket harus memakai identitas SELA Preview. Uji dahulu pada dua versi Preview yang berbeda, termasuk penolakan tanda tangan salah, migrasi preferensi dan pembatalan. Langkah unduh dan pasang dinonaktifkan tanpa kunci publik atau manifest. Tidak ada instalasi otomatis.

### Batas pengujian

Tes tampilan menggunakan Edge dengan data sintetis. Kompilasi di runner Windows tidak memverifikasi perilaku di Windows 10 22H2 atau Windows 11 pada perangkat pengguna. Periksa penginstalan, perubahan hak akses, WebView2, sinkronisasi pemutar nyata, layar fisik dan penggunaan RAM dalam sesi panjang sebelum mengandalkannya untuk pertunjukan. Tampilan lama masih memiliki beberapa teks yang belum diterjemahkan. Pengguna bertanggung jawab atas izin untuk pemutaran dan tampilan lirik di tempat umum.
