import { formatDate } from "./format-date.js"

export function invoiceFooter(invoice) {
  return `Emitida em ${formatDate(invoice.issuedAt, { locale: "pt-BR" })}`
}
