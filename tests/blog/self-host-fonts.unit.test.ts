import { test } from "node:test"
import assert from "node:assert/strict"
import {
  fontFaceCss,
  fontHeadTags,
  publishedFonts,
  rewriteHtml,
} from "../../scripts/self-host-fonts.mjs"

test("self-hosted font CSS keeps swap, absolute URLs and the two critical preloads", () => {
  const fonts = publishedFonts()
  const css = fontFaceCss(fonts)
  const head = fontHeadTags(fonts)
  assert.equal(fonts.length, 7)
  assert.match(css, /font-display:swap/)
  assert.match(css, /url\("\/static\/fonts\/newsreader-latin\.[0-9a-f]{8}\.woff2"\)/)
  assert.match(css, /url\("\/static\/fonts\/source-serif-4-latin\.[0-9a-f]{8}\.woff2"\)/)
  assert.match(css, /font-family:"Source Serif 4";font-style:italic/)
  assert.equal([...head.matchAll(/rel="preload"/g)].length, 2)
  assert.match(head, /<style data-persist>/)
  assert.match(head, /crossorigin data-persist/)
})

test("rewriteHtml drops Google Fonts tags and keeps an existing inline face block", () => {
  const html =
    '<html><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous"/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader&amp;display=swap"/></head></html>'
  const rewritten = rewriteHtml(
    html,
    '<style data-persist>@font-face{font-family:"Newsreader";src:url("/static/fonts/x.woff2")}</style>',
  )
  assert.doesNotMatch(rewritten, /fonts\.googleapis\.com|fonts\.gstatic\.com/)
  assert.match(rewritten, /<style data-persist>/)
  assert.equal(rewriteHtml(rewritten, "SHOULD_NOT_APPEAR"), rewritten)
})
