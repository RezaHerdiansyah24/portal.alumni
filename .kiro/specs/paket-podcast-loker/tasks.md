# Tasks — Paket Podcast & Loker

## Task 1 — Database Schema
- [x] 1.1 Tambah tabel `podcast_packages` ke `supabase_schema.sql`
- [x] 1.2 Tambah tabel `job_packages` ke `supabase_schema.sql`
- [x] 1.3 Tambah tabel `transactions` ke `supabase_schema.sql`
- [x] 1.4 Tabel `podcasts`: tambah `video_url`, `package_id`, `transaction_id`, update kolom `status` dengan nilai baru, tambah `rejection_reason`, `activated_at`
- [x] 1.5 Tabel `job_vacancies`: tambah `package_id`, `transaction_id`, update kolom `status` dengan nilai baru, tambah `rejection_reason`, `activated_at`, `expires_at`
- [x] 1.6 Tambah RLS policies untuk semua tabel baru
- [x] 1.7 Insert sample data paket default (1 gratis + 2 berbayar) untuk podcast dan loker
- [x] 1.8 Tambah trigger `updated_at` untuk tabel baru + foreign key `transaction_id`

## Task 2 — Shared Components
- [x] 2.1 Buat `src/components/shared/PackageSelector.jsx`
  - Props: `packages`, `selectedId`, `onSelect`, `loading`
  - Layout: grid card, highlight paket terpilih, badge Gratis/Berbayar
- [x] 2.2 Buat `src/components/shared/PaymentStep.jsx`
  - Tampil info rekening transfer (dari settings atau hardcode)
  - Upload bukti bayar (foto/PDF)
  - Submit handler via prop
- [x] 2.3 Buat `src/components/shared/VideoModal.jsx`
  - Terima `videoUrl` prop
  - Deteksi YouTube → embed iframe dengan autoplay
  - Non-YouTube → `<video>` tag
  - Stop video saat modal ditutup (clear src)
  - Klik backdrop = tutup
- [x] 2.4 Buat `src/components/shared/TransactionBadge.jsx`
  - Badge warna berbeda per status: pending, paid, failed, rejected

## Task 3 — Utility: YouTube Helper
- [x] 3.1 Buat `src/lib/videoUtils.js`
  - `getYouTubeId(url)` — extract video ID dari berbagai format URL
  - `getThumbnailUrl(videoUrl)` — return YouTube thumbnail atau null
  - `getEmbedUrl(videoUrl)` — return embed URL dengan autoplay=1
  - `isYouTubeUrl(url)` — boolean cek apakah URL YouTube

## Task 4 — Admin: Kelola Paket (AdminSettings)
- [ ] 4.1 Buat `src/components/admin/AdminPackageSettings.jsx`
  - Dua section: Paket Podcast & Paket Loker
  - List paket aktif/nonaktif
  - Modal CRUD: nama, harga, deskripsi, features (list), durasi (khusus loker), toggle aktif
- [ ] 4.2 Update `AdminSettings.jsx`
  - Tambah section baru menggunakan `AdminPackageSettings`

## Task 5 — Admin: Kelola Podcast (AdminPodcast)
- [ ] 5.1 Tambah tab filter: Semua / Pending Pembayaran / Pending Review / Aktif / Ditolak
- [ ] 5.2 Tampilkan info paket dan status transaksi di setiap row
- [ ] 5.3 Tombol **Aktifkan** (set status = active, set activated_at)
- [ ] 5.4 Tombol **Tolak** dengan modal input alasan
- [ ] 5.5 Lihat bukti bayar (link/preview gambar)
- [ ] 5.6 Update form tambah podcast admin: tambah field `video_url`, thumbnail preview

## Task 6 — Admin: Kelola Loker (AdminJobs)
- [ ] 6.1 Tambah tab filter seperti podcast + tab Kadaluarsa
- [ ] 6.2 Tampilkan `expires_at` dan sisa hari di setiap row
- [ ] 6.3 Tombol **Aktifkan** (hitung expires_at otomatis dari package duration_days)
- [ ] 6.4 Tombol **Tolak** dengan alasan
- [ ] 6.5 Lihat bukti bayar

## Task 7 — Alumni: Pengajuan Podcast (AlumniPodcast)
- [x] 7.1 Ganti tombol "Buat Podcast" menjadi membuka modal multi-step
- [x] 7.2 Step 1: `PackageSelector` — fetch `podcast_packages` yang aktif
- [x] 7.3 Step 2: Form podcast dengan field `video_url` + auto thumbnail preview
- [x] 7.4 Step 3 (jika berbayar): `PaymentStep` — upload bukti, insert `transactions`
- [x] 7.5 Submit: insert `podcasts` dengan status yang sesuai (pending_review / pending_payment)
- [x] 7.6 List podcast alumni: tampilkan status dengan badge + info paket
- [x] 7.7 Tombol Edit hanya untuk podcast yang masih draft/ditolak/pending_review

## Task 8 — Alumni: Pengajuan Loker (AlumniJobs)
- [x] 8.1 Ganti tombol "Posting Lowongan" menjadi modal multi-step
- [x] 8.2 Step 1: `PackageSelector` — fetch `job_packages` yang aktif
- [x] 8.3 Step 2: Form loker existing
- [x] 8.4 Step 3 (jika berbayar): `PaymentStep`
- [x] 8.5 Submit: insert `job_vacancies` dengan status yang sesuai
- [x] 8.6 List loker alumni: tampilkan status, expires_at, sisa hari, badge "Kadaluarsa"
- [x] 8.7 Tombol **Perpanjang** muncul untuk loker yang expired/aktif → buka alur pilih paket baru
- [x] 8.8 Peringatan kadaluarsa 7 hari muncul di card loker alumni

## Task 9 — Lifecycle Loker (Expiry Logic)
- [x] 9.1 Buat `src/lib/jobUtils.js`:
  - `getJobDisplayStatus(job)` — return status display berdasarkan status + expires_at
  - `getDaysLeft(expiresAt)` — hitung sisa hari
  - `isExpired(expiresAt)` — boolean
  - `shouldHide(job)` — true jika expired > 30 hari
  - `formatExpiry(expiresAt)` — format tanggal Indonesia
- [x] 9.2 Di `AlumniJobs.jsx`: panggil `getJobDisplayStatus` untuk tampilan badge
- [x] 9.3 Di `AdminJobs.jsx`: tampilkan expired dengan badge kadaluarsa + tab filter
- [ ] 9.4 Supabase Edge Function / cron job untuk auto-update `expired_hidden` — dikerjakan di Supabase Dashboard

## Task 10 — Landing Page & PodcastPage: Video Card
- [x] 10.1 Update `PodcastSection.jsx`:
  - Thumbnail dari `getThumbnailUrl(video_url)` atau fallback `cover_image_id`
  - Klik card → buka `VideoModal` langsung di landing page
- [x] 10.2 Update `PodcastPage.jsx`:
  - Ganti `PodcastModal` lama → gunakan `VideoModal`
  - Query filter `status = 'active'`

## Task 11 — Migrasi Data Existing
- [ ] 11.1 Jalankan di Supabase SQL Editor (sudah disiapkan di `supabase_schema.sql`):
  ```sql
  UPDATE podcasts SET status = 'active' WHERE status = 'published';
  ```
- [ ] 11.2 Data loker lama sudah `status = 'active'`, `expires_at = NULL` — tidak perlu perubahan
