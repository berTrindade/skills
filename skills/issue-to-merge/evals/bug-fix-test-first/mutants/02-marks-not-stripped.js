// target: slugify.js
// decomposes but leaves the marks, which become hyphens
export function slugify(t) { return t.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }
