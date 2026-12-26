# Code signing policy

SELA • Rafli Studio • Windows x64

**Status saat ini** — SELA Preview 0.5.1 Beta R3 dari [build 51867652557](https://github.com/YTRafli457/sela-desktop/actions/runs/51867652557) masih tanpa tanda tangan Authenticode. Belum ada layanan penandatanganan yang aktif untuk build ini. Berkas yang telah diunduh tidak berubah saat proses build diperbarui.

## Memeriksa installer Preview

Ukuran file acuan 3.204.003 byte. SHA-256 di bawah hanya untuk installer NSIS dari build tersebut. Jangan memakainya untuk installer versi sebelumnya, MSI, atau hasil build ulang.

```text
984aa0f5c8a4d5d22befd771117a5e06efb3568f5a5cba7da9076ffbb9977938
```

Jika berkas sudah ada di PC, buka PowerShell di folder unduhan dan periksa tanpa menjalankan EXE.

```powershell
$file = '.\SELA-Preview-0.5.1-r3-x64-Setup.exe'
Get-FileHash -LiteralPath $file -Algorithm SHA256
Get-AuthenticodeSignature -LiteralPath $file | Format-List Status, SignerCertificate, TimeStamperCertificate
```

Untuk build ini, hasil yang diharapkan pada pemeriksaan tanda tangan adalah **NotSigned**. Kecocokan hash hanya membandingkan isi dengan artefak acuan. Jika ragu, hash berbeda atau ada peringatan dari perangkat keamanan, jangan jalankan file. Biarkan SmartScreen dan antivirus aktif.

[Microsoft menjelaskan reputasi unduhan](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation). File baru bisa memicu peringatan sekalipun sudah memiliki tanda tangan valid. Kunci updater Tauri memverifikasi paket di dalam aplikasi. Windows dan Edge memakai pemeriksaan tersendiri.

## Proses yang disiapkan untuk pengelola

[Workflow SELA Windows signing](.github/workflows/windows-signing.yml) terpisah dari build uji biasa. Workflow ini tidak mengunggah rilis ke GitHub Releases atau mengubah situs. Jalur penandatanganan memerlukan persetujuan eksternal.

1. Pemilik proyek [YTRafli457](https://github.com/YTRafli457) meninjau cakupan lisensi GPL-3.0-only, lisensi dependensi, distribusi installer, dokumentasi dan keanggotaan proyek. Tetapkan penulis, peninjau kontribusi eksternal serta penanggung jawab persetujuan setiap penandatanganan. Aktifkan MFA pada akun yang terlibat.
2. Tinjau [ketentuan Foundation](https://signpath.org/terms) dan [formulir pendaftaran](https://signpath.org/apply). Program ini memerlukan penilaian proyek dan reputasinya. Jangan menyatakan kerja sama atau penerbit terverifikasi sebelum persetujuan.
3. Setelah diterima, lengkapi kebijakan ini, cantumkan anggota setiap peran dan atribusi resmi yang diwajibkan penyedia. Tautkan kebijakan tersebut pada beranda, halaman unduhan serta halaman rilis. Pastikan kebijakan privasi sesuai dengan versi yang akan ditandatangani.
4. Ikuti [panduan GitHub SignPath](https://docs.signpath.io/trusted-build-systems/github). Di SignPath, batasi sumber ke repositori SELA yang benar, workflow dan cabang main yang sudah ditinjau. Wajibkan persetujuan manual. Gunakan dua konfigurasi artefak ZIP. Konfigurasi `sela-app` hanya menerima `SELA.exe` dan `sela-setup` hanya menerima `SELA-Setup.exe`. Wajibkan metadata nama produk dan versi untuk kedua file, tanda tangan Authenticode dan timestamp. Cocokkan nama penerbit dengan sertifikat yang benar sebelum menjalankan alur produksi.
5. Konfigurasikan environment GitHub `windows-signing` untuk main saja, dengan persetujuan penanggung jawab. Gunakan variabel `SIGNPATH_ORGANIZATION_ID`, `SIGNPATH_PROJECT_SLUG` dan `SIGNPATH_POLICY_SLUG`. Token submitter khusus proyek hanya disimpan sebagai environment secret `SIGNPATH_API_TOKEN`. Jangan membagikan token, PFX atau kunci privat di chat, commit, log, atau lampiran.
6. Setelah kode dan workflow disetujui di main, jalankan Actions → SELA Windows signing → Run workflow. Biarkan opsi sign nonaktif untuk uji tanpa layanan eksternal. Uji memastikan installer unsigned ditolak dan bundling NSIS tidak mengubah byte aplikasi.
7. Untuk kandidat resmi, periksa commit di main, aktifkan opsi sign dengan sengaja dan periksa kedua permintaan secara manual. Aplikasi diverifikasi sebelum masuk NSIS. Installer akhir harus lolos pemeriksaan penerbit, status Authenticode dan timestamp sebelum diekspor bersama SHA256SUMS.txt. Pastikan nama biner dalam workflow sesuai Cargo.toml jika identitas paket Preview berubah.
8. Hanya artefak `SELA-Windows-x64-verified` yang ditujukan untuk peninjauan kandidat bertanda tangan. Jangan menerbitkan artefak input atau intermediate. Periksa juga installer dan aplikasi yang terpasang pada PC uji Windows 10 dan 11. Publikasi dilakukan terpisah setelah persetujuan pemilik.

## Privasi

- SELA membaca metadata sesi media Windows dan menganalisis audio lokal di perangkat. Tidak ada unggahan audio lokal untuk pemeriksaan file atau penandatanganan.
- Preview otomatis mencari lirik untuk sesi Windows dan audio lokal yang memiliki judul dan artis. Pencarian otomatis dan manual mengirim metadata lagu ke [LRCLIB](https://lrclib.net/). Pilih audio bersama .lrc untuk memakai file lokal sejak awal.
- Pencarian katalog dan pemutaran konten pilihan pengguna menghubungi [Wikimedia Commons](https://foundation.wikimedia.org/wiki/Policy:Privacy_policy).
- Pemeriksaan pembaruan yang diminta pengguna atau diaktifkan saat startup menghubungi [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Tautan situs dan donasi dibuka atas pilihan pengguna.
- Penghapusan aplikasi tersedia melalui daftar aplikasi terpasang Windows. Simpan cadangan preset yang diinginkan sebelum menghapusnya.
