# SELA Visualizer Templates

Panduan 0.5.3 Beta 1 untuk Windows x64. Lihat [contoh Aurora](aurora.sela) untuk spektrum linear dan [contoh Orbit](orbit.sela) untuk cincin, sampul album dan komposisi bertingkat. Keduanya dibuat untuk SELA tanpa rekaman dan tanpa aset pihak ketiga.

## Mulai dari file atau buat sendiri

1. Buka **Tema → Template Visualizer → ＋ Tambah Template**. Dalam bahasa Inggris, gunakan **Style → Visualizer Templates → ＋ Add Template**.
2. Pilih **Impor Template** lalu pilih atau tarik file. Buka pratinjau masing-masing hasil jika mengimpor beberapa file. Satu file rusak tidak membatalkan hasil yang berhasil dibaca dalam batas satu batch.
3. Buka **Kompatibilitas**. Perhatikan efek pengganti, grup yang tidak terhubung dan jumlah gambar yang terbaca. Tanpa pemutaran aktif, pratinjau memakai **Simulasi · tanpa audio**. Tombol ⛶ memperbesar pratinjau. Esc mengembalikannya.
4. Pilih **Edit Template** untuk mengubah hasil, atau mulai dari **Buat Template Baru**. Pilih grup dan lapisan. Angka setelah panah menunjuk grup sumber. Urutan gambar dimulai dari atas daftar, sehingga lapisan terakhir berada di depan. Tarik lapisan dalam grupnya atau gunakan panah. Hapus lapisan hanya jika tautannya tetap valid. Gunakan ↶ dan ↷ untuk membatalkan dan mengulangi tindakan.
5. **Terapkan Template** mengaktifkan hasil saat ini tanpa menyimpan perubahan ke koleksi. **Simpan Template** menulis salinan hasil impor ke **Template Saya**. Saat menyunting entri yang sudah tersimpan, tombol itu memperbarui entri tersebut. Pilih **Duplikat** dahulu jika ingin mempertahankan dua versi. File asal tidak ditimpa.
6. Pilih **Pakai** pada kartu. Pilih **••• → Jadikan bawaan** agar SELA memuatnya setelah dibuka kembali. Di sana kamu juga bisa mengganti nama, menduplikasi, mengekspor atau menghapus. Bintang menandai favorit. Urutkan berdasarkan pemakaian terakhir, perubahan terakhir, nama atau favorit.
7. **Ekspor** membuat file baru dengan ekstensi `.sela`. Ekspor cadangan sebelum menghapus data aplikasi atau pindah perangkat. Bagikan hanya konten yang boleh kamu sebarkan.

## Pemutaran

| Opsi | Perilaku |
| --- | --- |
| Hybrid | Template menjadi latar di belakang lirik. |
| Hanya visualizer | Menyembunyikan lirik saat template aktif. |
| Otomatis | Template tampil saat sumber belum menyediakan lirik. Saat lirik tersedia, tampilan tema kembali. |
| DJ & Rave | Membatasi template ke tema DJ & Rave. |
| Nonaktif | Kembali ke latar pilihan tanpa menghapus koleksi. |
| Smart Random | Saat template aktif, pilih entri lain di koleksi pada pergantian lagu atau interval 24 detik. Pilihan acak hanya menentukan template. |

Keluaran Windows yang mengikuti tampilan utama menerima template, waktu lagu dan hasil analisis melalui BroadcastChannel lokal. Latar khusus per layar mengesampingkan template di layar tersebut. Dalam mode kanvas rentang, SELA membagi tampilan utama sesuai pengaturan layar. Tidak ada penerima Wi-Fi pada versi ini.

Pengaturan kualitas Studio, batas FPS, pengurangan gerak, anti-kedip dan pembatasan kamera ikut berlaku. Mode rendah mengurangi resolusi, detail partikel, jumlah sampel yang digambar dan efek berat. Jumlah lapisan, resolusi, driver dan GPU memengaruhi hasil. Gunakan pengaturan rendah dahulu pada PC yang terasa berat.

## Suara dan privasi

File lokal yang dibuka di SELA memakai Web Audio. Untuk aplikasi pemutar lain, aktifkan **Analisis audio Windows** secara terpisah dan pastikan respons audio Studio aktif. Fitur ini mati secara bawaan. SELA menganalisis campuran semua suara di perangkat keluaran utama Windows, termasuk notifikasi, saat pemutaran Windows aktif dan tampilan membutuhkannya. Pemutar tetap mengendalikan musik. SELA tidak meminta mikrofon, menyimpan rekaman, mengunggah sampel, atau mengekspor audio dalam template.

WASAPI loopback melalui [CPAL](../ui/cpal-LICENSE.txt) menggunakan buffer sementara 8.192 sampel mono, jendela Hann dan FFT. Daya 35–180 Hz mengendalikan bass. Perubahan energi menghasilkan aksen beat. Sampel domain waktu mengendalikan waveform. Analisis langsung berhenti saat dijeda, dinonaktifkan atau tidak dibutuhkan. Ketersediaan sinyal bergantung pada perangkat keluaran dan sumber. Jika sumber tidak memberikan sinyal, indikator menampilkan statusnya. Animasi berbasis waktu masih dapat berjalan. Simulasi hanya dipakai untuk pratinjau berlabel dan pembuatan gambar mini.

Koleksi beserta gambar mini tersimpan secara lokal di IndexedDB, terpisah dari direktori instalasi. ID template bawaan dan pilihan pemutaran tersimpan di preferensi lokal. Pembaruan harus mempertahankan identitas aplikasi dan profil WebView2. Penghapusan profil, pembersihan data atau perubahan identitas dapat menghilangkan koleksi.

## Format SELA v1

File UTF-8 berupa satu objek JSON. Nama file tidak menentukan format. Contoh minimal berikut langsung dapat diimpor.

```json
{
  "schema": "sela.visualizer",
  "version": 1,
  "name": "Horizon",
  "background": "#131127",
  "layers": [
    {"kind": "spectrum", "form": "linear", "low": 40, "high": 14000, "count": 100, "color": "#ffc3ce", "end": "#9abaff"},
    {"kind": "wave", "y": 0.65, "height": 0.24, "floor": 0}
  ]
}
```

| Bidang | Aturan |
| --- | --- |
| `schema`, `version` | Wajib. Versi yang belum dikenali ditolak. Ekspor v1 hanya menulis bidang yang didukung. |
| `name`, `author`, `meta` | Nama dan pembuat sampai 72 karakter. Metadata memuat `origin` dan `note`. |
| `background`, `fadeColor`, `fadeIn`, `fadeOut` | Warna #RRGGBB. Durasi dalam detik, 0 sampai 30. |
| `assets` | Objek ID lokal ke data URI base64 PNG atau JPEG. Lapisan `image` memakai `asset` sebagai ID. Lapisan `cover` mengikuti sampul lagu dan memakai gradasi jika sampul tidak tersedia. Gambar sampul dinamis tidak ikut diekspor. |
| `audio` | Hingga delapan konfigurasi analisis dari impor. Bidang hasil konversi disalin ke setiap lapisan agar lapisan dapat disunting terpisah. `provider` menyimpan indeks sumber. Mesin memakai ukuran FFT internal. |
| `layers` | Larik 1–96 lapisan. `group` 0 adalah keluaran utama. `source` dan `mask` menunjuk nomor komposisi, −1 berarti tanpa tautan. Referensi hilang dan siklus ditolak. |
| `kind` | spectrum, wave, particles, image, cover, fill, text, group, mirror, motion, rgb atau blur. Teks mendukung penanda {Title} dan {TimeCurrent}. |
| Transformasi | `x,y` adalah posisi relatif. Titik pusat bernilai 0.5,0.5. `ax,ay` menentukan titik acuan. `sx,sy` adalah skala, `rotate` dalam derajat, `opacity` 0–1. `visible` mengatur visibilitas. |
| Warna | `color,end,angle` menentukan gradasi. `blend` mendukung source-over, lighter, multiply, screen, overlay dan difference. `glow,blur,gray,tint` mengatur efek sesuai jenis. |
| Spektrum dan gelombang | `form` circle atau linear. `style` bars, dots atau line. `count` 4–512. `low,high` dalam Hz. `linear` 0–1 mencampur skala log dan linear. `gain,smooth,delay,repeat,mirror,reverse,radius,gap,floor,width,height` membentuk respons. |
| Gerak | `spin` dalam derajat per detik, `speed` pengali waktu. `zoom` merespons bass. `beat` mengatur aksen. `shake,driftX,driftY,revealX,revealY` tersedia untuk pergerakan dan kemunculan. |
| Partikel | `particleSize,trail,direction,life,count,mirror,mirrorY`. Arah dalam derajat dan masa hidup dalam detik. |

Definisi nilai bawaan dan rentang lengkap ada di [template-io.js](../ui/template-io.js). Lihat juga [kompositor](../ui/template-render.js), [pemutaran](../ui/template-runtime.js) dan [analisis Windows](../src-tauri/src/analysis.rs).

## Batas impor dan kompatibilitas

- Baca hingga delapan file, 20 MiB per file dan 40 MiB total per batch. Arsip ZIP satu tingkat dapat memakai Store atau Deflate. Batasnya 128 entri, 36 MiB setelah dekompresi, 3 MiB untuk scene.json dan 24 komposisi. Nama direktori, duplikasi nama, arsip terenkripsi, referensi siklik dan CRC yang salah pada entri yang dibaca ditolak.
- Maksimal 16 gambar yang dirujuk, 9 MiB dan 12 megapiksel per gambar, 24 megapiksel total. Sisi terpanjang dinormalisasi ke 1.920 piksel. Data URI hasil pemrosesan harus di bawah 18 MiB per template. Gambar animasi, video, SVG, skrip, shader eksternal dan pengambilan URL dari template tidak didukung.
- Importer membaca struktur Root versi 10 yang telah diperiksa. Ekstensi .viz juga bisa dipakai format lain. Susunan grup, spektrum, warna, gambar dan pemetaan frekuensi diambil dari data. Efek RGB, blur, gerak, masker, partikel, blend, font, pencerminan dan pemetaan audio memakai pendekatan SELA. Grup terpisah tetap bisa diedit. Hanya aset yang dirujuk yang dimuat. Lihat laporan kompatibilitas setiap file.
- Mesin ini merupakan implementasi tersendiri. Tidak ada template pihak ketiga dalam paket. Dua contoh di atas menggunakan lisensi [GPL-3.0-only](../LICENSE). Izin kode SELA tidak memberikan hak untuk membagikan gambar, musik atau lirik orang lain.

## Pengujian

Jalankan `node tests/visual.cjs` untuk pengujian format dan `node tests/browser.cjs` dengan Edge dan Playwright untuk alur antarmuka. Gunakan `cargo test --release --manifest-path src-tauri/Cargo.toml` untuk analisis sinyal. Uji fisik yang masih dibutuhkan mencakup Windows 10 dan 11 x64, perubahan perangkat audio, pemutar eksternal, instalasi di atas versi sebelumnya, beberapa monitor HDMI dan performa jangka panjang. Jangan mengunggah file atau tangkapan layar pengguna ke alur CI.
## Editor di 0.5.3 Beta 1

Pilih lapisan lalu seret pratinjau untuk menggeser posisi. Pegangan panah mengatur skala. Kisi membagi kanvas menjadi 20 bagian. Lekatkan membulatkan gerakan ke kisi. Lapisan yang dikunci harus dibuka sebelum diedit. Saat mengedit grup, koordinat mengacu pada kanvas grup.

Format native v1 tetap menerima dokumen lama. Lapisan memiliki opsi tambahan `shape` untuk geometri, `drive` untuk pemetaan zoom, dan `locked` untuk penguncian editor. Jenis `lyrics` mengambil baris aktif saat pemutaran. Jenis `logo` memakai logo lokal. Berkas berisi jenis baru memerlukan pembaca 0.5.3 atau lebih baru. Aset PNG, JPEG dan WebP satu frame divalidasi sebelum didekode. GIF animasi tidak didukung.

Preset mix disimpan terpisah dari dokumen template. Ekspor preset mempertahankan ID template lokal. Ekspor juga dokumen `.sela` jika ingin membagikan komposisi beserta aset yang boleh dibagikan.
