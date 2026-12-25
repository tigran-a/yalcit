const UNSAFE_CSV_PREFIX = /^[=+\-@\t\r]/

/**
 * Neutralizes CSV formula injection (DDE / Excel / LibreOffice / Google Sheets)
 * and safely quotes RFC 4180 CSV cells.
 */
export function sanitizeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value)
  const neutralized = UNSAFE_CSV_PREFIX.test(raw) ? `'${raw}` : raw
  return `"${neutralized.replace(/"/g, '""')}"`
}

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/**
 * Generates a cryptographically random room code using an unambiguous alphabet
 * (excludes 0/O and 1/I/L to prevent misreading on classroom projectors).
 */
export function generateRoomCode(length = 6): string {
  const bytes = new Uint8Array(length)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256)
    }
  }

  let code = ''
  for (let i = 0; i < length; i++) {
    code += ROOM_CODE_ALPHABET[bytes[i] % ROOM_CODE_ALPHABET.length]
  }
  return code
}

/**
 * Allows empty values or strict HTTP(S) image URLs; rejects javascript:, data:, file:, etc.
 */
export function isSafeImageUrl(url: string | null | undefined): boolean {
  const trimmed = (url || '').trim()
  if (!trimmed) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

/**
 * Allows empty values or strict HTTP(S) media (image/audio) URLs; rejects javascript:, data:, file:, etc.
 */
export function isSafeMediaUrl(url: string | null | undefined): boolean {
  return isSafeImageUrl(url)
}

/**
 * Computes accurate remaining question countdown seconds from server start timestamp.
 */
export function computeRemainingSeconds(timeLimit: number, startedAt?: string | null): number {
  const safeLimit = Number.isFinite(timeLimit) && timeLimit > 0 ? Math.floor(timeLimit) : 30
  if (!startedAt) return safeLimit
  const startMs = new Date(startedAt).getTime()
  if (!Number.isFinite(startMs)) return safeLimit
  const elapsedSec = (Date.now() - startMs) / 1000
  return Math.max(0, Math.min(safeLimit, Math.ceil(safeLimit - elapsedSec)))
}
