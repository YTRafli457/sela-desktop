<p align="center">
  <img src="src-tauri/icons/icon.png" width="96" height="96" alt="Logo spektrum SELA">
</p>
<h1 align="center">SELA Lyrics 0.5.3 Beta</h1>
<p align="center">
  <strong>Your music. Your lyrics. Your vibe.</strong><br>
  <em>Musikmu. Lirikmu. Suasanamu.</em>
</p>
<p align="center">
  <a href="https://github.com/YTRafli457/SELA-Lyrics/releases/download/v0.5.3-beta/SELA-Lyrics-0.5.3-Beta-x64-Setup.exe"><img src="docs/download-windows.svg" width="296" height="62" alt="Unduh SELA untuk Windows x64 (.exe)"></a>
</p>
<p align="center">
  <a href="https://github.com/YTRafli457/SELA-Lyrics/releases/download/v0.5.3-beta/SELA-Lyrics-0.5.3-Beta-x64-Setup.exe">Unduh untuk Windows x64</a> · 3,15 MiB<br>
  <a href="https://raflistudio.vercel.app/sela">Situs SELA</a> ·
  <a href="https://github.com/YTRafli457/SELA-Lyrics/releases/tag/v0.5.3-beta">Catatan rilis</a> ·
  <a href="SIGNING.md">Cek SHA-256</a> ·
  <a href="https://trakteer.id/rafli_firdaus11">Dukung via Trakteer</a>
</p>

**SELA Lyrics** menampilkan lirik yang mengikuti musik di Spotify dan pemutar lain yang membagikan sesi media ke Windows. Musik tetap diputar di aplikasi asal. Kamu juga bisa membuka file audio lokal. Dibuat oleh **Rafli Studio** dengan Rust dan Tauri 2. Gratis, [open source](LICENSE), dan tanpa iklan dari SELA Lyrics.

## Yang baru di 0.5.3 Beta

| Fitur | Cara mencoba |
| --- | --- |
| **Kontrol layar penuh** | Saat pemutar terdeteksi, gerakkan mouse untuk memunculkan kursor dan kontrol tanpa keluar dari Pure Immersive. Tekan **Q** untuk membuka Tema. |
| **Panel visual** | Buka **Tema → Efek & gerak** atau **Smart Mix**. Pilih kategori di atas panel. Lirik tetap terlihat di kiri, atau di atas panel saat jendela sempit. |
| **Smart Mix** | Centang pilihanmu untuk setiap kategori. Pilih urutan tetap, acak, Smart Shuffle, atau acak berbobot. Sembunyikan efek yang tidak ingin muncul dan simpan preset per lagu. |
| **Gradasi dan filter** | Pilih **Gradasi → Hanya latar** agar lirik tetap tenang. Aktifkan analisis audio untuk mengikuti musik. Atur urutan filter dan intensitas tiap lapisan. |
| **Visualizer** | Coba 13 template bawaan. Pilih mode otomatis untuk lagu tanpa lirik, lalu buat atau impor desain sendiri. |

[Catatan perubahan](CHANGELOG.md) · [Pengujian Windows](https://github.com/YTRafli457/SELA-Lyrics/actions/runs/51971000395)

## Template dan visualisasi musik

**Tema → Template Visualizer → ＋ Tambah Template** untuk membuka file .viz atau .sela, atau membuat desain sendiri. Periksa laporan kompatibilitas, edit lapisan dan simpan ke **Template Saya**. Pilih **Pakai** untuk menayangkan hasilnya. Lihat [panduan, format file dan batas impor](docs/templates.md). Contoh siap impor tersedia untuk [Aurora](docs/aurora.sela) dan [Orbit](docs/orbit.sela).

| Fitur baru | Cara mencoba |
| --- | --- |
| **Editor Visualizer** | Atur spektrum, waveform, partikel, gambar, sampul, gradasi dan gerak. Gunakan pratinjau layar penuh, urungkan, ulangi dan ekspor. |
| **Audio Windows** | Aktifkan **Analisis audio Windows** untuk memakai campuran semua suara di keluaran utama. Opsi ini mati secara bawaan. |
| **Pilihan tampilan** | Pilih Hybrid, Hanya visualizer, DJ & Rave, atau Otomatis untuk lagu tanpa lirik. Pilih **Nonaktif** untuk kembali ke latar biasa. |
| **Brat** | Pilih Paper, Mono atau Stack dari bagian Brat di **Latar**. Ketiganya juga dapat dipilih sendiri di **Efek lirik**. |
| **Layar penuh** | SELA membuka layar utama dalam layar penuh. Tekan Esc untuk keluar atau pilih mode jendela di **Pengaturan → Umum**. |
| **Jeda iklan** | Jika nama artis dari Windows persis Spotify, SELA menampilkan Pulse atau animasi jeda pilihanmu meski judulnya berbeda. Pengenalan ini memakai metadata dan bisa keliru. Pemutar asal tetap mengendalikan musik dan iklan. |

## Lirik dan tampilan

| Fitur | Yang bisa kamu lakukan |
| --- | --- |
| **Latar** | Centang beberapa latar sekaligus. Coba warna sampul, Hujan, Video 1–8, pastel, Brat, DJ & Rave atau Smart Random. Atur waktu pergantian di Smart Mix. |
| **15 efek lirik** | Pilih efek secara terpisah dari latar. Gunakan satu, beberapa, atau semuanya. Coba Stabilo, Per kata, Gema atau Cinematic. |
| **Huruf dan ukuran** | Atur font dan ukuran lirik dari 50% sampai 200%. Klik angka untuk kembali ke 100%. |
| **Vocal Echo** | Tampilkan bagian dalam tanda kurung sebagai empat baris gema di belakang lirik utama. |
| **Beberapa layar** | Centang monitor yang ingin dipakai. Tampilkan baris yang sama, bagi kata antarlayar, atau rentangkan satu tampilan ke samping maupun ke atas dan bawah. |
| **Logo interaktif** | Dua mata terbuka dan tangan melambai. Setelah itu, logo spektrum muncul. Saat lagu dijeda, logo berubah menjadi ikon jeda dan kembali saat lagu dilanjutkan. |
| **Lirik otomatis** | SELA mencari lirik di LRCLIB dan mengutamakan file .lrc yang kamu pilih. |
| **Pengaturan baru** | Pilih bahasa Indonesia atau Inggris dari menu samping. Buka Tentang SELA untuk melihat versi, kredit, GitHub dan Trakteer. |
| **Jeda iklan** | Saat mendeteksi iklan dari pemutar, SELA bisa menampilkan Pulse atau animasi pilihanmu. Musik dan iklan tetap dikendalikan pemutar asal. |

**Coba kombinasi pertama.** Di **Tema → Latar**, centang Hujan lalu Aura. Di **Efek lirik**, centang Stabilo lalu Gema. Dua latar dan dua efek itu akan bergantian mengikuti baris lirik. Untuk mempertahankan satu latar sambil mengganti efek, cukup centang satu latar.

## Cara memasang

1. Siapkan Windows 11 x64 dengan Microsoft Edge WebView2. Windows 10 22H2 x64 masih perlu diuji di perangkat fisik.
2. Tutup aplikasi sebelum memperbarui. Unduh EXE di atas. Versi ini memakai identitas SELA Preview yang sama dengan 0.5.1. Jika sudah mencoba build awal 0.5.3, unduh manual karena nomor versi internal tetap sama.
3. Installer beta **belum ditandatangani secara digital**. Ikuti [panduan pemeriksaan SHA-256](SIGNING.md) sebelum membuka file. Jika nilainya berbeda atau kamu ragu, hentikan pemasangan. Biarkan proteksi Windows aktif.
4. Ikuti petunjuk pemasangan, lalu buka **SELA Preview** dari menu Start. Aplikasi ini terpasang terpisah dari [SELA 0.5.0](https://github.com/YTRafli457/SELA-Lyrics/releases/tag/v0.5.0-beta). Pengaturan 0.5.0 tidak otomatis disalin.
5. Putar lagu. SELA langsung mengikuti sesi Windows yang aktif. Untuk mengganti bahasa, buka **⋯ → Settings → General → Language → Indonesia**.

<details>
<summary><strong>Nama file dan SHA-256 untuk 0.5.3 Beta</strong></summary>

`SELA-Lyrics-0.5.3-Beta-x64-Setup.exe` · 3.299.133 byte

```text
b4d0682641513a7f8772389a404fc3888863e8e50f515ced93463751a102b041
```

Nilai ini khusus untuk installer [build Windows 0.5.3 Beta](https://github.com/YTRafli457/SELA-Lyrics/actions/runs/51971000395). File yang dikompilasi ulang bisa memiliki nilai yang berbeda.

</details>

## Panduan singkat

### Musik dan lirik

- Buka **Musik** untuk memilih pemutar jika ada beberapa sesi aktif. Tombol putar, jeda, lagu sebelumnya, lagu berikutnya, geser posisi, ulang dan acak mengikuti dukungan pemutar. Pengaturan volume di SELA berlaku untuk file lokal.
- Jika sampul tersedia, pilih **Tema → Latar → Sampul** untuk mengikuti warna album. Jika pemutar tidak mengirim sampul, pilih gambar sendiri dari menu tiga titik.
- Jika lirik kurang pas, buka **Sinkron lirik**. Geser ke kiri jika lirik muncul terlalu cepat dan ke kanan jika terlambat. Rentangnya **−2 sampai +2 detik** dengan langkah 0,1 detik. Posisi musik tetap sama.
- Pilih **Buka file .lrc** untuk mengganti hasil pencarian. SELA mengingat pilihan itu untuk lagu yang sama selama aplikasi berjalan. Waktu per kata merupakan perkiraan jika file hanya memiliki penanda per baris.
- Untuk langsung memakai lirik lokal, buka satu file audio dan satu file .lrc bersamaan di **Musik → Buka file lokal**.

### Layar penuh dan Studio visual

- Tekan **F11** untuk masuk ke layar penuh dan **Esc** untuk keluar. Di **Pure Immersive**, kontrol menghilang setelah dua detik tanpa interaksi. Gerakkan mouse di area lirik untuk menampilkan kontrol. Tekan **Q** untuk membuka pengaturan cepat tanpa keluar dari layar penuh.
- Dalam mode satu layar, **Q** atau **S** membuka Tema. **M** atau **R** memajukan pilihan sesuai aturan Smart Mix. Tutup dialog dan pindahkan fokus dari kolom isian sebelum memakai pintasan.
- Pilihan latar dan efek tersimpan di perangkat. Saat beberapa latar aktif, font dan ukuran mengikuti latar pertama. Kosongkan latar untuk tampilan netral. Pilih Smart Shuffle agar setiap efek tercentang mendapat giliran.
- Buka **Tema → Studio visual** untuk mencoba Orbit, Bloom, Laguna atau Mono. Sesuaikan palet, font, intensitas dan gerakan. Ekspor preset ke JSON untuk mencadangkan pilihan. Simpan aset lokal secara terpisah.
- Buka **Tema → Mode lainnya** untuk Klasik, Motion atau Immersive. Menu tiga titik juga menyediakan Unduh poster, Mini dan Selalu di atas.

### Monitor, TV dan proyektor

1. Hubungkan monitor atau TV ke PC. Pilih **Extend** di pengaturan tampilan Windows.
2. Di **Pengaturan → Layar**, centang layar yang diinginkan. Gunakan **Identifikasi** untuk mengenali monitor.
3. Pilih **Cermin** untuk lirik yang sama, **Lirik terpisah** untuk membagi kata, atau **Berurutan** untuk menampilkan baris berbeda. Surround Echo memisahkan vokal dan Extended merentangkan tampilan.
4. Buka **Sesuaikan** untuk mengatur urutan, selisih waktu, latar, font dan efek per layar. Tekan **Esc** di layar keluaran untuk menutupnya sebelum mencabut kabel.

Layar tambahan memakai desktop Windows yang sama. Penerima Wi-Fi terpisah belum tersedia. Pengujian tiga layar memakai tiga jendela simulasi di Edge. Uji kembali tampilan, skala dan sinkronisasi di perangkatmu sebelum acara.

## Privasi dan batasan versi beta

Uji Edge memakai simulasi sesi Spotify dan beberapa jendela. Instalasi fisik, Spotify asli dan beberapa monitor HDMI masih perlu diuji. Kompatibilitas .viz bergantung pada isi template. Lihat laporan impor sebelum menyimpan.

- Pencarian lirik otomatis dan manual mengirim judul, artis, serta album dan durasi jika tersedia ke LRCLIB. Memilih file lokal membatalkan pencarian yang masih berjalan. Metadata yang sudah terkirim tidak dapat ditarik kembali.
- Pencarian katalog menghubungi Wikimedia Commons. Pemeriksaan pembaruan menghubungi GitHub. Audio lokal serta gambar sesi tidak diunggah ke Vercel. Lihat [privasi dan verifikasi](SIGNING.md).
- Mode DJ memakai analisis audio untuk file lokal. Di versi 0.5.1, sesi Windows dan layar tambahan menggunakan gerak ambient. Sejak 0.5.2, analisis Windows opsional memakai buffer sementara di memori tanpa mikrofon atau penyimpanan rekaman. Layar tambahan mengikuti data dari aplikasi utama. Ketersediaan sampul, ketepatan waktu, deteksi iklan dan kontrol lagu bergantung pada pemutar.
- Buka **Pengaturan → Pembaruan** untuk memeriksa versi. Beta ini belum mendukung pemasangan pembaruan otomatis. Beberapa teks di mode lama masih memakai bahasa asal.
- Lisensi aplikasi mencakup kode SELA. Pastikan kamu memiliki izin yang diperlukan untuk menampilkan musik dan lirik di tempat umum.

## Untuk pengembang

<details>
<summary><strong>Build lokal, GitHub Actions dan pengujian</strong></summary>

Siapkan Rust stable MSVC, Visual Studio Build Tools dengan Desktop development with C++, Windows SDK, Node.js 22 dan WebView2. Jalankan dari akar proyek.

```powershell
node tests/sync.cjs
node tests/visual.cjs
cargo test --release --manifest-path src-tauri/Cargo.toml
npx --yes @tauri-apps/cli@2 build --bundles nsis
```

Installer berada di `src-tauri/target/release/bundle/nsis`. Lihat [prasyarat Tauri](https://v2.tauri.app/start/prerequisites/) dan [build Windows](https://v2.tauri.app/distribute/windows-installer/).

Untuk build di GitHub, aktifkan Actions pada fork lalu buka **Actions → SELA Windows → Run workflow**. Artefak SELA-Windows-x64 berisi NSIS dan MSI. Artefak build ulang memiliki checksum tersendiri.

Untuk uji antarmuka, pasang Playwright dan Edge lalu jalankan `node tests/browser.cjs`. Uji ini memakai data sintetis. Instalasi Windows, WebView2, sesi Spotify asli, monitor fisik dengan DPI berbeda dan penggunaan RAM selama satu album tetap memerlukan uji perangkat.

Untuk pembaruan bertanda tangan, pasang kunci publik Tauri melalui `SELA_UPDATER_PUBLIC_KEY` saat kompilasi, simpan kunci privat di luar repositori dan tandatangani paket pengganti. Sertakan manifest `sela-preview.json` untuk Windows x64 pada rilis yang sama. Uji penolakan tanda tangan yang salah, migrasi preferensi dan pembatalan. Lihat [kebijakan penandatanganan](SIGNING.md).

</details>

### Logo dan ikon resmi

[Logo SVG](ui/mark.svg) · [Ikon PNG](src-tauri/icons/icon.png) · [Ikon Windows ICO](src-tauri/icons/icon.ico)

### Kontribusi dan lisensi

Laporkan kendala melalui [GitHub Issues](https://github.com/YTRafli457/SELA-Lyrics/issues) dengan langkah reproduksi, versi Windows dan nama pemutar. Hapus informasi pribadi dari tangkapan layar. Untuk kontribusi kode, buat branch di fork dan sertakan hasil pengujian. Gunakan data sintetis dan hindari konten yang tidak boleh didistribusikan.

Copyright © 2026 YTRafli457 · Rafli Studio. SELA menggunakan [GPL-3.0-only](LICENSE), tanpa jaminan. Lisensi font tersedia untuk [Space Grotesk](ui/fonts/space-grotesk-OFL.txt) dan [DM Sans](ui/fonts/dm-sans-OFL.txt). Analisis keluaran Windows memakai [CPAL 0.15.3](ui/cpal-LICENSE.txt) dengan lisensi Apache-2.0. Dependensi dan konten dari layanan eksternal mengikuti lisensinya masing-masing.
