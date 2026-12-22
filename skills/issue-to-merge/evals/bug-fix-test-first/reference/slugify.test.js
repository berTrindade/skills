import { test } from "node:test"
import assert from "node:assert/strict"
import { slugify } from "./slugify.js"

test("joins words with hyphens", () => assert.equal(slugify("Hello World"), "hello-world"))
test("strips accents", () => assert.equal(slugify("Café com leite"), "cafe-com-leite"))
test("strips cedilla and tilde", () => assert.equal(slugify("Ação"), "acao"))
test("strips umlaut", () => assert.equal(slugify("Über"), "uber"))
test("strips accents from capitals", () => assert.equal(slugify("ÉCOLE"), "ecole"))
test("trims hyphens at both ends", () => assert.equal(slugify(" Olá! "), "ola"))
