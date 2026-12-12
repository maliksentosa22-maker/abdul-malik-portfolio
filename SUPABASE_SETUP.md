# Menyiapkan panel admin dan database

Portofolio publik tetap di-host sebagai situs statis GitHub Pages. Supabase menyediakan database PostgreSQL, autentikasi admin, dan API yang dipanggil langsung dari browser. Tidak ada service-role key atau password database di frontend.

## 1. Buat proyek Supabase

1. Buat proyek di [Supabase](https://supabase.com/) dan simpan password database di password manager.
2. Dari halaman **Project Settings → API**, salin **Project URL** dan **anon/public key**.
3. Isi nilai tersebut di `js/supabase-config.js`. Anon key memang boleh berada di frontend; jangan pernah memasukkan `service_role` key atau password database ke file ini.

## 2. Buat akun admin dan batasi database

1. Di Supabase buka **Authentication → Users**, buat satu pengguna admin menggunakan email Anda dan password yang kuat. Jangan aktifkan pendaftaran publik.
2. Salin **User UID** akun tersebut.
3. Buka `supabase/migrations/20261212000000_portfolio_content.sql`. Ganti setiap nilai UUID `00000000-0000-0000-0000-000000000000` dengan UID admin Anda.
4. Jalankan seluruh SQL yang sudah disesuaikan melalui **SQL Editor** Supabase. Jika sebelumnya sudah menjalankan versi awal, jalankan kembali file terbaru ini untuk membuat tabel komentar.

Row Level Security mengizinkan siapa pun membaca konten portofolio dan komentar yang disetujui, serta mengirim komentar baru berstatus menunggu. Hanya UID admin yang ditetapkan dapat mengubah konten, membaca antrean moderasi, menyetujui/menolak, atau menghapus komentar.

## 3. Publikasikan

Push file situs ke branch yang dipakai GitHub Pages. Setelah Pages aktif:

- Halaman publik: `/`
- Panel admin: `/admin.html`

Masuk ke panel menggunakan akun admin Supabase. Editor menerima seluruh data portofolio dalam format JSON; tombol **Simpan & publikasikan** menyimpan langsung ke database. Perubahan data akan tampil di halaman publik tanpa perlu mengubah atau membangun ulang situs.

Komentar pengunjung harus berisi nama panggilan dan pesan. Komentar baru berstatus menunggu dan hanya tampil di publik setelah disetujui dari bagian **Komentar pengunjung** di panel admin.

Jika row database belum ada, editor memuat data bawaan dari `js/portfolio-data.js` dan membuat row saat pertama kali disimpan. Bila Supabase belum dikonfigurasi atau tidak dapat diakses, halaman publik menampilkan data bawaan serta pemberitahuan yang jelas.

## Catatan keamanan dan operasional

- Simpan hanya **Project URL** dan **anon/public key** di `js/supabase-config.js`.
- Jangan commit service-role key, password database, atau kredensial admin.
- Gunakan password unik dan jangan membagikan link panel beserta kredensial.
- Data teks dapat diedit dari panel. Berkas gambar baru tetap perlu ditambahkan ke repository dan diacu dengan path aset yang sesuai.
- Backup data dari Supabase secara berkala.
