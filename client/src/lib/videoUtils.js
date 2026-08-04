/**
 * Utility functions untuk ekstraksi YouTube video ID, thumbnail, dan embed URL.
 * Mendukung berbagai format URL YouTube serta fallback untuk non-YouTube.
 */

/**
 * Extract YouTube video ID dari berbagai format URL:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 */
export function getYouTubeId(url) {
  if (!url) return null
  const patterns = [
    /[?&]v=([^&#]+)/,
    /youtu\.be\/([^?#]+)/,
    /youtube\.com\/embed\/([^?#]+)/,
    /youtube\.com\/shorts\/([^?#]+)/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

/**
 * Kembalikan URL thumbnail YouTube (hqdefault).
 * Return null jika bukan YouTube — komponen bisa fallback ke cover_image_id.
 */
export function getThumbnailUrl(videoUrl) {
  const ytId = getYouTubeId(videoUrl)
  if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
  return null
}

/**
 * Kembalikan embed URL untuk dipakai di <iframe>.
 * YouTube: tambah autoplay=1 & rel=0.
 * Non-YouTube: return URL aslinya (pakai <video> tag di komponen).
 */
export function getEmbedUrl(videoUrl) {
  const ytId = getYouTubeId(videoUrl)
  if (ytId) return `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`
  return videoUrl || null
}

/**
 * Cek apakah URL adalah YouTube
 */
export function isYouTubeUrl(url) {
  return !!getYouTubeId(url)
}
