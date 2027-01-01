// Builds the site: <contentRoot>/pt into <outDir>, and <contentRoot>/en into <outDir>/en.
// Usage: node scripts/build-site.mjs <contentRoot> <outDir>
import { spawnSync } from "node:child_process"
import { copyFileSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { applyOgImageVersions } from "./og-image-version.mjs"
import { writeLlmsTxt } from "./llms-txt.mjs"
import { bundleAssets } from "./bundle-assets.mjs"
import { optimizeImages } from "./optimize-images.mjs"
import { applySelfHostedFonts } from "./self-host-fonts.mjs"
import { applyTagTexts } from "./tag-texts.mjs"
import { placeAds } from "./place-ad.mjs"

const [contentRoot, outDir] = process.argv.slice(2)
if (!contentRoot || !outDir) {
  console.error("usage: node scripts/build-site.mjs <contentRoot> <outDir>")
  process.exit(2)
}

function quartzBuild(args) {
  const r = spawnSync("npx", ["quartz", "build", ...args], { stdio: "inherit" })
  if (r.status !== 0) process.exit(r.status ?? 1)
}

quartzBuild(["-d", path.join(contentRoot, "pt"), "-o", outDir])
publishRootIcons(outDir)

// `quartz build -o` empties its output folder, so EN is built beside PT and moved in after.
const enOut = `${outDir}-en`
quartzBuild(["-C", "quartz.config.en.yaml", "-d", path.join(contentRoot, "en"), "-o", enOut])
rmSync(path.join(outDir, "en"), { recursive: true, force: true })
renameSync(enOut, path.join(outDir, "en"))
publishRootIcons(path.join(outDir, "en"))
if (!existsSync(path.join(outDir, "en", "index.html"))) {
  console.error("EN build produced no index.html")
  process.exit(1)
}

applyTagTexts(outDir)
placeAds(outDir)

// Each Quartz build only sees its own language. The canonical sitemap is the union,
// which /robots.txt points at. /en/sitemap.xml stays the English subset.
mergeSitemaps(outDir)

// HTML and OG images are emitted in parallel, so the content hash is applied after
// both language builds, when every generated image is already on disk.
applyOgImageVersions(outDir)

// Variantes WebP e srcset só depois das duas árvores (PT e EN) estarem no lugar:
// as páginas em inglês apontam para ../../posts/images, os mesmos arquivos da raiz.
await optimizeImages(outDir)

// GitHub Pages serves 404.html from any missing URL, so header links must be absolute.
// The root file is also the English 404: pick the search index from the requested path.
prepareNotFoundPages(outDir)

// Depois do 404: as URLs das fontes são absolutas e o CSS inline entra em todas as páginas.
applySelfHostedFonts(outDir)

// Por último entre os passos de HTML: lê as tags já com as URLs finais, inclusive as do 404.
await bundleAssets(outDir)

// llms.txt reads the RSS and sitemap of each language, after the EN tree is in place
// and the root sitemap is the union of both builds.
writeLlmsTxt(outDir)

// Browsers request /favicon.ico and iOS requests /apple-touch-icon.png at the site root.
function publishRootIcons(dir) {
  for (const name of ["favicon.ico", "apple-touch-icon.png"]) {
    copyFileSync(path.join("quartz", "static", name), path.join(dir, name))
  }
}

function prepareNotFoundPages(dir) {
  rewriteNotFoundHtml(path.join(dir, "404.html"), "/", true)
  const enNotFound = path.join(dir, "en", "404.html")
  if (existsSync(enNotFound)) rewriteNotFoundHtml(enNotFound, "/en/", false)
}

function rewriteNotFoundHtml(file, basePath, switchSearchIndex) {
  if (!existsSync(file)) {
    console.error(`missing ${file}`)
    process.exit(1)
  }
  let html = readFileSync(file, "utf8")
  html = html.replace(/\bhref="\.\/([^"]*)"/g, `href="${basePath}$1"`)
  html = html.replace(/\bhref="\."/g, `href="${basePath}"`)
  html = html.replace(/\bsrc="\.\/([^"]*)"/g, `src="${basePath}$1"`)
  if (switchSearchIndex) {
    html = html.replace(
      'new URL("/static/contentIndex.json", location.href)',
      'new URL((location.pathname==="/en"||location.pathname.startsWith("/en/"))?"/en/static/contentIndex.json":"/static/contentIndex.json", location.href)',
    )
  }
  writeFileSync(file, html)
}

function mergeSitemaps(dir) {
  const root = path.join(dir, "sitemap.xml")
  const en = path.join(dir, "en", "sitemap.xml")
  if (!existsSync(root)) {
    console.error("PT build produced no sitemap.xml")
    process.exit(1)
  }
  const blocks = new Map()
  for (const file of [root, en].filter((f) => existsSync(f))) {
    const xml = readFileSync(file, "utf8")
    for (const match of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = match[1].match(/<loc>([^<]*)<\/loc>/)?.[1]
      if (loc && !blocks.has(loc)) blocks.set(loc, match[0].trim())
    }
  }
  const urls = [...blocks.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, block]) => block)
    .join("\n")
  writeFileSync(
    root,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  )
}
