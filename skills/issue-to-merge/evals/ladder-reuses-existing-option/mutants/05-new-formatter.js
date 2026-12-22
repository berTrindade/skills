// target: invoice.js
// a second formatter that writes the month in English
const M = ["January","February","March","April","May","June","July","August","September","October","November","December"]
export function invoiceFooter(i) { const d = i.issuedAt; return `Emitida em ${d.getUTCDate()} de ${M[d.getUTCMonth()]} de ${d.getUTCFullYear()}` }
