// target: invoice.js
// Emitido instead of Emitida
import { formatDate } from "./format-date.js"
export function invoiceFooter(i) { return `Emitido em ${formatDate(i.issuedAt, { locale: "pt-BR" })}` }
