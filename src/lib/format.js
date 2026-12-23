const AR = 'ar-EG-u-nu-arab'
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
export const toArDigits = (v) => String(v).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)])

export function timeOf(ts) {
  const d = new Date(ts)
  return d.toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' })
}

export function dayKey(ts) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function sameDay(a, b) {
  return dayKey(a) === dayKey(b)
}

export function listTime(ts) {
  const d = new Date(ts)
  const n = new Date()
  if (sameDay(d, n)) return timeOf(ts)
  const y = new Date(n.getTime() - 86400000)
  if (sameDay(d, y)) return 'أمس'
  const diff = (n.getTime() - d.getTime()) / 86400000
  if (diff < 7) return d.toLocaleDateString(AR, { weekday: 'long' })
  return toArDigits(d.toLocaleDateString(AR, { day: 'numeric', month: 'long' }))
}

export function dateSeparator(ts) {
  const d = new Date(ts)
  const n = new Date()
  if (sameDay(d, n)) return 'اليوم'
  const y = new Date(n.getTime() - 86400000)
  if (sameDay(d, y)) return 'أمس'
  const diff = (n.getTime() - d.getTime()) / 86400000
  if (diff < 7) return toArDigits(d.toLocaleDateString(AR, { weekday: 'long', day: 'numeric', month: 'long' }))
  return toArDigits(d.toLocaleDateString(AR, { day: 'numeric', month: 'long', year: 'numeric' }))
}

export function presence(conv) {
  if (!conv) return ''
  if (conv.typing) return 'يكتب الآن…'
  if (conv.online) return 'متصل الآن'
  if (conv.lastSeen) return `آخر ظهور ${timeOf(conv.lastSeen)}`
  return 'آخر ظهور قريب'
}

export function duration(ms) {
  const total = Math.max(0, Math.round(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return toArDigits(`${m}:${String(s).padStart(2, '0')}`)
}

export function arNum(n) {
  return toArDigits(Number(n).toLocaleString('en-US'))
}
