# Portal Alumni

Aplikasi Portal Alumni modern dengan React + Vite (frontend) dan Node.js + Express (backend).

## Struktur Project

```
Portal/
├── client/          # React + Vite frontend
├── server/          # Node.js + Express backend
├── supabase_schema.sql  # SQL untuk setup database
└── .env             # Env utama
```

## Setup

### 1. Setup Database Supabase

1. Buka [Supabase Dashboard](https://supabase.com)
2. Masuk ke project Anda
3. Buka **SQL Editor**
4. Copy isi file `supabase_schema.sql` dan jalankan

### 2. Jalankan Backend (Server)

```cmd
cd server
node index.js
```

Server akan berjalan di `http://localhost:5000`

### 3. Jalankan Frontend (Client)

```cmd
cd client
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`

## Cara Membuat Akun Admin

1. Buka `http://localhost:5173/register` dan daftar akun
2. Buka Supabase SQL Editor, jalankan:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'email-anda@example.com';
   ```
3. Login dengan akun tersebut → akan otomatis masuk ke Dashboard Admin

## Fitur

### Landing Page
- Navbar responsive (bisa diatur dari admin)
- Hero section dengan background image custom
- Seksi Berita
- Seksi Lowongan Kerja
- Seksi Podcast Alumni
- Kontak & Footer

### Dashboard Admin
- Statistik keseluruhan
- Kelola data alumni
- Kelola berita
- Kelola lowongan kerja
- Kelola podcast
- **Pengaturan Landing Page** (judul, gambar hero, kontak, dll.)

### Dashboard Alumni
- Profil pribadi (dengan foto)
- Buat & kelola podcast
- Posting & kelola lowongan kerja
- Baca berita

## Upload Gambar

Gambar disimpan di `server/uploads/` dengan nama UUID.  
Database hanya menyimpan nama file (UUID). Contoh: `3f7a2c1b-...jpg`  
Untuk menampilkan: `http://localhost:5000/uploads/<imageId>`
