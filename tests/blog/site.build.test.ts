import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import path from "node:path"
import { read, exists, allTextFiles, builtSite } from "./helpers/build"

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
  ["Dez 2019 - Ago 2020", "Desenvolvedor Full Stack, Angular e Spring", "ayty.org, laboratório de pesquisa da UFPB"],
  ["Mar 2019 - Dez 2019", "Diretor de Projetos", "Eagle Soluções Digitais, empresa júnior da UFPB"],
  ["Dez 2018 - Mar 2019", "Desenvolvedor Full Stack", "Eagle Soluções Digitais, empresa júnior da UFPB"],
  ["Dez 2018 - Dez 2019", "Desenvolvedor e Pesquisador", "Projeto Apps4Society, UFPB"],
  ["Mar 2019 - Nov 2019", "Tutor Java", "UFPB, Campus IV"],
  ["Mar 2018 - Nov 2018", "Monitor Python", "UFPB, Campus IV"],
]

const cells = (row: string) => [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim())

test("ABOUT-01 /sobre shows photo, first-person narrative, timeline of every position and education", () => {
  const html = read("sobre.html")
  assert.match(html, /<img[^>]+src="\.\/assets\/emerson-profile-portrait\.jpg"[^>]*alt="Emerson Dantas"|<img[^>]+alt="Emerson Dantas"[^>]+src="\.\/assets\/emerson-profile-portrait\.jpg"/)
  assert.ok(exists("assets/emerson-profile-portrait.jpg"))
  assert.match(html, /Sou Emerson Dantas, engenheiro de software sênior e arquiteto de soluções\./)
  const rows = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => cells(m[1])).filter((c) => c.length === 3)
  assert.deepEqual(rows, ROLES)
  assert.match(html, /MBA em Arquitetura de Software e Soluções, XP Educação/)
  assert.match(html, /Bacharelado em Sistemas de Informação, Universidade Federal da Paraíba \(UFPB\)/)
})

test("ABOUT-02 /sobre links to the PDF, LinkedIn and GitHub", () => {
  const html = read("sobre.html")
  assert.match(html, /<a href="\.\/download\/curriculo_emerson_ruan_dantas_silva\.pdf"[^>]*>Baixar currículo \(PDF\)<\/a>/)
  assert.match(html, /<a href="https:\/\/www\.linkedin\.com\/in\/dantasemerson\/"[^>]*>LinkedIn(<svg[\s\S]*?<\/svg>)?<\/a>/)
  assert.match(html, /<a href="https:\/\/github\.com\/emersondantas"[^>]*>GitHub(<svg[\s\S]*?<\/svg>)?<\/a>/)
})

test("ABOUT-03 the resume PDF is served at /download/curriculo_emerson_ruan_dantas_silva.pdf", () => {
  const built = readFileSync(path.join(builtSite(), "download/curriculo_emerson_ruan_dantas_silva.pdf"))
  const source = readFileSync("content/pt/download/curriculo_emerson_ruan_dantas_silva.pdf")
  assert.ok(built.length > 0 && built.equals(source))
  assert.equal(built.subarray(0, 5).toString(), "%PDF-")
})
