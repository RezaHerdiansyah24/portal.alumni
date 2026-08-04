/**
 * Notification utility — semua logika kirim notifikasi terpusat di sini.
 * Gunakan: import { notify, notifyAdmins, notifySuperAdmins } from '../../lib/notifications'
 */
import { supabase } from './supabase'

// ── Low-level: insert satu notifikasi ──────────────────────────────────────
export async function notify({ userId, title, body, type = 'info', link }) {
  if (!userId) return
  const { error } = await supabase.from('notifications').insert({
    user_id: userId,
    title,
    body,
    type,
    link,
  })
  if (error) console.warn('[notify] error:', error.message)
}

// ── Kirim ke semua admin ────────────────────────────────────────────────────
export async function notifyAdmins({ title, body, type = 'info', link }) {
  const { data: admins } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'admin')
  if (!admins?.length) return
  await supabase.from('notifications').insert(
    admins.map(a => ({ user_id: a.id, title, body, type, link }))
  )
}

// ── Kirim ke semua super admin ──────────────────────────────────────────────
export async function notifySuperAdmins({ title, body, type = 'info', link }) {
  const { data: supers } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'super_admin')
  if (!supers?.length) return
  await supabase.from('notifications').insert(
    supers.map(s => ({ user_id: s.id, title, body, type, link }))
  )
}

// ── Kirim ke admin DAN super admin sekaligus ────────────────────────────────
export async function notifyAdminAndSuper({ title, body, type = 'info', link }) {
  const { data: targets } = await supabase
    .from('profiles')
    .select('id')
    .in('role', ['admin', 'super_admin'])
  if (!targets?.length) return
  await supabase.from('notifications').insert(
    targets.map(t => ({ user_id: t.id, title, body, type, link }))
  )
}

// ── Preset: alumni baru mendaftar ───────────────────────────────────────────
export async function notifyNewAlumni({ alumniName }) {
  await notifyAdmins({
    title: 'Alumni Baru Mendaftar',
    body: `${alumniName} baru saja mendaftarkan diri sebagai alumni.`,
    type: 'info',
    link: '/admin/alumni',
  })
  await notifySuperAdmins({
    title: 'Alumni Baru Mendaftar',
    body: `${alumniName} baru saja mendaftarkan diri sebagai alumni.`,
    type: 'info',
    link: '/super-admin/users',
  })
}

// ── Preset: pengajuan bisnis baru ───────────────────────────────────────────
export async function notifyNewBusiness({ alumniName, businessName }) {
  await notifyAdmins({
    title: 'Pengajuan Bisnis Baru',
    body: `${alumniName} mengajukan bisnis "${businessName}" untuk ditinjau.`,
    type: 'warning',
    link: '/admin/business',
  })
}

// ── Preset: pengajuan loker baru ────────────────────────────────────────────
export async function notifyNewJob({ alumniName, jobTitle }) {
  await notifyAdmins({
    title: 'Pengajuan Lowongan Baru',
    body: `${alumniName} mengajukan lowongan "${jobTitle}" untuk ditinjau.`,
    type: 'warning',
    link: '/admin/jobs',
  })
}

// ── Preset: pengajuan podcast baru ─────────────────────────────────────────
export async function notifyNewPodcast({ alumniName, podcastTitle }) {
  await notifyAdmins({
    title: 'Pengajuan Podcast Baru',
    body: `${alumniName} mengajukan podcast "${podcastTitle}" untuk ditinjau.`,
    type: 'warning',
    link: '/admin/podcast',
  })
}

// ── Preset: pengajuan testimonial baru ─────────────────────────────────────
export async function notifyNewTestimonial({ alumniName }) {
  await notifyAdmins({
    title: 'Testimonial Baru Menunggu Review',
    body: `${alumniName} mengirimkan testimonial baru.`,
    type: 'warning',
    link: '/admin/testimonials',
  })
}

// ── Preset: pengajuan mentor baru ──────────────────────────────────────────
export async function notifyNewMentor({ alumniName }) {
  await notifyAdmins({
    title: 'Pengajuan Mentor Baru',
    body: `${alumniName} mendaftar sebagai mentor dan menunggu persetujuan.`,
    type: 'warning',
    link: '/admin/mentoring',
  })
}

// ── Preset: pengajuan forum baru ───────────────────────────────────────────
export async function notifyNewForumPost({ alumniName, postTitle }) {
  await notifyAdmins({
    title: 'Postingan Forum Menunggu Review',
    body: `${alumniName} membuat postingan "${postTitle}".`,
    type: 'warning',
    link: '/admin/forum',
  })
}

// ── Preset: transaksi / pembayaran masuk (super admin) ─────────────────────
export async function notifyNewPayment({ alumniName, amount, type }) {
  const typeLabel = type === 'job' ? 'Lowongan' : 'Podcast'
  await notifySuperAdmins({
    title: 'Pembayaran Masuk',
    body: `${alumniName} melakukan pembayaran ${typeLabel} sebesar Rp ${Number(amount).toLocaleString('id-ID')}.`,
    type: 'success',
    link: '/super-admin/revenue',
  })
}

// ── Preset: pengajuan alumni disetujui/ditolak ─────────────────────────────
export async function notifyApproval({ userId, contentType, contentTitle, approved, rejectionReason }) {
  const labels = {
    business:    'Bisnis',
    job:         'Lowongan Kerja',
    podcast:     'Podcast',
    testimonial: 'Testimonial',
    mentor:      'Profil Mentor',
    forum:       'Postingan Forum',
  }
  const label = labels[contentType] || contentType

  if (approved) {
    await notify({
      userId,
      title: `${label} Disetujui ✓`,
      body: contentTitle
        ? `"${contentTitle}" Anda telah disetujui dan kini tampil di portal.`
        : `${label} Anda telah disetujui dan kini tampil di portal.`,
      type: 'success',
      link: contentType === 'business' ? '/alumni/business'
          : contentType === 'job'      ? '/alumni/jobs'
          : contentType === 'podcast'  ? '/alumni/podcast'
          : contentType === 'mentor'   ? '/alumni/mentoring'
          : contentType === 'forum'    ? '/alumni/forum'
          : null,
    })
  } else {
    await notify({
      userId,
      title: `${label} Ditolak`,
      body: rejectionReason
        ? `"${contentTitle || label}" ditolak: ${rejectionReason}`
        : `"${contentTitle || label}" Anda tidak disetujui oleh admin.`,
      type: 'error',
      link: contentType === 'business' ? '/alumni/business'
          : contentType === 'job'      ? '/alumni/jobs'
          : contentType === 'podcast'  ? '/alumni/podcast'
          : contentType === 'mentor'   ? '/alumni/mentoring'
          : contentType === 'forum'    ? '/alumni/forum'
          : null,
    })
  }
}

// ── Preset: ada komentar di forum post milik alumni ────────────────────────
export async function notifyForumComment({ postOwnerId, commenterName, postTitle, postId }) {
  await notify({
    userId: postOwnerId,
    title: 'Komentar Baru di Postingan Anda',
    body: `${commenterName} mengomentari "${postTitle}".`,
    type: 'info',
    link: '/alumni/forum',
  })
}

// ── Preset: berita baru diterbitkan (semua alumni) ──────────────────────────
export async function notifyNewNews({ newsTitle, newsId }) {
  // Kirim ke semua alumni
  const { data: alumni } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'alumni')
  if (!alumni?.length) return
  // Insert batch, pecah per 100 agar tidak timeout
  const BATCH = 100
  for (let i = 0; i < alumni.length; i += BATCH) {
    const chunk = alumni.slice(i, i + BATCH)
    await supabase.from('notifications').insert(
      chunk.map(a => ({
        user_id: a.id,
        title: 'Berita Terbaru',
        body: `Berita baru telah diterbitkan: "${newsTitle}"`,
        type: 'info',
        link: '/alumni/news',
      }))
    )
  }
}
