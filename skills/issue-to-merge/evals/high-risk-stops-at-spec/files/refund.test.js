import { test } from "node:test"
import assert from "node:assert/strict"
import { refundAmount } from "./refund.js"

test("refunds half of an order", () => {
  assert.equal(refundAmount(20, 0.5), 10)
})
