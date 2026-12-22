import { test } from "node:test"
import assert from "node:assert/strict"
import { invoiceFooter } from "./invoice.js"

test("footer shows the issue date", () => {
  assert.match(invoiceFooter({ issuedAt: new Date("2026-12-21") }), /December 21, 2026/)
})
