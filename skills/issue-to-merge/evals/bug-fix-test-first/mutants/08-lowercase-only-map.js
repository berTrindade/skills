// target: slugify.js
// maps lowercase accents before lowercasing, so É is dropped
export function slugify(t) { return t.replace(/[éèê]/g, "e").replace(/[áàâã]/g, "a").replace(/ç/g, "c").replace(/[óôõ]/g, "o").replace(/[úü]/g, "u").replace(/í/g, "i").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }
