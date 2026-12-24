# Menjalankan portofolio dengan MySQL di XAMPP

Portofolio dan komentar membaca/menulis database MySQL melalui endpoint PHP. Tidak ada fallback konten statis di halaman publik. GitHub menyimpan kode; GitHub Pages tidak dapat menjalankan PHP atau MySQL.

## Persiapan lokal

1. Buka XAMPP Control Panel dan nyalakan **Apache** serta **MySQL**.
2. Buka `http://localhost/phpmyadmin`, pilih tab **SQL**, lalu jalankan isi `database/schema.sql`.
3. Salin `config.example.php` menjadi `config.local.php`. Atur host, nama database, username, dan password MySQL lokal bila berbeda dari nilai XAMPP bawaan. File `config.local.php` dikecualikan dari Git.
4. Pasang dependensi email:

   ```powershell
   composer install --no-dev --optimize-autoloader
   ```

5. Untuk notifikasi komentar melalui SMTP, salin bagian `mail` dari `config.example.php` ke `config.local.php` tanpa menimpa pengaturan database. Atur `smtp.host`, `smtp.username`, `smtp.password`, serta `from_email` sesuai mailbox dan server SMTP dari penyedia hosting. Port `587` menggunakan `tls`; port `465` biasanya menggunakan `ssl`. Penerima notifikasi sudah diatur ke `maliksentosa22@gmail.com`. Jangan masukkan kredensial SMTP ke Git atau chat.
6. Untuk database yang sudah pernah dibuat, jalankan migrasi komentar dari PowerShell pada folder proyek. Skrip ini menambah penyimpanan email privat, balasan, notifikasi, spam, dan pembatasan kiriman:

   ```powershell
   C:\xampp\php\php.exe database\migrate-comments.php
   ```

   Migrasi aman dijalankan lebih dari sekali.
7. Masukkan konten awal:

   ```powershell
   C:\xampp\php\php.exe database\seed-content.php
   ```

8. Buat akun admin. Skrip meminta email dan password secara tersembunyi:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\database\create-admin.ps1
   ```

9. Buka halaman publik di `http://localhost/abdul-malik-portfolio/` dan dashboard di `http://localhost/abdul-malik-portfolio/admin` (atau `/admin.html`).

## Mengedit konten melalui dashboard

Setelah masuk ke `/admin`, pilih bagian **Profil**, **Tentang & Pendidikan**, **Keahlian**, **Proyek**, **Pengalaman & Usaha**, **Organisasi**, **Galeri**, atau **Kontak & Website**. Gunakan formulir untuk mengubah teks, menambah atau menghapus item, dan melihat pratinjau gambar. Unggahan menerima JPG, PNG, WebP, atau GIF hingga 5 MB. Tekan **Simpan & publikasikan** agar perubahan tersimpan di database dan langsung tampil di website; **Muat ulang dari database** membatalkan perubahan yang belum disimpan.

Pengaturan akun admin tersedia setelah login. Email dapat diperbarui dengan mengonfirmasi password saat ini; untuk mengganti password, masukkan password baru dan konfirmasinya (12–72 karakter).

Konten portofolio yang ada tetap tersimpan di MySQL. Komentar baru berstatus menunggu persetujuan. Jika SMTP telah dikonfigurasi, setiap komentar baru mengirim notifikasi ke `maliksentosa22@gmail.com`; alamat pengunjung yang diisi hanya digunakan sebagai alamat balasan (Reply-To) dan tidak ditampilkan ke publik. Komentar tetap tersimpan jika layanan email gagal, dan formulir menampilkan status notifikasi. Dashboard memperbarui komentar/notifikasi otomatis tiap 5 detik; halaman publik mengecek komentar yang disetujui dan balasan tiap 6 detik. Admin dapat mempublikasikan, menolak, menandai spam, menghapus komentar, serta membuat/mengubah/menghapus balasan.

Rate limit komentar adalah 5 kiriman per alamat IP tiap 10 menit; percobaan login admin dibatasi per akun dan alamat IP dengan jeda 15 menit setelah 5 kegagalan. Sesi admin berakhir setelah 30 menit tidak aktif. Alamat IP mentah tidak disimpan pada tabel rate limit, hanya hash SHA-256. Tidak ada CAPTCHA eksternal atau layanan pihak ketiga.

## Pemulihan database lokal pada komputer ini

Direktori MySQL lama mengalami kerusakan InnoDB. Data aslinya tetap disimpan di `C:\xampp\mysql\data_restored_20261127`; jangan timpa atau hapus direktori tersebut. Database portofolio yang dipulihkan berjalan terpisah pada `127.0.0.1:3308`, memakai `C:\xampp\mysql\data_portfolio_restore_20261215`, dan `config.local.php` lokal sudah diarahkan ke port tersebut. Instance XAMPP lama di port 3306 tidak digunakan oleh situs ini.

Jika komputer direstart, jalankan PowerShell berikut untuk menyalakan kembali instance portofolio yang dipulihkan:

```powershell
Start-Process -FilePath 'C:\xampp\mysql\bin\mysqld.exe' `
  -WorkingDirectory 'C:\xampp\mysql\bin' `
  -ArgumentList @(
    '--defaults-file=C:\xampp\mysql\bin\my.ini',
    '--datadir=C:\xampp\mysql\data_portfolio_restore_20261215',
    '--port=3308',
    '--bind-address=127.0.0.1',
    '--log-error=C:\xampp\mysql\data_portfolio_restore_20261215\mysql_restore.log',
    '--innodb-data-home-dir=C:\xampp\mysql\data_portfolio_restore_20261215',
    '--innodb-log-group-home-dir=C:\xampp\mysql\data_portfolio_restore_20261215'
  )
```

Setelah itu, cek koneksi dengan `C:\xampp\mysql\bin\mysqladmin.exe --protocol=tcp -h 127.0.0.1 -P 3308 -u root ping`. Untuk membuat akun admin pertama pada database yang dipulihkan, jalankan skrip pembuatan akun di atas dan pilih kredensial baru.

## Hosting online

Untuk memakai backend ini secara online, unggah kode ke hosting yang menyediakan PHP 8+, PDO MySQL, MySQL/MariaDB, dan Apache dengan `mod_rewrite` bila ingin memakai URL `/admin`. Buat database serta tabel dari `database/schema.sql`, atur `config.local.php` di server (jangan commit file ini), jalankan `composer install --no-dev --optimize-autoloader` agar PHPMailer tersedia, lalu jalankan migrasi, seed, dan pembuatan akun admin melalui akses CLI hosting. Isi kredensial SMTP yang diberikan penyedia hosting di `config.local.php`; jangan unggah file tersebut. Aktifkan HTTPS di produksi agar cookie sesi menggunakan atribut `Secure`. GitHub Pages hanya dapat menyimpan/menayangkan file statis dan tidak dapat menjalankan API PHP.

Simpan backup database secara berkala. Jangan menaruh password database atau password admin di repository.
