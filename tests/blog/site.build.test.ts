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

const postItems = (html: string) =>
  [...html.matchAll(/<li class="post-item">([\s\S]*?)<\/li>/g)].map((m) => m[1])

test("HOME-01 home shows tagline, link to /sobre and published posts newest first", () => {
  const html = read("index.html")
  assert.match(html, /Escrevo sobre engenharia de software, IA e a vida/)
  assert.match(html, /<a href="[^"]*sobre"[^>]*>Conheça minha trajetória<\/a>/)
  const items = postItems(html)
  assert.equal(items.length, 2)
  assert.match(items[0], /Segundo post de teste/)
  assert.match(items[1], /Primeiro post de teste/)
  const [first] = items
  assert.match(first, /<time datetime="2026-12-0[45]T[^"]*">0?5 de dez\. de 2026<\/time>/)
  assert.match(first, /Leitura de 1 min/)
  assert.match(first, /<a href="\.\/posts\/segundo-post">Segundo post de teste<\/a>/)
  assert.match(first, /Resumo do segundo post, sobre a vida\./)
  assert.match(first, /<a class="post-tag" href="\.\/tags\/vida">vida<\/a>/)
})

test("HOME-01 the post list renders only on the home page", () => {
  assert.doesNotMatch(read("posts/primeiro-post.html"), /class="post-list/)
  assert.doesNotMatch(read("tags/vida.html"), /class="post-list/)
})

const NAV_PT: [string, string][] = [
  ["Início", ""],
  ["Tecnologia", "tags/tecnologia"],
  ["Vida", "tags/vida"],
  ["Filosofia", "tags/filosofia"],
  ["Livros", "tags/livros"],
  ["Sobre", "sobre"],
]

test("NAV-01 every PT page has a header with site name, six links, search and theme toggle", () => {
  for (const [page, root] of [["index.html", "."], ["posts/primeiro-post.html", ".."], ["tags/vida.html", ".."]]) {
    const header = read(page).match(/<header>([\s\S]*?)<\/header>/)![1]
    assert.match(header, new RegExp(`class="page-title"[^>]*><a href="${root.replace(/\./g, "\\.")}">Emerson Dantas</a>`), page)
    const links = [...header.matchAll(/<nav class="site-nav[\s\S]*?<\/nav>/g)][0][0]
    for (const [label, target] of NAV_PT) {
      const href = target === "" ? root : `${root}/${target}`
      assert.ok(links.includes(`href="${href}"`) && links.includes(`>${label}</a>`), `${page}: ${label}`)
    }
    assert.match(header, /data-quartz-plugin="search"/, page)
    assert.match(header, /data-quartz-plugin="darkmode"/, page)
  }
})

test("NAV-02 each of the four PT tag pages exists and lists only its posts", () => {
  for (const tag of ["tecnologia", "vida", "filosofia", "livros"]) assert.ok(exists(`tags/${tag}.html`), tag)
  const tec = read("tags/tecnologia.html")
  assert.match(tec, /Primeiro post de teste/)
  assert.doesNotMatch(tec, /Segundo post de teste/)
  const vida = read("tags/vida.html")
  assert.match(vida, /Segundo post de teste/)
  assert.doesNotMatch(vida, /Primeiro post de teste/)
  for (const tag of ["filosofia", "livros"]) {
    const html = read(`tags/${tag}.html`)
    assert.doesNotMatch(html, /Primeiro post de teste|Segundo post de teste/, tag)
  }
})

test("SEARCH-01 the PT search index holds only PT pages", () => {
  const index = JSON.parse(read("static/contentIndex.json")) as Record<string, unknown>
  const slugs = Object.keys(index)
  assert.ok(slugs.includes("posts/primeiro-post") && slugs.includes("posts/segundo-post"))
  for (const slug of slugs) assert.ok(!slug.startsWith("en/"), slug)
  assert.ok(!JSON.stringify(index).includes("/en/"))
})

test("FEED-01 /index.xml lists only published PT posts", () => {
  const xml = read("index.xml")
  const links = [...xml.matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map((m) => m[1])
  assert.deepEqual(links.sort(), [
    "https://emersondantas.eti.br/posts/primeiro-post",
    "https://emersondantas.eti.br/posts/segundo-post",
  ])
})

test("POST-02 a post with linkedin shows the note at the end; a post without it does not", () => {
  const html = read("posts/primeiro-post.html")
  const article = html.indexOf("<article")
  const note = html.search(/<p class="linkedin-note[^"]*"[^>]*><a href="https:\/\/www\.linkedin\.com\/posts\/dantasemerson_teste-activity-1"[^>]*>Publicado originalmente no LinkedIn<\/a><\/p>/)
  assert.ok(note > article && article > 0)
  assert.doesNotMatch(read("posts/segundo-post.html"), /linkedin-note/)
})
