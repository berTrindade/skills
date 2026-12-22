// target: slugify.js
// trims only the leading hyphen
export function slugify(t) { return t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-/, "") }
