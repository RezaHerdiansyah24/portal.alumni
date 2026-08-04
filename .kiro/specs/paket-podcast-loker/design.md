# Design — Paket Podcast & Loker

## Arsitektur Umum

```
Admin Settings
  ├── Tab: Paket Podcast  → tabel podcast_packages
  └── Tab: Paket Loker    → tabel job_packages

Alumni Flow
  ├── Podcast: Pilih Paket → Isi Form → (Bayar) → Pengajuan
  └── Loker:   Pilih Paket → Isi Form → (Bayar) → Pengajuan

Transaksi → tabel transactions (payment_method: manual | midtrans)

Landing Page
  └── PodcastSection: card grid → klik → modal embed video
```

---

## Database Schema (Tambahan)

### Tabel `podcast_packages`
```sql
CREATE TABLE podcast_packages (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,
  price        INTEGER NOT NULL DEFAULT 0,   -- 0 = gratis
  description  TEXT,
  features     TEXT[] DEFAULT '{}',          -- list fitur, misal ['1 episode', 'Tayang 30 hari']
  is_active    BOOLEAN DEFAULT true,
  sort_order   INT DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabel `job_packages`
```sql
CREATE TABLE job_packages (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name           TEXT NOT NULL,
  price          INTEGER NOT NULL DEFAULT 0,
  duration_days  INTEGER NOT NULL DEFAULT 30,  -- masa tayang dalam hari
  description    TEXT,
  features       TEXT[] DEFAULT '{}',
  is_active      BOOLEAN DEFAULT true,
  sort_order     INT DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);
```

### Tabel `transactions`
```sql
CREATE TABLE transactions (
  id                        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                   UUID REFERENCES profiles(id),
  type                      TEXT NOT NULL CHECK (type IN ('podcast', 'job')),
  reference_id              UUID,              -- id podcast atau job_vacancy
  package_id                UUID NOT NULL,     -- id dari podcast_packages / job_packages
  package_snapshot          JSONB,             -- snapshot paket saat transaksi (nama, harga)
  amount                    INTEGER NOT NULL,
  payment_method            TEXT DEFAULT 'manual_transfer',
  payment_status            TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed','refunded')),
  proof_url                 TEXT,              -- URL bukti transfer
  rejection_reason          TEXT,
  midtrans_order_id         TEXT,              -- siap Midtrans
  payment_gateway_response  JSONB,             -- siap Midtrans
  created_at                TIMESTAMPTZ DEFAULT NOW(),
  updated_at                TIMESTAMPTZ DEFAULT NOW()
);
```

### Modifikasi tabel `podcasts`
```sql
ALTER TABLE podcasts
  ADD COLUMN video_url     TEXT,              -- URL YouTube atau video lainnya
  ADD COLUMN package_id    UUID REFERENCES podcast_packages(id),
  ADD COLUMN transaction_id UUID REFERENCES transactions(id),
  ADD COLUMN status        TEXT DEFAULT 'pending_review'
    CHECK (status IN ('pending_review','pending_payment','active','rejected','draft')),
  ADD COLUMN rejection_reason TEXT,
  ADD COLUMN activated_at  TIMESTAMPTZ;
```
> Catatan: field `audio_url` dipertahankan (backward compat), `status` existing di-migrate.

### Modifikasi tabel `job_vacancies`
```sql
ALTER TABLE job_vacancies
  ADD COLUMN package_id      UUID REFERENCES job_packages(id),
  ADD COLUMN transaction_id  UUID REFERENCES transactions(id),
  ADD COLUMN status          TEXT DEFAULT 'pending_review'
    CHECK (status IN ('pending_review','pending_payment','active','rejected','expired','expired_hidden','draft')),
  ADD COLUMN rejection_reason TEXT,
  ADD COLUMN activated_at    TIMESTAMPTZ,
  ADD COLUMN expires_at      TIMESTAMPTZ;
```

---

## Alur Pengajuan Podcast

```
Alumni klik "Buat Podcast"
  │
  ▼
[Step 1] Pilih Paket
  • Tampil card paket dari podcast_packages (is_active = true)
  • Badge "Gratis" jika price = 0
  │
  ▼
[Step 2] Isi Detail Podcast
  • Judul, Deskripsi, Host
  • video_url (YouTube/video) → auto preview thumbnail
  • Cover Image (opsional)
  │
  ├─── Paket Gratis ──────────────────────────────────→ INSERT podcast (status: pending_review)
  │                                                         │
  ▼                                                         ▼
[Step 3] Konfirmasi Pembayaran (Berbayar)          Admin review → Aktifkan
  • Tampil info rekening transfer
  • Alumni upload bukti bayar
  • INSERT transaction (payment_status: pending)
  • INSERT podcast (status: pending_payment)
  │
  ▼
Admin verifikasi bukti bayar
  → UPDATE transaction.payment_status = 'paid'
  → UPDATE podcast.status = 'active'
  → podcast tayang di landing page & /podcast
```

## Alur Pengajuan Loker

```
Alumni klik "Posting Lowongan"
  │
  ▼
[Step 1] Pilih Paket (job_packages)
  │
  ▼
[Step 2] Isi Detail Loker (form existing)
  │
  ├─── Gratis → INSERT job_vacancy (status: pending_review)
  ▼
[Step 3] Bayar (jika berbayar) → INSERT transaction
  │
  ▼
Admin aktifkan
  → activated_at = NOW()
  → expires_at = NOW() + duration_days
  → status = 'active'

Lifecycle Loker Aktif:
  NOW() < expires_at          → tampil normal
  NOW() > expires_at          → tampil dengan badge "Kadaluarsa"
                                 kirim notifikasi ke alumni
  NOW() > expires_at + 30 hari → status = 'expired_hidden', hilang dari publik

Perpanjangan:
  Alumni klik "Perpanjang" di dashboard
  → pilih paket baru → bayar → admin aktifkan
  → expires_at = NOW() + new_duration_days
```

---

## Ekstraksi YouTube Thumbnail & Embed

```js
// Extract video ID dari berbagai format URL YouTube
function getYouTubeId(url) {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ]
  for (const p of patterns) {
    const m = url?.match(p)
    if (m) return m[1]
  }
  return null
}

// Thumbnail
function getThumbnail(videoUrl) {
  const ytId = getYouTubeId(videoUrl)
  if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
  return null // fallback ke cover_image_id atau placeholder
}

// Embed URL untuk modal
function getEmbedUrl(videoUrl) {
  const ytId = getYouTubeId(videoUrl)
  if (ytId) return `https://www.youtube.com/embed/${ytId}?autoplay=1`
  return videoUrl // non-YouTube: pakai <video> tag
}
```

---

## Komponen Baru yang Perlu Dibuat

| Komponen | Lokasi | Deskripsi |
|---|---|---|
| `PackageSelector` | `src/components/shared/PackageSelector.jsx` | Card grid pilih paket, reusable untuk podcast & loker |
| `PaymentStep` | `src/components/shared/PaymentStep.jsx` | Step konfirmasi transfer + upload bukti |
| `VideoModal` | `src/components/shared/VideoModal.jsx` | Modal embed YouTube/video, stop saat tutup |
| `PodcastCard` (baru) | `src/components/landing/PodcastSection.jsx` | Card dengan thumbnail video, klik buka VideoModal |
| `AdminPackageSettings` | `src/components/admin/AdminPackageSettings.jsx` | CRUD paket podcast & loker |
| `TransactionBadge` | `src/components/shared/TransactionBadge.jsx` | Badge status transaksi |

---

## Halaman yang Dimodifikasi

| Halaman | Perubahan |
|---|---|
| `AdminSettings.jsx` | Tambah tab "Paket Podcast" dan "Paket Loker" dengan CRUD |
| `AdminPodcast.jsx` | Tambah tab filter (Semua/Pending/Aktif/Ditolak), tombol Aktifkan/Tolak, lihat bukti bayar |
| `AdminJobs.jsx` | Sama seperti AdminPodcast + tampilkan expires_at |
| `AlumniPodcast.jsx` | Flow 3-step: Pilih Paket → Form → Bayar |
| `AlumniJobs.jsx` | Flow 3-step: Pilih Paket → Form → Bayar + tombol Perpanjang |
| `PodcastSection.jsx` | Card dengan thumbnail video, klik buka VideoModal |
| `PodcastPage.jsx` | Card dengan thumbnail video + VideoModal (sudah ada modal, perlu diupdate) |
| `supabase_schema.sql` | Tambah tabel baru + ALTER TABLE |

---

## RLS Policies (Tambahan)

```sql
-- podcast_packages & job_packages: public read, admin write
CREATE POLICY "Packages visible to all" ON podcast_packages FOR SELECT USING (true);
CREATE POLICY "Admin manage podcast packages" ON podcast_packages FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
-- (sama untuk job_packages)

-- transactions: user lihat milik sendiri, admin lihat semua
CREATE POLICY "Users see own transactions" ON transactions FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "Admin see all transactions" ON transactions FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Users insert own transactions" ON transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin update transactions" ON transactions FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
```

---

## Struktur Folder Akhir (hanya yang berubah)

```
client/src/
├── components/
│   ├── landing/
│   │   └── PodcastSection.jsx        ← dimodifikasi (thumbnail + VideoModal)
│   ├── shared/                        ← folder BARU
│   │   ├── PackageSelector.jsx
│   │   ├── PaymentStep.jsx
│   │   ├── VideoModal.jsx
│   │   └── TransactionBadge.jsx
│   └── admin/
│       └── AdminPackageSettings.jsx   ← BARU
├── pages/
│   ├── admin/
│   │   ├── AdminSettings.jsx          ← dimodifikasi
│   │   ├── AdminPodcast.jsx           ← dimodifikasi
│   │   └── AdminJobs.jsx              ← dimodifikasi
│   ├── alumni/
│   │   ├── AlumniPodcast.jsx          ← dimodifikasi
│   │   └── AlumniJobs.jsx             ← dimodifikasi
│   └── PodcastPage.jsx                ← dimodifikasi
```
