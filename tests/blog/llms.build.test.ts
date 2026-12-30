import { test } from "node:test"
import assert from "node:assert/strict"
import { OPENING } from "../../scripts/llms-txt.mjs"
import { exists, read } from "./helpers/build"

const LINK = /^- \[([^\]]+)\]\((https:\/\/emersondantas\.eti\.br[^)]+)\)(?:: .+)?$/

const rssPostLinks = (xml: string) =>
  [...xml.matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map((match) => match[1])

const sectionLinks = (text: string, heading: string) => {
  const start = text.indexOf(`## ${heading}\n`)
  assert.ok(start >= 0, `missing ## ${heading}`)
  const rest = text.slice(start + heading.length + 4)
  const next = rest.search(/\n## /)
  const body = next === -1 ? rest : rest.slice(0, next)
  return [...body.matchAll(new RegExp(LINK, "gm"))].map((match) => ({
    title: match[1],
    url: match[2],
    line: match[0],
  }))
}

const assertLlmsFormat = (text: string, opening: string) => {
  assert.match(text, /^# Emerson Dantas\n/)
  assert.match(text, new RegExp(`^> ${opening.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "m"))
  assert.ok(text.indexOf("# Emerson Dantas") < text.indexOf(`> ${opening}`))
  assert.ok(text.indexOf(`> ${opening}`) < text.indexOf("## "))
  for (const line of text.split("\n")) {
    if (line.startsWith("- ")) assert.match(line, LINK, line)
  }
}

test("LLMS-04 the build writes /llms.txt and /en/llms.txt", () => {
  assert.equal(exists("llms.txt"), true)
  assert.equal(exists("en/llms.txt"), true)
})

test("LLMS-05 /llms.txt follows the spec and lists every published PT post from the RSS feed", () => {
  const text = read("llms.txt")
  assertLlmsFormat(text, OPENING.pt)
  const listed = sectionLinks(text, "Posts").map((item) => item.url)
  assert.deepEqual(listed, rssPostLinks(read("index.xml")))
  assert.ok(listed.length > 0)
  for (const url of listed) {
    assert.match(url, /^https:\/\/emersondantas\.eti\.br\/posts\/[a-z0-9-]+$/)
    const slug = new URL(url).pathname.replace(/^\//, "")
    assert.equal(exists(`${slug}.html`), true, url)
  }
  assert.match(
    text,
    /\[Primeiro post de teste\]\(https:\/\/emersondantas\.eti\.br\/posts\/primeiro-post\)/,
  )
  assert.match(
    text,
    /\[Segundo post de teste\]\(https:\/\/emersondantas\.eti\.br\/posts\/segundo-post\)/,
  )
  assert.match(
    text,
    /\[Lição de teste sobre a brevidade\]\(https:\/\/emersondantas\.eti\.br\/posts\/licao-de-teste\)/,
  )
  assert.deepEqual(
    sectionLinks(text, "Sobre").map((item) => item.url),
    ["https://emersondantas.eti.br/sobre"],
  )
  assert.deepEqual(
    sectionLinks(text, "RSS").map((item) => item.url),
    ["https://emersondantas.eti.br/index.xml"],
  )
  assert.deepEqual(
    sectionLinks(text, "Outros idiomas").map((item) => item.url),
    ["https://emersondantas.eti.br/en/llms.txt"],
  )
  assert.doesNotMatch(text, /^## Optional$/m)
})

test("LLMS-06 /en/llms.txt follows the spec and lists every published EN post from the RSS feed", () => {
  const text = read("en/llms.txt")
  assertLlmsFormat(text, OPENING.en)
  const listed = sectionLinks(text, "Posts").map((item) => item.url)
  assert.deepEqual(listed, rssPostLinks(read("en/index.xml")))
  assert.deepEqual(listed, ["https://emersondantas.eti.br/en/posts/first-post"])
  assert.equal(exists("en/posts/first-post.html"), true)
  assert.doesNotMatch(text, /https:\/\/emersondantas\.eti\.br\/posts\//)
  assert.deepEqual(
    sectionLinks(text, "About").map((item) => item.url),
    ["https://emersondantas.eti.br/en/about"],
  )
  assert.deepEqual(
    sectionLinks(text, "RSS").map((item) => item.url),
    ["https://emersondantas.eti.br/en/index.xml"],
  )
  assert.deepEqual(
    sectionLinks(text, "Other languages").map((item) => item.url),
    ["https://emersondantas.eti.br/llms.txt"],
  )
  assert.doesNotMatch(text, /^## Optional$/m)
})

test("LLMS-07 drafts never appear in either llms.txt", () => {
  for (const file of ["llms.txt", "en/llms.txt"]) {
    const text = read(file)
    assert.doesNotMatch(text, /rascunho-secreto|Rascunho secreto de teste|nunca pode ser publicado/)
  }
  assert.equal(exists("posts/rascunho-secreto.html"), false)
  assert.doesNotMatch(read("index.xml"), /rascunho/)
  assert.doesNotMatch(read("sitemap.xml"), /rascunho/)
})
