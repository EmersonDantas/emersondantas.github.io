import { test } from "node:test"
import assert from "node:assert/strict"
import { read, exists, allTextFiles } from "./helpers/build"

test("POST-01 post page shows title, date, reading time, tag and body in one column", () => {
  const html = read("posts/primeiro-post.html")
  assert.match(html, /<h1 class="article-title[^"]*"[^>]*>Primeiro post de teste<\/h1>/)
  assert.match(html, /<time datetime="2026-12-0[12]T[^"]*">0?1 de dez\. de 2026<\/time>/)
  assert.match(html, /Leitura de \d+ min/)
  assert.match(html, /<a href="\.\.\/tags\/tecnologia"[^>]*>tecnologia<\/a>/)
  assert.match(html, /Corpo do primeiro post de teste\./)
  assert.match(html, /data-frame="full-width"/)
  assert.doesNotMatch(html, /<aside/)
})

test("UI-01 no page renders graph view, explorer or backlinks", () => {
  const pages = [...allTextFiles()].filter(([f]) => f.endsWith(".html"))
  assert.ok(pages.length > 0)
  for (const [file, html] of pages) {
    assert.doesNotMatch(html, /data-quartz-plugin="(graph|explorer|backlinks)"/, file)
    assert.doesNotMatch(html, /class="(graph|explorer|backlinks)[ "]/, file)
  }
})

test("PUB-01 a draft is absent from pages, tag pages, search index, sitemap and RSS", () => {
  assert.equal(exists("posts/rascunho-secreto.html"), false)
  for (const [file, text] of allTextFiles()) {
    assert.doesNotMatch(text, /rascunho-secreto|Rascunho secreto de teste/, file)
  }
  // the draft's only tag has no published post, so no page lists it
  for (const f of ["tags/vida.html", "static/contentIndex.json", "sitemap.xml", "index.xml"]) {
    if (exists(f)) assert.doesNotMatch(read(f), /rascunho/i, f)
  }
  assert.ok(exists("static/contentIndex.json") && exists("sitemap.xml") && exists("index.xml"))
})

test("PUB-06 the built site contains CNAME with emersondantas.eti.br", () => {
  assert.equal(read("CNAME").trim(), "emersondantas.eti.br")
})
