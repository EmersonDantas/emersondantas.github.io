import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { ogImageVersion } from "../../scripts/og-image-version.mjs"
import { read, exists, allTextFiles, builtSite, buildSite, testContentRoot } from "./helpers/build"

test("POST-01 post page shows title, date, reading time, tag and body in one column", () => {
  const html = read("posts/primeiro-post.html")
  assert.match(html, /<h1 class="article-title[^"]*"[^>]*>Primeiro post de teste<\/h1>/)
  assert.match(html, /<time datetime="2026-12-0[12]T[^"]*">0?1 de dez\. de 2026<\/time>/)
  assert.match(html, /Leitura de \d+ min/)
  assert.match(html, /<a href="\.\.\/tags\/tecnologia"[^>]*>tecnologia<\/a>/)
  assert.match(html, /Corpo do primeiro post de teste\./)
  assert.match(html, /data-frame="full-width"/)
  // O único bloco lateral permitido é o anúncio do Aurum.
  assert.doesNotMatch(html, /<aside(?! class="aurum-ad)/)
})

test("UI-04 the fonts plugin quotes Source Serif 4 so body text can use it", () => {
  const fontsCss = [...allTextFiles()]
    .filter(([file, css]) => file.endsWith(".css") && css.includes("quartz-fonts"))
    .map(([, css]) => css)
  assert.ok(fontsCss.length > 0, "built site is missing the fonts plugin stylesheet")
  for (const css of fontsCss) {
    assert.match(css, /--bodyFont:\s*"Source Serif 4"/)
    assert.doesNotMatch(css, /--bodyFont:\s*Source Serif 4/)
    assert.match(css, /--headerFont:\s*"?Newsreader"?/)
    assert.match(css, /--codeFont:\s*"IBM Plex Mono"/)
  }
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
  for (const f of [
    "tags/vida.html",
    "static/contentIndex.json",
    "sitemap.xml",
    "index.xml",
    "llms.txt",
    "en/llms.txt",
  ]) {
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
  assert.match(
    html,
    /Escrevo sobre engenharia de software, IA, livros e a vida que acontece entre um deploy e outro\./,
  )
  assert.match(html, /<a href="[^"]*sobre"[^>]*>Conheça minha trajetória<\/a>/)
  const items = postItems(html)
  assert.equal(items.length, 3)
  assert.match(items[0], /Segundo post de teste/)
  assert.match(items[1], /Primeiro post de teste/)
  assert.match(items[2], /Lição de teste sobre a brevidade/)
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
  for (const [page, root] of [
    ["index.html", "."],
    ["posts/primeiro-post.html", ".."],
    ["tags/vida.html", ".."],
  ]) {
    const header = read(page).match(/<header>([\s\S]*?)<\/header>/)![1]
    assert.match(
      header,
      new RegExp(
        `class="page-title"[^>]*><a href="${root.replace(/\./g, "\\.")}">Emerson Dantas</a>`,
      ),
      page,
    )
    const links = [...header.matchAll(/<nav class="site-nav[\s\S]*?<\/nav>/g)][0][0]
    for (const [label, target] of NAV_PT) {
      const href = target === "" ? root : `${root}/${target}`
      assert.ok(
        links.includes(`href="${href}"`) && links.includes(`>${label}</a>`),
        `${page}: ${label}`,
      )
    }
    assert.match(header, /data-quartz-plugin="search"/, page)
    assert.match(header, /data-quartz-plugin="darkmode"/, page)
  }
})

// A tag with child tags is emitted as tags/<tag>/index.html; a tag without them stays tags/<tag>.html.
const tagPagePath = (prefix: string, tag: string) => {
  const flat = `${prefix}tags/${tag}.html`
  return exists(flat) ? flat : `${prefix}tags/${tag}/index.html`
}

test("NAV-02 each of the four PT tag pages exists and lists only its posts", () => {
  for (const tag of ["tecnologia", "vida", "filosofia", "livros"])
    assert.ok(exists(tagPagePath("", tag)), tag)
  const tec = read(tagPagePath("", "tecnologia"))
  assert.match(tec, /Primeiro post de teste/)
  assert.doesNotMatch(tec, /Segundo post de teste/)
  const vida = read(tagPagePath("", "vida"))
  assert.match(vida, /Segundo post de teste/)
  assert.doesNotMatch(vida, /Primeiro post de teste/)
  for (const tag of ["filosofia", "livros"]) {
    const html = read(tagPagePath("", tag))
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
    "https://emersondantas.eti.br/posts/licao-de-teste",
    "https://emersondantas.eti.br/posts/primeiro-post",
    "https://emersondantas.eti.br/posts/segundo-post",
  ])
})

test("POST-02 a post with linkedin shows the note at the end; a post without it does not", () => {
  const html = read("posts/primeiro-post.html")
  const article = html.indexOf("<article")
  const note = html.search(
    /<p class="linkedin-note[^"]*"[^>]*><a href="https:\/\/www\.linkedin\.com\/posts\/dantasemerson_teste-activity-1"[^>]*>Publicado originalmente no LinkedIn<\/a><\/p>/,
  )
  assert.ok(note > article && article > 0)
  assert.doesNotMatch(read("posts/segundo-post.html"), /linkedin-note/)
})

const ROLES: [string, string, string][] = [
  ["Mai 2026 - atual", "Senior Backend Software Engineer", "Banco Inter, via act digital"],
  ["Out 2025 - Abr 2026", "Engenheiro de Software Full Stack Sênior", "Asaas"],
  ["Ago 2022 - Set 2025", "Engenheiro de Software Pleno", "Strada"],
  ["Ago 2023 - Mar 2024", "Arquiteto e Engenheiro de Software", "Seu Stand"],
  ["Mar 2022 - Ago 2022", "Líder Técnico", "Phoebus Tecnologia"],
  ["Dez 2021 - Jul 2022", "Desenvolvedor Full Stack", "Shaders Design"],
  ["Ago 2021 - Mar 2022", "Engenheiro de Software Pleno II", "Phoebus Tecnologia"],
  ["Jan 2021 - Ago 2021", "Engenheiro de Software Júnior IV", "Phoebus Tecnologia"],
  ["Ago 2020 - Jan 2021", "Desenvolvedor Backend Java, Trainee Pleno", "Phoebus Tecnologia"],
  ["Fev 2020 - Mai 2021", "Desenvolvedor Full Stack e Líder de Equipe", "myfastsurvey.com.br"],
  [
    "Dez 2019 - Ago 2020",
    "Desenvolvedor Full Stack, Angular e Spring",
    "ayty.org, laboratório de pesquisa da UFPB",
  ],
  ["Mar 2019 - Dez 2019", "Diretor de Projetos", "Eagle Soluções Digitais, empresa júnior da UFPB"],
  [
    "Dez 2018 - Mar 2019",
    "Desenvolvedor Full Stack",
    "Eagle Soluções Digitais, empresa júnior da UFPB",
  ],
  ["Dez 2018 - Dez 2019", "Desenvolvedor e Pesquisador", "Projeto Apps4Society, UFPB"],
  ["Mar 2019 - Nov 2019", "Tutor Java", "UFPB, Campus IV"],
  ["Mar 2018 - Nov 2018", "Monitor Python", "UFPB, Campus IV"],
]

const cells = (row: string) =>
  [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim())

test("ABOUT-01 /sobre shows photo, first-person narrative, timeline of every position and education", () => {
  const html = read("sobre.html")
  assert.match(
    html,
    /<img[^>]+src="\.\/assets\/emerson-profile-portrait\.jpg"[^>]*alt="Emerson Dantas"|<img[^>]+alt="Emerson Dantas"[^>]+src="\.\/assets\/emerson-profile-portrait\.jpg"/,
  )
  assert.ok(exists("assets/emerson-profile-portrait.jpg"))
  assert.match(html, /Sou Emerson Dantas, engenheiro de software sênior e arquiteto de soluções\./)
  const rows = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
    .map((m) => cells(m[1]))
    .filter((c) => c.length === 3)
  assert.deepEqual(rows, ROLES)
  assert.match(html, /MBA em Arquitetura de Software e Soluções, XP Educação/)
  assert.match(
    html,
    /Bacharelado em Sistemas de Informação, Universidade Federal da Paraíba \(UFPB\)/,
  )
})

test("ABOUT-02 /sobre links to the PDF, LinkedIn and GitHub", () => {
  const html = read("sobre.html")
  assert.match(
    html,
    /<a href="\.\/download\/curriculo_emerson_ruan_dantas_silva\.pdf"[^>]*>Baixar currículo \(PDF\)<\/a>/,
  )
  assert.match(
    html,
    /<a href="https:\/\/www\.linkedin\.com\/in\/dantasemerson\/"[^>]*>LinkedIn(<svg[\s\S]*?<\/svg>)?<\/a>/,
  )
  assert.match(
    html,
    /<a href="https:\/\/github\.com\/emersondantas"[^>]*>GitHub(<svg[\s\S]*?<\/svg>)?<\/a>/,
  )
})

test("ABOUT-03 the resume PDF is served at /download/curriculo_emerson_ruan_dantas_silva.pdf", () => {
  const built = readFileSync(
    path.join(builtSite(), "download/curriculo_emerson_ruan_dantas_silva.pdf"),
  )
  const source = readFileSync("content/pt/download/curriculo_emerson_ruan_dantas_silva.pdf")
  assert.ok(built.length > 0 && built.equals(source))
  assert.equal(built.subarray(0, 5).toString(), "%PDF-")
})

const switcher = (html: string) =>
  html.match(/<a class="language-switcher[^"]*"[^>]*>[^<]*<\/a>/)?.[0]
const alternates = (html: string) =>
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/?>/g)]
    .map((m) => `${m[1]} ${m[2]}`)
    .sort()

test("I18N-01 PT is served from / and EN from /en, each with interface text in its language", () => {
  const pt = read("index.html")
  const en = read("en/index.html")
  assert.match(pt, /<html lang="pt"/)
  assert.match(en, /<html lang="en"/)
  assert.match(pt, /aria-label="Pesquisar"/)
  assert.match(en, /aria-label="Search"/)
  assert.match(read("posts/primeiro-post.html"), /Leitura de 1 min/)
  assert.match(read("en/posts/first-post.html"), /1 min read/)
  assert.match(
    en,
    /I write about software engineering, AI, books, and the life that happens between one deploy and the next/,
  )
})

const NAV_EN: [string, string][] = [
  ["Home", ""],
  ["Technology", "tags/technology"],
  ["Life", "tags/life"],
  ["Philosophy", "tags/philosophy"],
  ["Books", "tags/books"],
  ["About", "about"],
]

test("I18N-02 every EN page has a header with site name to /en, six EN links, search and theme toggle", () => {
  for (const [page, root] of [
    ["en/index.html", "."],
    ["en/posts/first-post.html", ".."],
    ["en/tags/life.html", ".."],
  ]) {
    const header = read(page).match(/<header>([\s\S]*?)<\/header>/)![1]
    assert.match(
      header,
      new RegExp(
        `class="page-title"[^>]*><a href="${root.replace(/\./g, "\\.")}">Emerson Dantas</a>`,
      ),
      page,
    )
    const nav = header.match(/<nav class="site-nav[\s\S]*?<\/nav>/)![0]
    for (const [label, target] of NAV_EN) {
      const href = target === "" ? root : `${root}/${target}`
      assert.ok(
        nav.includes(`href="${href}"`) && nav.includes(`>${label}</a>`),
        `${page}: ${label}`,
      )
    }
    assert.match(header, /data-quartz-plugin="search"/, page)
    assert.match(header, /data-quartz-plugin="darkmode"/, page)
  }
})

test("I18N-03 pages with a counterpart show a switcher to it, outside the SPA router", () => {
  const cases: [string, string, string][] = [
    ["posts/primeiro-post.html", "/en/posts/first-post", "EN"],
    ["en/posts/first-post.html", "/posts/primeiro-post", "PT"],
    ["index.html", "/en/", "EN"],
    ["en/index.html", "/", "PT"],
    ["sobre.html", "/en/about", "EN"],
    ["en/about.html", "/sobre", "PT"],
    ["tags/vida.html", "/en/tags/life", "EN"],
    [tagPagePath("en/", "books"), "/tags/livros", "PT"],
  ]
  for (const [page, href, label] of cases) {
    const a = switcher(read(page))
    assert.ok(a, page)
    assert.match(a!, new RegExp(`href="${href.replace(/\//g, "\\/")}"`), page)
    assert.match(a!, /data-router-ignore/, page)
    assert.match(a!, new RegExp(`>${label}</a>$`), page)
  }
})

test("I18N-04 pages with a counterpart emit hreflang alternates for both languages", () => {
  assert.deepEqual(alternates(read("posts/primeiro-post.html")), [
    "en https://emersondantas.eti.br/en/posts/first-post",
    "pt-BR https://emersondantas.eti.br/posts/primeiro-post",
  ])
  assert.deepEqual(
    alternates(read("en/posts/first-post.html")),
    alternates(read("posts/primeiro-post.html")),
  )
  assert.deepEqual(alternates(read("index.html")), [
    "en https://emersondantas.eti.br/en/",
    "pt-BR https://emersondantas.eti.br/",
  ])
})

test("I18N-05 a post without a counterpart still shows the switcher, pointing at the other home, and no hreflang", () => {
  const html = read("posts/segundo-post.html")
  const a = switcher(html)
  assert.ok(a)
  assert.match(a!, /href="\/en\/"/)
  assert.match(a!, /data-router-ignore/)
  assert.match(a!, />EN<\/a>$/)
  assert.deepEqual(alternates(html), [])
})

test("I18N-05 listing pages and subtags without a counterpart switch to the other language home", () => {
  const cases: [string, string, string][] = [
    ["tags.html", "/en/", "EN"],
    ["posts.html", "/en/", "EN"],
    ["tags/livros/licoes-sobre-a-brevidade-da-vida.html", "/en/", "EN"],
    ["en/tags.html", "/", "PT"],
    ["en/posts.html", "/", "PT"],
  ]
  for (const [page, href, label] of cases) {
    if (!exists(page) && page.endsWith(".html")) {
      const folder = page.replace(/\.html$/, "/index.html")
      assert.ok(exists(folder), page)
    }
    const file = exists(page) ? page : page.replace(/\.html$/, "/index.html")
    const html = read(file)
    const a = switcher(html)
    assert.ok(a, file)
    assert.match(a!, new RegExp(`href="${href.replace(/\//g, "\\/")}"`), file)
    assert.match(a!, /data-router-ignore/, file)
    assert.match(a!, new RegExp(`>${label}</a>$`), file)
    assert.deepEqual(alternates(html), [], file)
  }
})

test("I18N-06 / serves the PT home with no language redirect", () => {
  const html = read("index.html")
  assert.match(
    html,
    /Escrevo sobre engenharia de software, IA, livros e a vida que acontece entre um deploy e outro/,
  )
  assert.doesNotMatch(html, /http-equiv="refresh"/i)
  const inline = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => m[1])
    .join("\n")
  assert.doesNotMatch(inline, /navigator\.languages?|location\.(replace|assign|href\s*=)/)
})

test("I18N-08 the EN search index holds only EN pages", () => {
  const en = Object.keys(JSON.parse(read("en/static/contentIndex.json")))
  assert.ok(en.includes("posts/first-post"))
  assert.ok(!en.includes("posts/primeiro-post") && !en.includes("posts/segundo-post"))
  const pt = Object.keys(JSON.parse(read("static/contentIndex.json")))
  assert.ok(!pt.includes("posts/first-post"))
})

test("I18N-09 /en/index.xml lists only published EN posts", () => {
  const links = [...read("en/index.xml").matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map(
    (m) => m[1],
  )
  assert.deepEqual(links, ["https://emersondantas.eti.br/en/posts/first-post"])
})

test("I18N-10 /en/about shows the about content in English", () => {
  const html = read("en/about.html")
  assert.match(html, /<img[^>]+src="\.\/assets\/emerson-profile-portrait\.jpg"/)
  assert.ok(exists("en/assets/emerson-profile-portrait.jpg"))
  assert.match(
    html,
    /I’m Emerson Dantas, a senior software engineer and solutions architect\.|I'm Emerson Dantas, a senior software engineer and solutions architect\./,
  )
  const rows = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
    .map((m) => cells(m[1]))
    .filter((c) => c.length === 3)
  assert.equal(rows.length, 16)
  assert.deepEqual(rows[0], [
    "May 2026 - present",
    "Senior Backend Software Engineer",
    "Banco Inter, through act digital",
  ])
  assert.deepEqual(rows[15], [
    "Mar 2018 - Nov 2018",
    "Python Teaching Assistant",
    "UFPB, Campus IV",
  ])
  assert.match(html, /MBA in Software and Solutions Architecture, XP Educação/)
  assert.match(
    html,
    /Bachelor’s degree in Information Systems|Bachelor's degree in Information Systems/,
  )
  assert.match(
    html,
    /<a href="https:\/\/emersondantas\.eti\.br\/download\/curriculo_emerson_ruan_dantas_silva\.pdf"[^>]*>Download resume \(PDF, Portuguese\)/,
  )
  assert.match(html, /<a href="https:\/\/www\.linkedin\.com\/in\/dantasemerson\/"[^>]*>LinkedIn/)
  assert.match(html, /<a href="https:\/\/github\.com\/emersondantas"[^>]*>GitHub/)
})

const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1])

const hasPath = (urls: string[], pathname: string) => {
  const want = pathname.replace(/\/$/, "") || "/"
  return urls.some((loc) => (new URL(loc).pathname.replace(/\/$/, "") || "/") === want)
}

const locToFile = (loc: string) => {
  let pathname = decodeURI(new URL(loc).pathname)
  if (pathname.endsWith("/")) pathname += "index.html"
  else pathname += ".html"
  return pathname.replace(/^\//, "")
}

const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1]),
  )

const headingLevels = (html: string) => [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]))

test("SEO-01 /robots.txt allows indexing and points at the site sitemap", () => {
  const robots = read("robots.txt")
  assert.match(robots, /^User-agent: \*$/m)
  assert.match(robots, /^Allow: \/$/m)
  assert.match(robots, /^Sitemap: https:\/\/emersondantas\.eti\.br\/sitemap\.xml$/m)
  assert.doesNotMatch(robots, /Disallow/)
  assert.equal(exists("en/robots.txt"), false)
})

test("SEO-02 home has one h1 and internal pages do not put a heading before it", () => {
  for (const page of ["index.html", "en/index.html"]) {
    const html = read(page)
    const header = html.match(/<header>[\s\S]*?<\/header>/)?.[0] ?? ""
    assert.match(header, /<h1 class="page-title"[^>]*>[\s\S]*Emerson Dantas/, page)
    assert.doesNotMatch(header, /<h2\b/, page)
    assert.equal(headingLevels(html).filter((n) => n === 1).length, 1, page)
    assert.equal(headingLevels(html)[0], 1, page)
  }
  const pages = [
    "posts/primeiro-post.html",
    "posts/licao-de-teste.html",
    "en/posts/first-post.html",
    "sobre.html",
    "en/about.html",
    tagPagePath("", "vida"),
    tagPagePath("", "livros"),
    "tags/livros/licoes-sobre-a-brevidade-da-vida.html",
    tagPagePath("en/", "books"),
  ]
  for (const page of pages) {
    const html = read(page)
    const header = html.match(/<header>[\s\S]*?<\/header>/)?.[0] ?? ""
    assert.match(header, /<div class="page-title"/, page)
    assert.doesNotMatch(header, /<h[1-6]\b/, page)
    const h1At = html.search(/<h1\b/)
    const h2At = html.search(/<h2\b/)
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, page)
    assert.ok(h1At > html.indexOf("</header>"), page)
    if (h2At !== -1) assert.ok(h1At < h2At, page)
  }
})

test("SEO-03 sitemap lists home, about, tags, book subtags and posts once, and every URL exists", () => {
  const urls = locs(read("sitemap.xml"))
  assert.equal(new Set(urls).size, urls.length)
  for (const pathname of [
    "/",
    "/en",
    "/sobre",
    "/en/about",
    "/tags/tecnologia",
    "/tags/vida",
    "/tags/filosofia",
    "/tags/livros",
    "/tags/livros/licoes-sobre-a-brevidade-da-vida",
    "/posts/primeiro-post",
    "/posts/segundo-post",
    "/posts/licao-de-teste",
    "/en/posts/first-post",
    "/en/tags/technology",
    "/en/tags/life",
    "/en/tags/philosophy",
    "/en/tags/books",
  ]) {
    assert.ok(hasPath(urls, pathname), pathname)
  }
  for (const loc of urls) assert.ok(exists(locToFile(loc)), `${loc} -> ${locToFile(loc)}`)
  const en = locs(read("en/sitemap.xml"))
  assert.equal(new Set(en).size, en.length)
  assert.ok(hasPath(en, "/en") && hasPath(en, "/en/about") && hasPath(en, "/en/posts/first-post"))
  assert.ok(
    en.every((loc) => new URL(loc).pathname === "/en" || new URL(loc).pathname.startsWith("/en/")),
  )
})

test("SEO-04 JSON-LD parses and describes the site and each post", () => {
  const pt = jsonLd(read("index.html"))
  assert.equal(pt.length, 1)
  const graph = (pt[0] as { "@graph": Record<string, unknown>[] })["@graph"]
  const website = graph.find((node) => node["@type"] === "WebSite")
  const person = graph.find((node) => node["@type"] === "Person")
  assert.ok(website && person)
  assert.equal(website.name, "Emerson Dantas")
  assert.equal(website.url, "https://emersondantas.eti.br")
  assert.equal(website.inLanguage, "pt-BR")
  assert.match(
    String(website.description),
    /Escrevo sobre engenharia de software, IA, livros e a vida que acontece entre um deploy e outro/,
  )
  const sameAs = person.sameAs as string[]
  assert.equal(person.name, "Emerson Dantas")
  assert.equal(person.url, "https://emersondantas.eti.br")
  assert.deepEqual(sameAs, [
    "https://www.linkedin.com/in/dantasemerson/",
    "https://github.com/emersondantas",
  ])

  const enHome = jsonLd(read("en/index.html"))
  const enSite = (enHome[0] as { "@graph": Record<string, unknown>[] })["@graph"].find(
    (node) => node["@type"] === "WebSite",
  )
  assert.equal(enSite?.inLanguage, "en-US")
  assert.match(String(enSite?.description), /software engineering/)

  const about = jsonLd(read("sobre.html"))
  assert.ok(
    (about[0] as { "@graph": { "@type": string }[] })["@graph"].some(
      (node) => node["@type"] === "Person",
    ),
  )

  const post = jsonLd(read("posts/primeiro-post.html"))[0] as Record<string, unknown>
  assert.equal(post["@type"], "BlogPosting")
  assert.equal(post.headline, "Primeiro post de teste")
  assert.equal(post.description, "Resumo do primeiro post de teste.")
  assert.match(String(post.datePublished), /^2026-12-01T/)
  assert.equal(post.inLanguage, "pt-BR")
  assert.equal(post.url, "https://emersondantas.eti.br/posts/primeiro-post")
  assert.equal((post.mainEntityOfPage as { "@id": string })["@id"], post.url)
  const author = post.author as { "@type": string; name: string }
  assert.equal(author["@type"], "Person")
  assert.equal(author.name, "Emerson Dantas")
  assert.ok((post.keywords as string[]).includes("tecnologia"))

  const enPost = jsonLd(read("en/posts/first-post.html"))[0] as Record<string, unknown>
  assert.equal(enPost["@type"], "BlogPosting")
  assert.equal(enPost.inLanguage, "en-US")
  assert.equal(enPost.url, "https://emersondantas.eti.br/en/posts/first-post")
  assert.match(String(enPost.datePublished), /^2026-12-01T/)
})

test("SEO-05 RSS is not truncated at 10 items", () => {
  const pt = read("index.xml")
  const en = read("en/index.xml")
  assert.match(pt, /Últimas 1000 notas de Emerson Dantas/)
  assert.match(en, /Last 1000 notes on Emerson Dantas/)
  assert.doesNotMatch(pt, /Últimas 10 notas/)
  assert.doesNotMatch(en, /Last 10 notes/)
  const ptLinks = [...pt.matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map((m) => m[1])
  const enLinks = [...en.matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map((m) => m[1])
  assert.deepEqual(ptLinks.map((link) => new URL(link).pathname).sort(), [
    "/posts/licao-de-teste",
    "/posts/primeiro-post",
    "/posts/segundo-post",
  ])
  assert.deepEqual(
    enLinks.map((link) => new URL(link).pathname),
    ["/en/posts/first-post"],
  )
  assert.ok(ptLinks.length > 0 && ptLinks.length < 1000)
  assert.ok(enLinks.length > 0 && enLinks.length < 1000)
})

test("I18N-11 each of the four EN tag pages exists and lists only its EN posts", () => {
  for (const tag of ["technology", "life", "philosophy", "books"])
    assert.ok(exists(tagPagePath("en/", tag)), tag)
  assert.match(read("en/tags/technology.html"), /First test post/)
  for (const tag of ["life", "philosophy", "books"])
    assert.doesNotMatch(read(tagPagePath("en/", tag)), /First test post/, tag)
  assert.doesNotMatch(read("en/tags/technology.html"), /Primeiro post de teste/)
})

const pngSize = (rel: string) => {
  const buf = readFileSync(path.join(builtSite(), rel))
  assert.equal(buf.subarray(1, 4).toString(), "PNG", rel)
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

test("BRAND-01 pages link favicon.ico, PNG icon and apple-touch-icon", () => {
  for (const [page, root] of [
    ["index.html", "."],
    ["posts/primeiro-post.html", ".."],
    ["en/index.html", "."],
    ["en/posts/first-post.html", ".."],
  ]) {
    const html = read(page)
    assert.match(
      html,
      new RegExp(`<link rel="icon" href="${root}/favicon\\.ico" sizes="any"/>`),
      page,
    )
    assert.match(
      html,
      new RegExp(`<link rel="icon" type="image/png" href="${root}/static/icon\\.png"/>`),
      page,
    )
    assert.match(
      html,
      new RegExp(
        `<link rel="apple-touch-icon" href="${root}/apple-touch-icon\\.png" sizes="180x180"/>`,
      ),
      page,
    )
  }
  for (const rel of [
    "favicon.ico",
    "apple-touch-icon.png",
    "en/favicon.ico",
    "en/apple-touch-icon.png",
  ]) {
    assert.ok(exists(rel), rel)
  }
  assert.deepEqual(pngSize("static/icon.png"), { width: 192, height: 192 })
  assert.deepEqual(pngSize("apple-touch-icon.png"), { width: 180, height: 180 })
  assert.deepEqual(pngSize("static/og-image.png"), { width: 1200, height: 630 })
  const ico = readFileSync(path.join(builtSite(), "favicon.ico"))
  assert.equal(ico.readUInt16LE(2), 1)
  assert.ok(ico.readUInt16LE(4) >= 3)
})

test("BRAND-02 fallback OG and generated previews stay on the personal brand", () => {
  assert.equal(read("404.html").includes("https://emersondantas.eti.br/static/og-image.png"), true)
  const fallback = readFileSync(path.join(builtSite(), "static/og-image.png"))
  assert.equal(fallback.includes(Buffer.from("Quartz")), false)
  const social = readFileSync("socialImage.tsx", "utf8")
  assert.doesNotMatch(social, /#C9A84C|#c9a84c/)
  assert.match(readFileSync("quartz/components/Head.tsx", "utf8"), /G-26D6G44GQ4/)
})

test("BRAND-07 posts render the Margem & Grifo margin note while home and about do not", () => {
  const postPt = read("posts/primeiro-post.html")
  assert.match(postPt, /class="margin-note"/)
  assert.match(postPt, /Nota de margem/)
  const postEn = read("en/posts/first-post.html")
  assert.match(postEn, /class="margin-note"/)
  assert.match(postEn, /Margin note/)
  assert.doesNotMatch(read("index.html"), /class="margin-note"/)
  assert.doesNotMatch(read("sobre.html"), /class="margin-note"/)
})

test("BRAND-12 home and post pages emit Open Graph preview images", () => {
  for (const rel of [
    "index-og-image.webp",
    "en/index-og-image.webp",
    "posts/primeiro-post-og-image.webp",
    "en/posts/first-post-og-image.webp",
  ]) {
    assert.ok(exists(rel), rel)
  }
  assert.match(read("index.html"), /index-og-image\.webp/)
  assert.match(read("en/index.html"), /index-og-image\.webp/)
})

const ogMeta = (html: string, attr: "property" | "name", key: string) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1]

const ogVersion = (url: string | undefined) => url?.match(/\?v=([0-9a-f]{8,12})$/)?.[1]

const pageOg = (html: string) => ({
  image: ogMeta(html, "property", "og:image"),
  imageUrl: ogMeta(html, "property", "og:image:url"),
  twitter: ogMeta(html, "name", "twitter:image"),
  secure: ogMeta(html, "property", "og:image:secure_url"),
})

test("OG-04 home PT, home EN e um post emitem og:image e twitter:image com ?v=<hash>", () => {
  const pages = [
    ["index.html", "index-og-image.webp", "https://emersondantas.eti.br/index-og-image.webp"],
    [
      "en/index.html",
      "en/index-og-image.webp",
      "https://emersondantas.eti.br/en/index-og-image.webp",
    ],
    [
      "posts/primeiro-post.html",
      "posts/primeiro-post-og-image.webp",
      "https://emersondantas.eti.br/posts/primeiro-post-og-image.webp",
    ],
  ] as const
  for (const [page, image, base] of pages) {
    const html = read(page)
    const tags = pageOg(html)
    const hash = ogImageVersion(readFileSync(path.join(builtSite(), image)))
    const expected = `${base}?v=${hash}`
    assert.equal(tags.image, expected, page)
    assert.equal(tags.imageUrl, expected, page)
    assert.equal(tags.twitter, expected, page)
    if (tags.secure) assert.equal(tags.secure, expected, page)
    assert.equal(ogVersion(tags.image), hash, page)
    for (const block of html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    )) {
      if (block[1].includes("-og-image.webp") || block[1].includes("/og-image.png")) {
        assert.match(block[1], new RegExp(`\\?v=${hash}`), page)
      }
    }
  }
})

test("OG-05 o hash da capa é estável entre dois builds e muda quando a imagem ou o título mudam", () => {
  const firstRoot = mkdtempSync(path.join(tmpdir(), "blog-og-a-"))
  const secondRoot = mkdtempSync(path.join(tmpdir(), "blog-og-b-"))
  const firstOut = path.join(firstRoot, "public")
  const secondOut = path.join(secondRoot, "public")
  buildSite(testContentRoot(firstRoot), firstOut)
  buildSite(testContentRoot(secondRoot), secondOut)

  const hashOf = (dir: string, page: string) =>
    ogVersion(ogMeta(readFileSync(path.join(dir, page), "utf8"), "property", "og:image"))

  for (const page of ["index.html", "en/index.html", "posts/primeiro-post.html"]) {
    const a = hashOf(firstOut, page)
    const b = hashOf(secondOut, page)
    assert.ok(a && b, page)
    assert.equal(a, b, page)
  }

  const changedRoot = mkdtempSync(path.join(tmpdir(), "blog-og-c-"))
  const content = testContentRoot(changedRoot)
  const postPath = path.join(content, "pt", "posts", "primeiro-post.md")
  writeFileSync(
    postPath,
    readFileSync(postPath, "utf8").replace(
      "title: Primeiro post de teste",
      "title: Primeiro post de teste com título novo",
    ),
  )
  const changedOut = path.join(changedRoot, "public")
  buildSite(content, changedOut)
  assert.notEqual(
    hashOf(changedOut, "posts/primeiro-post.html"),
    hashOf(firstOut, "posts/primeiro-post.html"),
  )
  assert.equal(hashOf(changedOut, "index.html"), hashOf(firstOut, "index.html"))

  const imagePath = path.join(firstOut, "posts/primeiro-post-og-image.webp")
  const original = readFileSync(imagePath)
  const mutated = Buffer.concat([original, Buffer.from([0])])
  writeFileSync(imagePath, mutated)
  assert.notEqual(ogImageVersion(mutated), ogImageVersion(original))
})

test("BRAND-08 pages self-host Newsreader, Source Serif 4, IBM Plex Sans and IBM Plex Mono", () => {
  const html = read("index.html")
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/)
  assert.match(html, /<style data-persist>/)
  assert.match(html, /font-family:"Newsreader"/)
  assert.match(html, /font-family:"Source Serif 4"/)
  assert.match(html, /font-family:"IBM Plex Sans"/)
  assert.match(html, /font-family:"IBM Plex Mono"/)
  assert.match(html, /font-weight:400 600/)
  assert.match(html, /rel="preload" as="font" type="font\/woff2"/)
  const cssFiles = [...allTextFiles()].filter(([file]) => file.endsWith(".css"))
  assert.ok(
    cssFiles.some(([, css]) => css.includes("Newsreader Fallback") && css.includes("size-adjust")),
    "built CSS is missing the metric-matched fallback faces",
  )
  const fontsCss = cssFiles.filter(([, css]) => css.includes("quartz-fonts")).map(([, css]) => css)
  for (const css of fontsCss) {
    assert.match(css, /--bodyFont:\s*"Source Serif 4", "Source Serif 4 Fallback", serif/)
    assert.match(css, /--headerFont:\s*"Newsreader", "Newsreader Fallback", serif/)
  }
})

test("BRAND-08 published pages do not load KaTeX from jsDelivr", () => {
  for (const [file, html] of allTextFiles()) {
    if (!file.endsWith(".html")) continue
    assert.doesNotMatch(html, /cdn\.jsdelivr\.net|katex/i, file)
  }
})

const rssAlternate = (html: string) =>
  html.match(
    /<link rel="alternate" type="application\/rss\+xml" title="([^"]*)" href="([^"]*)"\/?>/,
  )

test("FEED-02 PT RSS is Portuguese, lists only PT posts, and uses canonical links and dates", () => {
  const xml = read("index.xml")
  assert.match(xml, /<description>Últimas 1000 notas de Emerson Dantas<\/description>/)
  assert.doesNotMatch(xml, /Últimas 1000 notas on /)
  assert.match(xml, /<language>pt-BR<\/language>/)
  assert.doesNotMatch(xml, /https:\/\/emersondantas\.eti\.br\/(tags\/|en\/|sobre)/)
  assert.doesNotMatch(xml, /rascunho/)
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1])
  assert.ok(items.length > 0)
  for (const item of items) {
    const link = item.match(/<link>([^<]*)<\/link>/)?.[1] ?? ""
    const guid = item.match(/<guid>([^<]*)<\/guid>/)?.[1] ?? ""
    const pubDate = item.match(/<pubDate>([^<]*)<\/pubDate>/)?.[1] ?? ""
    assert.match(link, /^https:\/\/emersondantas\.eti\.br\/posts\/[a-z0-9-]+$/)
    assert.equal(guid, link)
    assert.match(pubDate, /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/)
  }
})

test("FEED-03 EN RSS is English, lists only EN posts, and uses canonical links and dates", () => {
  const xml = read("en/index.xml")
  assert.match(xml, /<description>Last 1000 notes on Emerson Dantas<\/description>/)
  assert.match(xml, /<language>en-US<\/language>/)
  assert.doesNotMatch(xml, /https:\/\/emersondantas\.eti\.br\/en\/(tags\/|about)/)
  assert.doesNotMatch(xml, /https:\/\/emersondantas\.eti\.br\/posts\//)
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1])
  assert.ok(items.length > 0)
  for (const item of items) {
    const link = item.match(/<link>([^<]*)<\/link>/)?.[1] ?? ""
    const guid = item.match(/<guid>([^<]*)<\/guid>/)?.[1] ?? ""
    assert.match(link, /^https:\/\/emersondantas\.eti\.br\/en\/posts\/[a-z0-9-]+$/)
    assert.equal(guid, link)
  }
})

test("SEO-06 every HTML page advertises the RSS feed of its language", () => {
  const pages = [...allTextFiles()].filter(([file]) => file.endsWith(".html"))
  assert.ok(pages.length > 0)
  for (const [file, html] of pages) {
    const tag = rssAlternate(html)
    assert.ok(tag, file)
    if (file.startsWith("en/")) {
      assert.equal(tag[1], "RSS", file)
      assert.equal(tag[2], "https://emersondantas.eti.br/en/index.xml", file)
    } else {
      assert.equal(tag[1], "Assine o RSS", file)
      assert.equal(tag[2], "https://emersondantas.eti.br/index.xml", file)
    }
  }
})

const metaContent = (html: string, attr: "name" | "property", key: string) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1]

const listingDescriptions: [string, string][] = [
  ["tags/tecnologia.html", "Textos de Emerson Dantas com a tag Tecnologia."],
  ["tags/index.html", "Todas as tags dos textos de Emerson Dantas."],
  ["posts/index.html", "Todos os textos publicados por Emerson Dantas."],
  ["en/tags/index.html", "All tags on posts by Emerson Dantas."],
  ["en/posts/index.html", "All posts published by Emerson Dantas."],
  ["en/tags/technology.html", "Posts by Emerson Dantas tagged Technology."],
  [tagPagePath("", "livros"), "Textos de Emerson Dantas com a tag Livros."],
  [
    "tags/livros/licoes-sobre-a-brevidade-da-vida.html",
    "Textos de Emerson Dantas com a tag livros/licoes-sobre-a-brevidade-da-vida.",
  ],
]

test("SEO-07 tag pages and listing indexes get a generated meta description", () => {
  for (const [page, description] of listingDescriptions) {
    const html = read(page)
    assert.equal(metaContent(html, "name", "description"), description, page)
    assert.equal(metaContent(html, "property", "og:description"), description, page)
    assert.equal(metaContent(html, "name", "twitter:description"), description, page)
    assert.doesNotMatch(html, /Sem descrição|No description provided/, page)
  }
})

test("SEO-08 pages that already have a description keep it", () => {
  assert.equal(
    metaContent(read("posts/primeiro-post.html"), "name", "description"),
    "Resumo do primeiro post de teste.",
  )
  assert.match(
    metaContent(read("index.html"), "name", "description") ?? "",
    /Escrevo sobre engenharia de software/,
  )
  assert.match(
    metaContent(read("en/index.html"), "name", "description") ?? "",
    /software engineering/,
  )
})

test("UI-05 PT and EN pages show a discrete accessible RSS link for the page language", () => {
  const pt = read("index.html")
  const en = read("en/index.html")
  const ptPost = read("posts/primeiro-post.html")
  const enPost = read("en/posts/first-post.html")
  for (const html of [pt, ptPost]) {
    assert.match(
      html,
      /<a class="rss-link" href="https:\/\/emersondantas\.eti\.br\/index\.xml"[^>]*aria-label="Assine o RSS"[^>]*>/,
    )
    assert.match(html, /<svg[^>]*aria-hidden="true"/)
    assert.match(html, />RSS<\/span>/)
  }
  for (const html of [en, enPost]) {
    assert.match(
      html,
      /<a class="rss-link" href="https:\/\/emersondantas\.eti\.br\/en\/index\.xml"[^>]*aria-label="RSS"[^>]*>/,
    )
    assert.match(html, />RSS<\/span>/)
  }
})

test("NOTFOUND-01 the 404 page uses the site header and offers PT and EN recovery links", () => {
  const html = read("404.html")
  assert.match(html, /<html lang="pt"/)
  assert.match(html, /<title>Página não encontrada<\/title>/)
  assert.match(html, /data-frame="full-width"/)
  assert.match(html, /data-slug="404"/)
  const header = html.match(/<header>([\s\S]*?)<\/header>/)?.[1]
  assert.ok(header, "404.html is missing the site header")
  assert.match(header, /class="page-title"[^>]*><a href="\/">Emerson Dantas<\/a>/)
  assert.match(header, /aria-label="Navegação"/)
  for (const [label, href] of [
    ["Início", "/"],
    ["Tecnologia", "/tags/tecnologia"],
    ["Vida", "/tags/vida"],
    ["Filosofia", "/tags/filosofia"],
    ["Livros", "/tags/livros"],
    ["Sobre", "/sobre"],
  ] as const) {
    assert.ok(header.includes(`href="${href}"`) && header.includes(`>${label}</a>`), label)
  }
  assert.match(header, /data-quartz-plugin="search"/)
  assert.match(header, /data-quartz-plugin="darkmode"/)
  assert.match(html, /<h1>Página não encontrada<\/h1>/)
  assert.match(html, /Esta página não existe ou o endereço mudou\./)
  assert.match(html, /<a href="\/">Início<\/a>/)
  assert.match(html, /<a href="\/tags\/">Tags<\/a>/)
  assert.match(html, /data-open-search[^>]*>\s*Busca\s*</)
  assert.match(html, /<h1>Page not found<\/h1>/)
  assert.match(html, /This page does not exist, or the address has changed\./)
  assert.match(html, /<a href="\/en\/">Home<\/a>/)
  assert.match(html, /<a href="\/en\/tags\/">Tags<\/a>/)
  assert.match(html, /data-open-search[^>]*>\s*Search\s*</)
  assert.match(html, /location\.pathname/)
  const scripts = [...allTextFiles()].filter(([file]) => file.endsWith(".js"))
  assert.ok(
    scripts.some(([, js]) => js.includes("data-not-found-lang") && js.includes("Page not found")),
    "404 language switch script",
  )
  assert.match(
    html,
    /new URL\(\(location\.pathname==="\/en"\|\|location\.pathname\.startsWith\("\/en\/"\)\)\?"\/en\/static\/contentIndex\.json":"\/static\/contentIndex\.json", location\.href\)/,
  )
  assert.doesNotMatch(html, /Esta página é privada ou não existe/)
  assert.doesNotMatch(html, /<h1>404<\/h1>/)
  assert.doesNotMatch(html, /data-frame="minimal"/)
  assert.doesNotMatch(html, /class="article-title/)

  const enHtml = read("en/404.html")
  assert.match(enHtml, /<html lang="en"/)
  assert.match(enHtml, /<title>Page not found<\/title>/)
  assert.match(enHtml, /data-frame="full-width"/)
  assert.match(enHtml, /<a href="\/en\/">Home<\/a>/)
  assert.match(enHtml, /href="\/en\/tags\/technology"/)
})
