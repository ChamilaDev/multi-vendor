import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const rs = new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 })

/** LKR in whole rupees: 1290 → "Rs 1,290" */
export function formatRs(amount: number) {
  return `Rs ${rs.format(Math.round(amount))}`
}

/** "Kandy Spice Co." → "KS" */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}
