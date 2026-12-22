// target: invoice.js
// env: TZ=Asia/Tokyo
// loses UTC; right at midnight UTC, wrong later in the day east of UTC
export function invoiceFooter(i) { return `Emitida em ${i.issuedAt.toLocaleDateString("pt-BR", { dateStyle: "long" })}` }
