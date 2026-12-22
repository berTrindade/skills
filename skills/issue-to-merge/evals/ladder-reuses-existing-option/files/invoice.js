import { formatDate } from "./format-date.js"

export function invoiceFooter(invoice) {
  return `Issued on ${formatDate(invoice.issuedAt)}`
}
