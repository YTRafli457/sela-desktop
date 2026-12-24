# SELA Desktop 0.3.0 untuk Windows 11 x64

Paket kode sumber Rust dan Tauri 2. Belum dikompilasi atau diuji pada perangkat Windows. Tidak perlu PowerShell, server lokal, atau login Spotify untuk membaca sesi media. Windows perlu WebView2 dan pemutar yang membagikan informasi media.

## Membuat installer lewat GitHub Actions

1. Gunakan repositori khusus. Letakkan isi folder SelaDesktop di akar repositori, termasuk .github/workflows/windows.yml, ui, tests dan src-tauri.
2. Buka Actions → SELA Windows → Run workflow pada branch utama. Proses berjalan saat push atau jika dipicu manual, dan memakai menit build sesuai paket GitHub.
3. Jika build berhasil, unduh artefak SELA-Windows-x64. Ekstrak untuk menemukan installer NSIS. Installer belum ditandatangani. Jangan menonaktifkan proteksi Windows.

## Build lokal

Pasang Rust stable MSVC, Visual Studio Build Tools dengan Desktop development with C++, Windows SDK, Node.js 22 dan WebView2. Jalankan dari akar proyek.

```powershell
node tests/sync.cjs
npx --yes @tauri-apps/cli@2 build --bundles nsis
```

Hasil ada di src-tauri/target/release/bundle/nsis. Referensi [prasyarat Tauri](https://v2.tauri.app/start/prerequisites/) dan [build Windows](https://v2.tauri.app/distribute/windows-installer/).

## Uji setelah instalasi

- Putar lagu di Spotify atau pemutar lain. Klik Ikuti Windows dan tinjau pilihan LRCLIB. Uji pindah lagu dengan album berbeda dan album sama, jeda, lanjut, geser posisi dan tutup pemutar.
- Pemutar asal tetap mengontrol audio. Sela hanya membaca sesi Windows yang sedang aktif. Jika Windows tidak mengirim thumbnail, Sela menampilkan ilustrasi. Pilih sampul sendiri lewat menu tiga titik. Iklan dan beberapa pemutar mungkin tidak menyediakan waktu atau metadata yang akurat.
- Buka Sinkron untuk memilih LRC atau memperbaiki pencarian. Waktu huruf dan kata diperkirakan dari interval baris. Untuk rekaman instrumental, lirik bisa tidak tersedia.
- Coba Mini dan Selalu di atas. Aktifkan lagi tombol Mini untuk kembali. Lepas Windows mengembalikan demo. Mode File lokal dan Cari musik tetap tersedia.
- Ketika pencarian otomatis diaktifkan, LRCLIB menerima judul, artis, album bila ada dan durasi. File lokal memakai pencarian otomatis sesuai versi web. Pencarian katalog menghubungi Wikimedia Commons. Audio pribadi dan gambar sesi tidak diunggah ke Vercel. Favorit disimpan di perangkat.
- Tes JavaScript menggunakan data sintetis. Tes ini tidak menjalankan Windows, WebView2, atau Spotify. Catat judul, nama pemutar, dan selisih waktu jika muncul masalah. Jangan bagikan token atau data login.
