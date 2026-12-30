// Versiona os URLs de imagem OG com um hash dos bytes gerados, para o LinkedIn
// e outros caches buscarem a capa nova sem mudar o caminho do arquivo.
// Uso: node scripts/og-image-version.mjs <outDir>
import { createHash } from "node:crypto"
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

export const OG_HASH_LENGTH = 12

const OG_IMAGE_FILE = /(?:-og-image\.webp|[/\\]og-image\.png|^og-image\.png)$/
const VERSIONED_OG_URL =
  /(https?:\/\/[^"'\\\s>]+?(?:-og-image\.webp|\/og-image\.png))(?:\?v=[0-9a-fA-F]+)?/g

export function ogImageVersion(bytes) {
  return createHash("sha256").update(bytes).digest("hex").slice(0, OG_HASH_LENGTH)
}

export function isOgImageFile(filePath) {
  return OG_IMAGE_FILE.test(filePath)
}

function walkFiles(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkFiles(full, files)
    else files.push(full)
  }
  return files
}

/** Mapa do caminho público (`/index-og-image.webp`) para o hash dos bytes. */
export function collectOgImageVersions(outDir) {
  const versions = new Map()
  for (const file of walkFiles(outDir)) {
    if (!isOgImageFile(file)) continue
    const rel = path.relative(outDir, file).split(path.sep).join("/")
    versions.set(`/${rel}`, ogImageVersion(readFileSync(file)))
  }
  return versions
}

export function versionOgImageUrls(html, versions) {
  return html.replace(VERSIONED_OG_URL, (full, url) => {
    let pathname
    try {
      pathname = decodeURI(new URL(url).pathname)
    } catch {
      return full
    }
    const hash = versions.get(pathname)
    if (!hash) return full
    return `${url}?v=${hash}`
  })
}

export function applyOgImageVersions(outDir) {
  if (!statSync(outDir).isDirectory()) {
    throw new Error(`OG image versioning needs a built site directory: ${outDir}`)
  }
  const versions = collectOgImageVersions(outDir)
  if (versions.size === 0) {
    throw new Error(`no OG images found in ${outDir}`)
  }
  let rewritten = 0
  for (const file of walkFiles(outDir)) {
    if (!file.endsWith(".html")) continue
    const before = readFileSync(file, "utf8")
    const after = versionOgImageUrls(before, versions)
    if (after !== before) {
      writeFileSync(file, after)
      rewritten++
    }
  }
  return { images: versions.size, pages: rewritten }
}

const invokedDirectly =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (invokedDirectly) {
  const outDir = process.argv[2]
  if (!outDir) {
    console.error("usage: node scripts/og-image-version.mjs <outDir>")
    process.exit(2)
  }
  const result = applyOgImageVersions(outDir)
  console.log(`OG image URLs versioned: ${result.images} images, ${result.pages} pages`)
}
