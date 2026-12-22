// target: slugify.js
// strips only the first mark, so a word with two accents keeps a hyphen
export function slugify(t) { return t.normalize("NFD").replace(/\p{M}/u, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }
