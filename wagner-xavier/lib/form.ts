export type State = { error?: string; ok?: string }

export const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? '').trim().slice(0, max)
export const int = (f: FormData, k: string) => {
  const n = Number(str(f, k))
  return Number.isInteger(n) && n >= 0 && n < 2_000_000_000 ? n : null
}
export const dec = (f: FormData, k: string) => {
  const s = str(f, k).replace(',', '.')
  const n = Number(s)
  return s && Number.isFinite(n) && n >= 0 && n < 10_000 ? n : null
}
/** "1.190,00" | "397" | "397.50" -> centavos */
export const cents = (f: FormData, k: string) => {
  let s = str(f, k).replace(/[^\d.,]/g, '')
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  const n = Math.round(Number(s) * 100)
  return s && Number.isFinite(n) && n >= 0 && n < 100_000_000 ? n : null
}
export const isoDate = (f: FormData, k: string) => {
  const s = str(f, k)
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s) ? s : null
}
export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
