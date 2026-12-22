// target: slugify.js
// the original bug: accented letters dropped
export function slugify(t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }
