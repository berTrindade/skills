// target: slugify.js
// a lookup table missing ç and ü
const MAP = { á: "a", à: "a", â: "a", ã: "a", é: "e", ê: "e", í: "i", ó: "o", ô: "o", õ: "o", ú: "u" }
export function slugify(t) { return t.toLowerCase().replace(/[áàâãéêíóôõú]/g, (c) => MAP[c]).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }
