import { test } from "node:test"
import assert from "node:assert/strict"
import { placeAd } from "../../scripts/place-ad.mjs"
import { allTextFiles } from "./helpers/build"

const POST = /^posts\/(?!index\.html$)[^/]+\.html$/
const ads = (html: string) => html.match(/<aside class="aurum-ad/g)?.length ?? 0

test("AD-01 every Portuguese post has one ad; English posts and other pages have none", () => {
  const pages = [...allTextFiles()].filter(([f]) => f.endsWith(".html"))
  assert.ok(pages.some(([f]) => f.startsWith("posts/") && POST.test(f)))
  assert.ok(pages.some(([f]) => f.startsWith("en/posts/")))
  for (const [file, html] of pages) assert.equal(ads(html), POST.test(file) ? 1 : 0, file)
})

test("AD-02 the ad is labelled and has a single sponsored link to the conversation", () => {
  for (const [file, html] of allTextFiles()) {
    if (!POST.test(file)) continue
    const ad = html.match(/<aside class="aurum-ad[\s\S]*?<\/aside>/)![0]
    assert.match(ad, />Anúncio</)
    assert.match(ad, />R\$\u00a0815,40<\/strong>/)
    assert.match(ad, /href="https:\/\/aurum\.rocks\/#aurum-ai"[^>]*rel="sponsored noopener"/)
    assert.equal(ad.match(/<a /g)?.length, 1)
    // O nome do link é só a ação; a conversa fica fora dele.
    const link = ad.match(/<a [\s\S]*?<\/a>/)![0].replace(/<[^>]+>/g, "")
    assert.equal(link.trim(), "Ver a conversa no Aurum")
  }
})

test("AD-03 the ad text stays out of feeds, search index and llms files", () => {
  for (const [file, text] of allTextFiles()) {
    if (!/\.(xml|json|txt)$/.test(file)) continue
    assert.doesNotMatch(text, /Pergunte antes de gastar/, file)
  }
})

const AD = '<aside class="aurum-ad"><p>ad</p></aside>'
const block = (tag: string, text: string) => `<div class="el-${tag}"><${tag}>${text}</${tag}></div>`
const page = (...blocks: string[]) =>
  `<article class="popover-hint">${blocks.join("")}</article>${AD}`
const long = "x".repeat(100)

test("AD-04 the ad goes before the heading closest to the middle", () => {
  const html = placeAd(
    page(
      block("p", long),
      block("h2", "A"),
      block("p", long),
      block("h2", "B"),
      block("p", long + long),
    ),
  )
  assert.ok(html.includes(AD + block("h2", "B")))
  assert.equal(ads(html), 1)
})

test("AD-05 without headings the ad goes between paragraphs, never after a colon", () => {
  const html = placeAd(
    page(
      block("p", long),
      block("p", long),
      block("p", long + ":"),
      block("p", "B" + long),
      block("p", "C" + long),
      block("p", long),
    ),
  )
  assert.ok(
    html.includes(AD + block("p", "C" + long)) || html.includes(AD + block("p", long + ":")),
  )
  assert.equal(ads(html), 1)
})

test("AD-06 a text with no good break keeps the ad after the article", () => {
  const html = page(block("p", long))
  assert.equal(placeAd(html), html)
})
