// target: invoice.js
// the original footer
import { formatDate } from "./format-date.js"
export function invoiceFooter(i) { return `Issued on ${formatDate(i.issuedAt)}` }
