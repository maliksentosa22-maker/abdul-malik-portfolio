# Menjalankan portofolio dengan MySQL di XAMPP

Portofolio dan komentar membaca/menulis database MySQL melalui endpoint PHP. Tidak ada fallback konten statis di halaman publik. GitHub menyimpan kode; GitHub Pages tidak dapat menjalankan PHP atau MySQL.

## Persiapan lokal

1. Buka XAMPP Control Panel dan nyalakan **Apache** serta **MySQL**.
2. Buka `http://localhost/phpmyadmin`, pilih tab **SQL**, lalu jalankan isi `database/schema.sql`.
3. Salin `config.example.php` menjadi `config.local.php`. Atur host, nama database, username, dan password MySQL lokal bila berbeda dari nilai XAMPP bawaan. File `config.local.php` dikecualikan dari Git.
4. Dari PowerShell pada folder proyek, masukkan konten awal:

   ```powershell
   C:\xampp\php\php.exe database\seed-content.php
   ```

5. Buat akun admin. Skrip meminta email dan password secara tersembunyi:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\database\create-admin.ps1
   ```

6. Buka halaman publik di `http://localhost/abdul-malik-portfolio/` dan panel admin di `http://localhost/abdul-malik-portfolio/admin.html`.

Panel admin mengubah konten yang tersimpan di MySQL. Komentar baru berstatus menunggu; dari panel Anda dapat menyetujui, menolak, atau menghapusnya. Hanya komentar yang disetujui yang ditampilkan publik.

## Hosting online

Untuk memakai backend ini secara online, unggah kode ke hosting yang menyediakan PHP 8+, PDO MySQL, dan MySQL/MariaDB. Buat database serta tabel dari `database/schema.sql`, atur `config.local.php` di server (jangan commit file ini), lalu jalankan seed dan buat akun admin melalui akses CLI hosting. GitHub Pages hanya dapat menyimpan/menayangkan file statis dan tidak dapat menjalankan API PHP.

Simpan backup database secara berkala. Jangan menaruh password database atau password admin di repository.
