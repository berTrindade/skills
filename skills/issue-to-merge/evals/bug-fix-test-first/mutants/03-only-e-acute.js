// target: slugify.js
// handles é only
export function slugify(t) { return t.replace(/é/g, "e").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }
