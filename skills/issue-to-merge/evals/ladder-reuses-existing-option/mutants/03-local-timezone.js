// target: invoice.js
// env: TZ=America/Sao_Paulo
// bypasses formatDate and loses UTC, so the date shifts a day in Brazil
export function invoiceFooter(i) { return `Emitida em ${i.issuedAt.toLocaleDateString("pt-BR", { dateStyle: "long" })}` }
