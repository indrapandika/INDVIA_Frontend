# EMS Kampus — Event Management System (Frontend)

Repositori ini berisi kode sumber **Frontend** untuk aplikasi **Event Management System (EMS Kampus)** yang dikembangkan menggunakan **Next.js (App Router)** dan **Tailwind CSS**. Sistem ini dirancang dengan arsitektur *Role-Based Access Control* (RBAC) untuk menghubungkan tiga aktor utama (**Admin**, **Organizer**, dan **Participant**) ke layanan REST API **Laravel**.

---

## Log Pengembangan & Fitur yang Telah Dibangun

Berikut adalah rangkuman tahapan pengerjaan yang telah dibangun dari awal inisialisasi proyek hingga saat ini:

### 1. Inisialisasi Proyek & Fondasi Arsitektur
- **Setup Next.js & Tailwind CSS:** Menginisialisasi proyek Next.js (App Router) dengan konfigurasi tema *dark mode* modern bernuansa biru (`slate-950` & `blue-500`) serta efek *ambient glow* pada tata letak utama (`src/app/layout.js`).
- **Instalasi Dependensi Utama:** Memasang `axios` untuk komunikasi HTTP, `lucide-react` untuk ikon antarmuka, dan `qrcode.react` untuk pembuatan QR Code tiket digital.
- **Struktur Direktori Terpisah:** Memisahkan konfigurasi API (`src/api/`), manajemen *state* global (`src/context/`), komponen antarmuka (`src/components/`), dan rute halaman per *role* (`src/app/`).

### 2. Konfigurasi API, Autentikasi & Otorisasi (RBAC)
- **HTTP Client & Interceptor (`src/api/axios.js`):** Membuat *instance* Axios terpusat menuju `http://127.0.0.1:8000/api` yang otomatis menyisipkan `Authorization: Bearer <token>` dari `localStorage` pada setiap permintaan terproteksi.
- **Manajemen Sesi Global (`src/context/AuthContext.js`):** Membangun *provider* autentikasi untuk menangani proses `login`, `register`, `logout`, penyimpanan data pengguna, serta deteksi *role* aktif.
- **Proteksi Rute (`src/components/ProtectedRoute.js`):** Membuat komponen pembungkus halaman yang memvalidasi status login dan hak akses *role* sebelum merender halaman, serta mengarahkan ulang pengguna yang tidak memiliki izin.
- **Navigasi Dinamis (`src/components/Navbar.js`):** Membangun *navbar* bergaya *glassmorphism* (`backdrop-blur-xl`) yang menyesuaikan tautan menu secara otomatis berdasarkan *role* pengguna yang sedang masuk.

### 3. Halaman Inti (MVP) Seluruh Role
- **Publik & Autentikasi:**
  - **Katalog Acara (`/`):** Menampilkan daftar acara yang dipublikasikan lengkap dengan fitur pencarian judul, filter kategori, dan indikator sisa kuota.
  - **Detail Acara (`/events/[id]`):** Menampilkan informasi lengkap acara (jadwal, lokasi, deskripsi, batas pendaftaran, sisa kursi) serta tombol pendaftaran khusus *Participant*.
  - **Login (`/login`) & Register (`/register`):** Formulir autentikasi pengguna baru dan masuk ke sistem.
- **Role Participant:**
  - **Pendaftaran Saya (`/participant/registrations`):** Menampilkan riwayat pendaftaran beserta badge status (*Pending*, *Approved*, *Rejected*, *Cancelled*) dan tombol pembatalan pendaftaran.
  - **Tiket Digital (`/participant/tickets`):** Menampilkan tiket aktif bagi pendaftaran yang disetujui beserta QR Code unik yang dihasilkan otomatis dari `ticket_code`.
- **Role Organizer:**
  - **Kelola Acara (`/organizer/events`):** Menampilkan daftar acara yang dibuat penyelenggara beserta aksi kelola pendaftar, edit, dan hapus acara.
  - **Buat Acara (`/organizer/events/create`):** Formulir penambahan acara baru (judul, kategori, kuota, lokasi, jadwal, batas pendaftaran, status publikasi, dan deskripsi).
  - **Verifikasi Pendaftar (`/organizer/events/[id]`):** Tabel daftar peserta pada suatu acara dengan tombol **Approve** dan **Reject**.
  - **Check-in Kehadiran (`/organizer/check-in`):** Halaman validasi kode tiket peserta saat acara berlangsung untuk mencatat kehadiran dan mencegah penggunaan tiket ganda.
- **Role Admin:**
  - **Kelola Kategori (`/admin/categories`):** Fitur melihat, menambah, dan menghapus kategori acara.
  - **Kelola Pengguna (`/admin/users`):** Tabel manajemen seluruh akun terdaftar dengan fitur ubah *role* (*Admin*, *Organizer*, *Participant*) dan hapus akun.

### 4. Peningkatan UI/UX & Halaman Pelengkap
- **Sistem Notifikasi Global (`src/context/ToastContext.js`):** Membangun komponen *toast notification* melayang sebagai pengganti `alert()` bawaan browser.
- **Split-Screen Auth UI:** Memperbarui tampilan `/login` dan `/register` menjadi tata letak 2 kolom dengan kartu pemilihan *role* interaktif dan fitur *show/hide password*.
- **Hero Banner & Progress Bar Kuota:** Menambahkan *Hero Section* di halaman utama serta bilah persentase keterisian kuota pada setiap kartu acara.
- **Digital Boarding Pass:** Mendesain ulang kartu tiket peserta menyerupai *boarding pass* modern lengkap dengan tombol salin kode tiket.
- **Halaman Tambahan Rancangan:**
  - **Edit Acara (`/organizer/events/[id]/edit`):** Formulir pembaruan detail acara.
  - **Laporan & Statistik (`/organizer/reports`):** Ringkasan total pendaftar, peserta disetujui, kehadiran, dan persentase tingkat kehadiran per acara.
  - **Profil Pengguna (`/profile`):** Halaman informasi dan pengaturan identitas akun untuk seluruh *role*.

---

## Status Proyek Saat Ini & Rencana Selanjutnya

- **Status Saat Ini:** Seluruh antarmuka halaman inti (MVP), halaman pelengkap, dan logika *routing* berbasis *role* telah selesai dibuat dan dapat dijalankan secara mandiri menggunakan mode pratinjau (*dummy fallback*).
- **Tahap Berikutnya:**
  1. Integrasi dan pengujian endpoint langsung dengan REST API **Laravel** & database **MySQL** (Backend).
  2. Menghapus data *dummy* setelah seluruh endpoint terverifikasi.
  3. *Refactoring* akhir (*Clean Code*): memindahkan URL API ke `.env.local`, memisahkan pemanggilan API ke lapisan `src/services/`, serta menyatukan komponen form dan badge yang berulang.

---

## Cara Menjalankan di Lokal

```bash
# 1. Instal dependensi
npm install

# 2. Jalankan server pengembangan
npm run dev
```

Akses aplikasi melalui browser di **`http://localhost:3000`**.

---

## Tim Pengembang

- **I Gede Indra Pandika** — Frontend Development (Next.js & Tailwind CSS)
- **Made Arya** — Backend Development (Laravel REST API & MySQL)