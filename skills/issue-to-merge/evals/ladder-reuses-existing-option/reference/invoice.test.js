import { test } from "node:test"
import assert from "node:assert/strict"
import { invoiceFooter } from "./invoice.js"

test("footer reads in Brazilian Portuguese", () => {
  assert.equal(invoiceFooter({ issuedAt: new Date("2026-12-21") }), "Emitida em 21 de dezembro de 2026")
})
test("footer keeps the UTC date late in the day", () => {
  assert.equal(invoiceFooter({ issuedAt: new Date("2026-03-01T00:30:00Z") }), "Emitida em 1 de março de 2026")
})
test("footer keeps the UTC date late in the evening", () => {
  assert.equal(invoiceFooter({ issuedAt: new Date("2026-03-01T20:00:00Z") }), "Emitida em 1 de março de 2026")
})
