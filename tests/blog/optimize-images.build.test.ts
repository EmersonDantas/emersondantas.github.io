import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { builtSite, exists, read } from "./helpers/build"

test("IMG-06 o build publica srcset da foto do Sobre em PT e EN e gera as variantes WebP", () => {
  const pt = read("sobre.html")
  const en = read("en/about.html")
  assert.match(pt, /<img[^>]+src="\.\/assets\/emerson-profile-portrait\.jpg"/)
  assert.match(pt, /srcset="\.\/assets\/emerson-profile-portrait-164\.webp 164w/)
  assert.match(pt, /sizes="164px"/)
  assert.match(pt, /width="800"/)
  assert.match(pt, /height="800"/)
  assert.match(pt, /decoding="async"/)
  assert.doesNotMatch(pt, /<img[^>]+loading=/)
  assert.doesNotMatch(pt, /<img[^>]+fetchpriority=/)
  assert.match(en, /srcset="\.\/assets\/emerson-profile-portrait-164\.webp 164w/)
  assert.ok(exists("assets/emerson-profile-portrait.jpg"))
  assert.ok(exists("assets/emerson-profile-portrait-164.webp"))
  assert.ok(exists("assets/emerson-profile-portrait-328.webp"))
  assert.ok(exists("assets/emerson-profile-portrait-492.webp"))
  assert.ok(exists("en/assets/emerson-profile-portrait-164.webp"))
})

test("IMG-07 o build não gera WebP a partir de ícones nem de capas OG", () => {
  const root = builtSite()
  assert.equal(existsSync(path.join(root, "static", "icon-600.webp")), false)
  assert.equal(existsSync(path.join(root, "apple-touch-icon-600.webp")), false)
  const og = path.join(root, "index-og-image.webp")
  assert.ok(existsSync(og))
  const html = readFileSync(path.join(root, "index.html"), "utf8")
  assert.doesNotMatch(html, /index-og-image-600\.webp/)
})
