/**
 * Utility functions untuk lifecycle loker (expiry, status display, dll.)
 */

/**
 * Hitung sisa hari dari sekarang ke tanggal tertentu.
 * Return negatif jika sudah lewat.
 */
export function getDaysLeft(expiresAt) {
  if (!expiresAt) return null
  return Math.ceil((new Date(expiresAt) - Date.now()) / 86400000)
}

/**
 * Cek apakah loker sudah expired
 */
export function isExpired(expiresAt) {
  if (!expiresAt) return false
  return new Date(expiresAt) < new Date()
}

/**
 * Cek apakah loker harus disembunyikan (expired > 30 hari)
 */
export function shouldHide(job) {
  if (job.status === 'expired_hidden') return true
  if (!job.expires_at) return false
  const daysSinceExpiry = Math.floor((Date.now() - new Date(job.expires_at)) / 86400000)
  return daysSinceExpiry > 30
}

/**
 * Kembalikan status display untuk card loker.
 * Menggabungkan status DB dengan kalkulasi expires_at.
 *
 * Return: { label, className, isExpired, daysLeft }
 */
export function getJobDisplayStatus(job) {
  if (!job) return null

  const daysLeft = getDaysLeft(job.expires_at)

  // Jika sudah melewati expired + 30 hari → tersembunyi
  if (shouldHide(job)) {
    return { label: 'Dihapus', className: 'bg-gray-200 text-gray-500', isExpired: true, daysLeft }
  }

  switch (job.status) {
    case 'active':
      if (job.expires_at && daysLeft <= 0) {
        return { label: 'Kadaluarsa', className: 'bg-red-100 text-red-600', isExpired: true, daysLeft }
      }
      if (job.expires_at && daysLeft <= 7) {
        return { label: `Berakhir ${daysLeft} hari lagi`, className: 'bg-orange-100 text-orange-600', isExpired: false, daysLeft }
      }
      return { label: 'Aktif', className: 'bg-green-100 text-green-700', isExpired: false, daysLeft }

    case 'expired':
      return { label: 'Kadaluarsa', className: 'bg-red-100 text-red-600', isExpired: true, daysLeft }

    case 'expired_hidden':
      return { label: 'Dihapus (Kadaluarsa)', className: 'bg-gray-200 text-gray-500', isExpired: true, daysLeft }

    case 'pending_review':
      return { label: 'Menunggu Review', className: 'bg-yellow-100 text-yellow-700', isExpired: false, daysLeft }

    case 'pending_payment':
      return { label: 'Menunggu Pembayaran', className: 'bg-orange-100 text-orange-700', isExpired: false, daysLeft }

    case 'rejected':
      return { label: 'Ditolak', className: 'bg-red-100 text-red-700', isExpired: false, daysLeft }

    case 'closed':
      return { label: 'Ditutup', className: 'bg-gray-100 text-gray-500', isExpired: false, daysLeft }

    default:
      return { label: job.status || '-', className: 'bg-gray-100 text-gray-500', isExpired: false, daysLeft }
  }
}

/**
 * Format expires_at menjadi string "Berakhir dd MMM yyyy"
 */
export function formatExpiry(expiresAt) {
  if (!expiresAt) return null
  return new Date(expiresAt).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}
