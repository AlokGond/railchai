export const money = (value: number) => `₹${value.toLocaleString('en-IN')}`

export function timeAgo(timestamp: number, now = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000))
  if (seconds < 45) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours < 24) return rest === 0 ? `${hours} hr ago` : `${hours} hr ${rest} min ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

export function clockTime(timestamp: number): string {
  const date = new Date(timestamp)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export function maskPhone(phone: string): string {
  const clean = phone.replace(/\s/g, '')
  if (clean.length < 4) return '••••'
  return `${clean.slice(0, 2)}•••••${clean.slice(-3)}`
}

export function minutesSince(timestamp: number, now = Date.now()): number {
  return Math.max(0, Math.round((now - timestamp) / 60000))
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`
}
