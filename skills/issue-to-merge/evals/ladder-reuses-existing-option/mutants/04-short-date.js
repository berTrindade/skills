// target: invoice.js
// numeric date instead of the long one
export function invoiceFooter(i) { return `Emitida em ${new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(i.issuedAt)}` }
