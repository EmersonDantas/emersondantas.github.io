import { test } from "node:test"
import assert from "node:assert/strict"
import { tagTexts } from "../../scripts/tag-texts.mjs"
import { allTextFiles, read } from "./helpers/build"

const count = (html: string) => html.match(/<div class="page-listing"><p>([^<]*)/)?.[1]

test("TAG-01 a tag without posts says so in the language of the page", () => {
  assert.equal(count(read("tags/filosofia.html")), "Ainda não há posts sobre este tema.")
  assert.equal(count(read("en/tags/life.html")), "No posts on this topic yet.")
  assert.equal(count(read("tags/vida.html")), "1 item com esta tag.")
})

test("TAG-02 counts above one use the right plural in Portuguese", () => {
  const listing = (text: string) => `<div class="page-listing"><p>${text}</p>`
  assert.equal(count(tagTexts(listing("16 items com esta tag."))), "16 itens com esta tag.")
  assert.equal(count(tagTexts(listing("10 items com esta tag."))), "10 itens com esta tag.")
  assert.equal(count(tagTexts(listing("10 items with this tag."))), "10 items with this tag.")
})

test("TAG-03 the column of tag pages keeps its full width when there is little text", () => {
  const css = [...allTextFiles()].filter(([f]) => /bundle\/site-.*\.css$/.test(f)).map(([, c]) => c)
  const rule = /body\[data-slug\^=['"]?tags\\?\/['"]?\][^{}]*main\.center\s*\{\s*width:\s*100%/
  assert.ok(css.some((c) => rule.test(c)))
  assert.match(read("tags/filosofia.html"), /<body[^>]*data-slug="tags\/filosofia"/)
  assert.match(read("en/tags/life.html"), /<body[^>]*data-slug="tags\/life"/)
})
