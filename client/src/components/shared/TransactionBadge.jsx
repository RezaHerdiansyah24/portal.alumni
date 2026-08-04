/**
 * TransactionBadge — Badge status untuk transaksi & status konten podcast/loker.
 *
 * Props:
 *   status  : string — status dari transaksi atau konten
 *   size    : 'sm' | 'md' (default: 'md')
 */

const STATUS_MAP = {
  // Status konten
  active:           { label: 'Aktif',              className: 'bg-green-100 text-green-700' },
  pending_review:   { label: 'Menunggu Review',     className: 'bg-yellow-100 text-yellow-700' },
  pending_payment:  { label: 'Menunggu Pembayaran', className: 'bg-orange-100 text-orange-700' },
  rejected:         { label: 'Ditolak',             className: 'bg-red-100 text-red-700' },
  draft:            { label: 'Draft',               className: 'bg-gray-100 text-gray-600' },
  closed:           { label: 'Tutup',               className: 'bg-gray-100 text-gray-500' },
  expired:          { label: 'Kadaluarsa',          className: 'bg-red-100 text-red-600' },
  expired_hidden:   { label: 'Dihapus (Kadaluarsa)','className': 'bg-gray-200 text-gray-500' },

  // Status transaksi/pembayaran
  pending:          { label: 'Menunggu',            className: 'bg-yellow-100 text-yellow-700' },
  paid:             { label: 'Lunas',               className: 'bg-green-100 text-green-700' },
  failed:           { label: 'Gagal',               className: 'bg-red-100 text-red-700' },
  refunded:         { label: 'Dikembalikan',        className: 'bg-blue-100 text-blue-700' },

  // Fallback
  published:        { label: 'Published',           className: 'bg-green-100 text-green-700' },
}

export default function TransactionBadge({ status, size = 'md' }) {
  const map   = STATUS_MAP[status] || { label: status || '-', className: 'bg-gray-100 text-gray-500' }
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClass} ${map.className}`}>
      {map.label}
    </span>
  )
}
