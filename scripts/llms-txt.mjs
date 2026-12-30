// Gera llms.txt a partir do RSS e do sitemap que o build já emitiu, para a lista
// acompanhar o mesmo conjunto publicado (rascunhos, ignorePatterns e páginas
// privadas ficam de fora sem um segundo filtro).
// Uso: node scripts/llms-txt.mjs <outDir>
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

export const SITE_ORIGIN = "https://emersondantas.eti.br"
export const SITE_NAME = "Emerson Dantas"

export const OPENING = {
  pt: "Escrevo sobre engenharia de software, IA, livros e a vida que acontece entre um deploy e outro.",
  en: "I write about software engineering, AI, books, and the life that happens between one deploy and the next.",
}

const ABOUT_DESCRIPTION = {
  pt: "Engenheiro de software sênior e arquiteto de soluções; escrevo sobre tecnologia, filosofia, livros e vida.",
  en: "Senior software engineer and solutions architect; I write about technology, philosophy, books, and life.",
}

const LANGS = [
  {
    id: "pt",
    rssFile: "index.xml",
    sitemapFile: "sitemap.xml",
    outFile: "llms.txt",
    postUrl: /^https:\/\/emersondantas\.eti\.br\/posts\/[a-z0-9-]+$/,
    aboutUrl: `${SITE_ORIGIN}/sobre`,
    aboutFile: "sobre.html",
    aboutTitle: "Sobre",
    postsHeading: "Posts",
    aboutHeading: "Sobre",
    rssHeading: "RSS",
    rssTitle: "RSS",
    rssDescription: "Feed RSS dos posts publicados em português.",
    rssUrl: `${SITE_ORIGIN}/index.xml`,
    otherHeading: "Outros idiomas",
    otherTitle: "llms.txt em inglês",
    otherUrl: `${SITE_ORIGIN}/en/llms.txt`,
    otherDescription: "Edição em inglês deste arquivo, para as páginas em /en.",
  },
  {
    id: "en",
    rssFile: path.join("en", "index.xml"),
    sitemapFile: path.join("en", "sitemap.xml"),
    outFile: path.join("en", "llms.txt"),
    postUrl: /^https:\/\/emersondantas\.eti\.br\/en\/posts\/[a-z0-9-]+$/,
    aboutUrl: `${SITE_ORIGIN}/en/about`,
    aboutFile: path.join("en", "about.html"),
    aboutTitle: "About",
    postsHeading: "Posts",
    aboutHeading: "About",
    rssHeading: "RSS",
    rssTitle: "RSS",
    rssDescription: "RSS feed of the published English posts.",
    rssUrl: `${SITE_ORIGIN}/en/index.xml`,
    otherHeading: "Other languages",
    otherTitle: "llms.txt in Portuguese",
    otherUrl: `${SITE_ORIGIN}/llms.txt`,
    otherDescription: "Portuguese edition of this file, for the pages at the site root.",
  },
]

export function decodeXml(value) {
  return String(value)
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
}

function innerXml(block, tag) {
  const match = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))
  if (!match) return ""
  const raw = match[1].trim()
  const cdata = raw.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/)
  return decodeXml((cdata ? cdata[1] : raw).trim())
}

/** Posts listed in an RSS feed, in feed order. */
export function parseRssItems(xml) {
  return [...String(xml).matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => ({
    title: innerXml(match[1], "title"),
    url: innerXml(match[1], "link"),
    description: innerXml(match[1], "description"),
  }))
}

export function sitemapLocs(xml) {
  return [...String(xml).matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) =>
    decodeXml(match[1].trim()),
  )
}

function escapeLinkText(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/\[/g, "\\[").replace(/\]/g, "\\]")
}

function oneLine(value) {
  return String(value).replace(/\s+/g, " ").trim()
}

function linkLine(title, url, description) {
  const note = oneLine(description)
  const head = `- [${escapeLinkText(oneLine(title))}](${url})`
  return note ? `${head}: ${note}` : head
}

function htmlFileForUrl(url) {
  const pathname = decodeURI(new URL(url).pathname)
  if (pathname.endsWith("/")) return `${pathname.slice(1)}index.html`
  return `${pathname.replace(/^\//, "")}.html`
}

/**
 * Keep RSS posts whose URL is also in the sitemap and whose HTML page exists.
 * Both files are written from Quartz's publish filters, so a draft never appears.
 */
export function publishedPosts({ rssXml, sitemapXml, postUrl, outDir }) {
  const published = new Set(sitemapLocs(sitemapXml))
  return parseRssItems(rssXml).filter((item) => {
    if (!postUrl.test(item.url) || !published.has(item.url) || !item.title) return false
    if (!outDir) return true
    return existsSync(path.join(outDir, htmlFileForUrl(item.url)))
  })
}

export function renderLlmsTxt({ lang, posts, includeAbout }) {
  const cfg = LANGS.find((entry) => entry.id === lang)
  if (!cfg) throw new Error(`unknown language: ${lang}`)

  const lines = [`# ${SITE_NAME}`, "", `> ${OPENING[lang]}`, "", `## ${cfg.postsHeading}`, ""]
  if (posts.length === 0) {
    lines.push(lang === "pt" ? "Nenhum post publicado." : "No published posts.", "")
  } else {
    for (const post of posts) lines.push(linkLine(post.title, post.url, post.description))
    lines.push("")
  }

  if (includeAbout) {
    lines.push(
      `## ${cfg.aboutHeading}`,
      "",
      linkLine(cfg.aboutTitle, cfg.aboutUrl, ABOUT_DESCRIPTION[lang]),
      "",
    )
  }

  lines.push(
    `## ${cfg.rssHeading}`,
    "",
    linkLine(cfg.rssTitle, cfg.rssUrl, cfg.rssDescription),
    "",
    `## ${cfg.otherHeading}`,
    "",
    linkLine(cfg.otherTitle, cfg.otherUrl, cfg.otherDescription),
    "",
  )
  return lines.join("\n")
}

function readRequired(file) {
  if (!existsSync(file)) {
    console.error(`llms.txt: missing ${file}`)
    process.exit(1)
  }
  return readFileSync(file, "utf8")
}

/** Write /llms.txt and /en/llms.txt into a finished bilingual build. */
export function writeLlmsTxt(outDir) {
  const written = []
  for (const cfg of LANGS) {
    const rssXml = readRequired(path.join(outDir, cfg.rssFile))
    const sitemapXml = readRequired(path.join(outDir, cfg.sitemapFile))
    const posts = publishedPosts({
      rssXml,
      sitemapXml,
      postUrl: cfg.postUrl,
      outDir,
    })
    const aboutPublished =
      sitemapLocs(sitemapXml).includes(cfg.aboutUrl) && existsSync(path.join(outDir, cfg.aboutFile))
    const body = renderLlmsTxt({ lang: cfg.id, posts, includeAbout: aboutPublished })
    const dest = path.join(outDir, cfg.outFile)
    writeFileSync(dest, body)
    written.push(dest)
  }
  return written
}

const invokedDirectly =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (invokedDirectly) {
  const outDir = process.argv[2]
  if (!outDir) {
    console.error("usage: node scripts/llms-txt.mjs <outDir>")
    process.exit(2)
  }
  const written = writeLlmsTxt(outDir)
  console.log(`llms.txt written: ${written.join(", ")}`)
}
