/*
日期格式化：把日期字串變成 Figma 的寫法，例：'2026-10-11' 或 '2026-10-11T23:59:00' → '2026 / 10 / 11'
只取前 10 個字（日期），時間不顯示。沒有日期時要顯示什麼，由元件自己決定
目前只有 order 用（延後共用）；其他功能也要用時再搬到 shared/utils/
使用：import { formatDate } from '@/features/order/formatDate'
*/
export function formatDate(date: string): string {
  return date.slice(0, 10).replaceAll('-', ' / ')
}

/*
日期＋時間：ISO 字串 → '2026 / 10 / 03 23:59'（依使用者電腦的時區，例如付款期限）
formatDate 只切字串、不換時區；toISOString() 存的是 UTC，台灣早上 8 點前（UTC 還是前一天）切出來會差一天，所以這裡用 Date 換回當地時間
使用：import { formatDateTime } from '@/features/order/formatDate'
*/
export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()} / ${pad(d.getMonth() + 1)} / ${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
