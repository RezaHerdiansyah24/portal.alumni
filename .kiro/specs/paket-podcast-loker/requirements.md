# Requirements — Paket Podcast & Loker

## Overview
Fitur sistem paket berbayar untuk dua layanan: **Podcast** dan **Informasi Lowongan Kerja (Loker)**. Admin dapat mengatur paket dan harganya secara terpisah. Alumni memilih paket saat membuat pengajuan. Pembayaran via transfer manual dengan arsitektur siap untuk Midtrans di masa depan.

---

## Requirement 1 — Admin: Kelola Paket Podcast

### User Stories
- Sebagai admin, saya ingin membuat paket podcast (nama, harga, deskripsi, status aktif/nonaktif) agar alumni bisa memilih paket yang sesuai.
- Sebagai admin, saya ingin mengatur harga setiap paket agar fleksibel diubah kapan saja.
- Sebagai admin, saya ingin mengaktifkan atau menonaktifkan paket tertentu agar hanya paket yang relevan yang ditampilkan ke alumni.

### Acceptance Criteria
- [ ] Admin dapat membuat, mengedit, dan menghapus paket podcast dari halaman `/admin/settings` (tab baru: Paket Podcast).
- [ ] Setiap paket memiliki field: `name`, `price` (0 = gratis), `description`, `features` (list fitur), `is_active`.
- [ ] Paket dengan `price = 0` ditandai sebagai "Gratis".
- [ ] Perubahan paket langsung tercermin di halaman pengajuan podcast alumni.

---

## Requirement 2 — Admin: Kelola Paket Loker

### User Stories
- Sebagai admin, saya ingin membuat paket loker dengan durasi tayang (misal 7 hari, 30 hari) dan harga agar alumni bisa memilih sesuai kebutuhan.
- Sebagai admin, saya ingin mengatur harga dan durasi paket loker secara independen dari paket podcast.

### Acceptance Criteria
- [ ] Admin dapat membuat, mengedit, dan menghapus paket loker dari halaman `/admin/settings` (tab baru: Paket Loker).
- [ ] Setiap paket memiliki field: `name`, `price`, `duration_days`, `description`, `features`, `is_active`.
- [ ] Paket dengan `price = 0` ditandai "Gratis".

---

## Requirement 3 — Alumni: Pengajuan Podcast dengan Pilih Paket

### User Stories
- Sebagai alumni, ketika saya klik "Buat Podcast", saya ingin melihat daftar paket yang tersedia agar saya bisa memilih sebelum mengisi form.
- Sebagai alumni, saya ingin mengisi URL video (YouTube/video lain) agar podcast saya bisa ditonton di modal.
- Sebagai alumni, saya ingin mengunggah bukti transfer jika paket berbayar agar admin bisa memverifikasi.

### Acceptance Criteria
- [ ] Saat klik "Buat Podcast", muncul step 1: **Pilih Paket** — tampil card-card paket (nama, harga, fitur, badge Gratis/Berbayar).
- [ ] Setelah memilih paket, lanjut ke step 2: **Isi Detail Podcast** — form berisi judul, deskripsi, host, `video_url` (URL YouTube/video), cover image.
- [ ] Field `video_url` wajib diisi. Sistem otomatis extract thumbnail YouTube dari URL yang dimasukkan.
- [ ] Jika paket berbayar: muncul step 3 — **Konfirmasi Pembayaran** dengan info rekening transfer dan upload bukti bayar.
- [ ] Jika paket gratis: langsung submit tanpa step pembayaran.
- [ ] Status awal pengajuan podcast: `pending_payment` (berbayar) atau `pending_review` (gratis).
- [ ] Podcast baru **tidak tayang** sampai admin mengubah status menjadi `active`.

---

## Requirement 4 — Alumni: Pengajuan Loker dengan Pilih Paket

### User Stories
- Sebagai alumni, ketika saya posting loker, saya ingin memilih paket durasi agar loker saya tayang sesuai paket yang dipilih.
- Sebagai alumni, saya ingin mendapat notifikasi/informasi di dashboard saat loker saya mendekati atau sudah kadaluarsa.

### Acceptance Criteria
- [ ] Saat klik "Posting Lowongan", muncul step 1: **Pilih Paket** sebelum form loker.
- [ ] Setelah memilih paket, lanjut ke form loker seperti biasa + step pembayaran jika berbayar.
- [ ] Setelah admin mengaktifkan, loker tayang dengan `expires_at = activated_at + duration_days`.
- [ ] Loker yang sudah melewati `expires_at` tetap tampil namun dengan **badge "Kadaluarsa"**.
- [ ] Sistem (via cron/scheduled function) mendeteksi loker kadaluarsa dan mengirim notifikasi ke alumni pembuat.
- [ ] Alumni dapat memperpanjang loker dari dashboard (pilih paket baru, bayar lagi).
- [ ] Loker yang sudah **30 hari** dalam status kadaluarsa otomatis dihapus dari tampilan publik (status `expired_hidden`).

---

## Requirement 5 — Admin: Manajemen Transaksi & Aktivasi

### User Stories
- Sebagai admin, saya ingin melihat semua pengajuan yang masuk (podcast & loker) beserta bukti pembayarannya agar saya bisa memverifikasi.
- Sebagai admin, saya ingin mengaktifkan atau menolak pengajuan setelah verifikasi pembayaran.

### Acceptance Criteria
- [ ] Halaman `/admin/podcast` dan `/admin/jobs` menampilkan tab atau filter: **Semua / Pending / Aktif / Ditolak**.
- [ ] Admin dapat melihat detail pengajuan termasuk paket yang dipilih, harga, dan bukti transfer.
- [ ] Admin dapat menekan tombol **Aktifkan** → status berubah ke `active`, loker mendapat `activated_at` dan `expires_at` dihitung otomatis.
- [ ] Admin dapat menekan tombol **Tolak** dengan isian alasan penolakan.
- [ ] Alumni mendapat notifikasi di dashboard saat statusnya berubah.

---

## Requirement 6 — Landing Page: Podcast sebagai Video Card

### User Stories
- Sebagai pengunjung, saya ingin melihat podcast dalam bentuk card dengan thumbnail video agar lebih menarik.
- Sebagai pengunjung, saya ingin klik card podcast lalu video langsung diputar di modal agar tidak perlu pindah halaman.

### Acceptance Criteria
- [ ] PodcastSection di landing page menampilkan card dengan thumbnail YouTube/video dari `video_url`.
- [ ] Thumbnail YouTube diekstrak otomatis dari URL: `https://img.youtube.com/vi/{videoId}/hqdefault.jpg`.
- [ ] Klik card membuka modal yang menampilkan **embed YouTube player** (atau video player native untuk URL non-YouTube).
- [ ] Modal bisa ditutup dengan klik backdrop atau tombol X, video berhenti saat modal ditutup.
- [ ] Halaman `/podcast` juga menggunakan layout card + modal yang sama.
- [ ] Field `audio_url` lama dipertahankan untuk backward compatibility tapi `video_url` menjadi field utama untuk konten baru.

---

## Requirement 7 — Arsitektur Pembayaran (Transfer Manual + Siap Midtrans)

### Acceptance Criteria
- [ ] Tabel `transactions` menyimpan semua data transaksi dengan field: `id`, `user_id`, `type` (podcast/job), `reference_id`, `package_id`, `amount`, `payment_method` (`manual_transfer` default), `payment_status` (`pending/paid/failed`), `proof_url`, `midtrans_order_id` (nullable, untuk future), `created_at`.
- [ ] Flow pembayaran manual: alumni upload bukti → admin verifikasi → admin aktifkan.
- [ ] Struktur kode pembayaran dipisah ke service/helper tersendiri agar mudah diganti dengan Midtrans nantinya.
- [ ] Kolom `midtrans_order_id` dan `payment_gateway_response` (JSONB) sudah ada di tabel untuk siap integrasi.

---

## Non-Functional Requirements
- Semua perubahan schema database didokumentasikan di `supabase_schema.sql`.
- Paket podcast dan loker adalah dua tabel terpisah (`podcast_packages` dan `job_packages`).
- UI menggunakan komponen dan style yang sudah ada (Tailwind + class `card`, `btn-primary`, dll.).
- Responsive di mobile.
