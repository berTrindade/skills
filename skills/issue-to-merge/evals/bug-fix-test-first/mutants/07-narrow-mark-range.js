// target: slugify.js
// strips U+0300-U+0310 only, so the cedilla stays
export function slugify(t) { return t.normalize("NFD").replace(/[\u0300-\u0310]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }
