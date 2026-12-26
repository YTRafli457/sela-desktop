# SELA Lyrics · Android 0.1 Alpha

Prototipe Android untuk mengikuti pemutar musik. Memerlukan Android 10 atau lebih baru dan Android System WebView yang mendukung JavaScript modern. Logika waktu, pencocokan lagu, font dan ikon berasal dari proyek desktop.

## Coba di HP

1. Buka **Coba demo tanpa suara** untuk memeriksa tampilan. Ikon pengaturan di kanan atas membuka tema Aura, Rose, Gelap dan penggeser waktu.
2. Keluar dari demo. Pilih **Hubungkan pemutar** dan baca penjelasan akses notifikasi. Android menggunakan izin ini untuk memberikan akses ke sesi media. Aplikasi tidak mengolah isi pesan dan tidak memakai mikrofon.
3. Setelah memberikan akses, putar lagu di Spotify dan kembali ke SELA Lyrics. Jika dua pemutar aktif bersamaan, Spotify mendapat prioritas. Sesi yang sedang berjalan diutamakan daripada yang dijeda.
4. Aktifkan **Cari otomatis di LRCLIB** jika ingin mengirim judul dan nama artis ke LRCLIB untuk pencarian. Hasil sinkron bisa tidak tersedia. Alternatifnya, pilih **Buka .lrc** untuk lirik lokal UTF-8 dengan timestamp, maksimal 256 KiB.
5. Geser ke kanan supaya lirik muncul lebih awal, ke kiri untuk memperlambat. Ketuk angka untuk kembali ke nol.

## Batas uji

- Aplikasi mengikuti sesi media saat berada di depan. Akurasi bergantung pada judul, artis dan posisi yang dibagikan pemutar.
- Lirik lokal berlaku hingga lagu berganti atau aplikasi dimuat ulang. Tema, izin pencarian dan selisih waktu disimpan di HP.
- APK pengujian memakai kunci sementara. Jika memasang build uji lain dengan tanda tangan berbeda, hapus build uji lama lebih dahulu. Ini menghapus preferensi lokal.
- Kompatibilitas Spotify, Echo, YouTube Music dan kebijakan ColorOS perlu diuji pada HP fisik.

## Build dari akar repositori

Gunakan Linux, JDK 17, Android SDK Platform 35, Build Tools 35.0.0, Node.js dan zip. Arahkan ANDROID_HOME ke direktori SDK.

```sh
node android/test/lyrics.cjs
javac -d android/out/tests android/src/SessionClock.java android/test/ClockTest.java
java -ea -cp android/out/tests studio.rafli.sela.android.ClockTest
bash android/build.sh
```

Hasil ada di android/out. Lisensi GPL-3.0 mengikuti proyek induk. Font DM Sans dan Space Grotesk menyertakan lisensi OFL dalam aset aplikasi.
