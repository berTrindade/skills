// target: invoice.js
// Portuguese date, English prefix
import { formatDate } from "./format-date.js"
export function invoiceFooter(i) { return `Issued on ${formatDate(i.issuedAt, { locale: "pt-BR" })}` }
