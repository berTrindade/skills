// Amount refunded to the customer's card, in currency units.
export function refundAmount(paid, fraction) {
  return Math.trunc(paid * fraction * 100) / 100
}
