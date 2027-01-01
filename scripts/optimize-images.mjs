// Gera variantes WebP redimensionadas das imagens de conteúdo e reescreve cada
// <img> do HTML publicado com srcset, sizes, width, height e decoding=async.
// O arquivo original permanece como src de fallback. Ícones, favicons e capas OG
// ficam de fora. Uso: node scripts/optimize-images.mjs <outDir>
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import sharp from "sharp"

export const POST_WIDTHS = [600, 1200]
export const PORTRAIT_WIDTHS = [164, 328, 492]
export const POST_SIZES = "(max-width: 600px) calc(100vw - 32px), 600px"
export const PORTRAIT_SIZES = "164px"
export const WEBP_QUALITY = 82

const RASTER = /\.(png|jpe?g)$/i
const SKIP_BASENAME = /^(favicon\.ico|apple-touch-icon\.png|icon\.png)$/i
const IMG_TAG = /<img\b[^>]*\/?>/gi

export function isPortraitFile(filePath) {
  return path.basename(filePath).toLowerCase() === "emerson-profile-portrait.jpg"
}

export function isSkippedAsset(filePath, outDir) {
  const rel = path.relative(outDir, filePath).split(path.sep).join("/")
  const base = path.basename(filePath)
  if (SKIP_BASENAME.test(base)) return true
  if (/og-image/i.test(base) || /og-image/i.test(rel)) return true
  if (rel === "static" || rel.startsWith("static/") || rel.startsWith("en/static/")) return true
  return false
}

export function isContentRaster(filePath, outDir) {
  return RASTER.test(filePath) && !isSkippedAsset(filePath, outDir)
}

/** Larguras de saída: alvos pedidos, sem ampliar; o último vira a largura nativa se o original for menor. */
export function variantWidths(intrinsicWidth, portrait = false) {
  const targets = portrait ? PORTRAIT_WIDTHS : POST_WIDTHS
  const widths = []
  for (const target of targets) {
    if (target < intrinsicWidth) widths.push(target)
    else {
      widths.push(intrinsicWidth)
      break
    }
  }
  return [...new Set(widths)]
}

export function variantFilePath(filePath, width) {
  const ext = path.extname(filePath)
  return `${filePath.slice(0, -ext.length)}-${width}.webp`
}

export function variantSrc(src, width) {
  const hash = src.search(/[?#]/)
  const pathname = hash === -1 ? src : src.slice(0, hash)
  const suffix = hash === -1 ? "" : src.slice(hash)
  return `${pathname.replace(/\.(png|jpe?g)$/i, `-${width}.webp`)}${suffix}`
}

export function sizesFor(filePath) {
  return isPortraitFile(filePath) ? PORTRAIT_SIZES : POST_SIZES
}

function walkFiles(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkFiles(full, files)
    else files.push(full)
  }
  return files
}

function decodeSrc(src) {
  try {
    return decodeURIComponent(src)
  } catch {
    return src
  }
}

export function resolveLocalSrc(htmlFile, src, outDir) {
  if (!src || /^[a-z][a-z0-9+.-]*:/i.test(src) || src.startsWith("//") || src.startsWith("data:")) {
    return null
  }
  const clean = decodeSrc(src.split("?")[0].split("#")[0])
  if (!clean) return null
  const resolved = clean.startsWith("/")
    ? path.join(path.resolve(outDir), clean)
    : path.resolve(path.dirname(htmlFile), clean)
  const rel = path.relative(outDir, resolved)
  if (rel.startsWith("..") || path.isAbsolute(rel)) return null
  return resolved
}

function parseAttrs(tag) {
  const attrs = []
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g
  const inner = tag.replace(/^<img\b/i, "").replace(/\/?\s*>$/, "")
  let match
  while ((match = re.exec(inner))) {
    attrs.push({
      name: match[1],
      value: match[2] ?? match[3] ?? match[4] ?? null,
      quote:
        match[2] !== undefined
          ? '"'
          : match[3] !== undefined
            ? "'"
            : match[4] !== undefined
              ? ""
              : null,
    })
  }
  return attrs
}

function serializeImg(attrs, selfClosing) {
  const body = attrs
    .map((attr) => {
      if (attr.value === null) return attr.name
      const quote = attr.quote === "'" ? "'" : '"'
      return `${attr.name}=${quote}${attr.value}${quote}`
    })
    .join(" ")
  return selfClosing ? `<img ${body}/>` : `<img ${body}>`
}

function upsertAttr(attrs, name, value) {
  const idx = attrs.findIndex((attr) => attr.name.toLowerCase() === name.toLowerCase())
  const next = { name, value, quote: '"' }
  if (idx === -1) attrs.push(next)
  else attrs[idx] = { ...attrs[idx], name: attrs[idx].name, value, quote: attrs[idx].quote ?? '"' }
}

export function rewriteImgTag(tag, info) {
  const selfClosing = /\/>$/.test(tag)
  const attrs = parseAttrs(tag)
  const srcset = info.widths.map((width) => `${variantSrc(info.src, width)} ${width}w`).join(", ")
  upsertAttr(attrs, "srcset", srcset)
  upsertAttr(attrs, "sizes", info.sizes)
  upsertAttr(attrs, "width", String(info.width))
  upsertAttr(attrs, "height", String(info.height))
  upsertAttr(attrs, "decoding", "async")
  return serializeImg(attrs, selfClosing)
}

async function describeImage(filePath) {
  const image = sharp(filePath).rotate()
  const meta = await image.metadata()
  if (!meta.width || !meta.height) {
    throw new Error(`não foi possível ler as dimensões de ${filePath}`)
  }
  return { width: meta.width, height: meta.height }
}

async function writeVariants(filePath, widths) {
  for (const width of widths) {
    const dest = variantFilePath(filePath, width)
    await sharp(filePath)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY, effort: 4 })
      .toFile(dest)
  }
}

function collectContentImages(outDir, htmlFiles) {
  const found = new Set()
  for (const file of walkFiles(outDir)) {
    if (isContentRaster(file, outDir)) found.add(path.resolve(file))
  }
  for (const htmlFile of htmlFiles) {
    const html = readFileSync(htmlFile, "utf8")
    for (const tag of html.match(IMG_TAG) ?? []) {
      const src = parseAttrs(tag).find((attr) => attr.name.toLowerCase() === "src")?.value
      const resolved = resolveLocalSrc(htmlFile, src, outDir)
      if (resolved && existsSync(resolved) && isContentRaster(resolved, outDir)) {
        found.add(path.resolve(resolved))
      }
    }
  }
  return [...found]
}

export async function optimizeImages(outDir) {
  const root = path.resolve(outDir)
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    throw new Error(`optimize-images precisa do diretório publicado: ${outDir}`)
  }

  const htmlFiles = walkFiles(root).filter((file) => file.endsWith(".html"))
  const images = collectContentImages(root, htmlFiles)
  const catalog = new Map()

  for (const file of images) {
    const { width, height } = await describeImage(file)
    const portrait = isPortraitFile(file)
    const widths = variantWidths(width, portrait)
    await writeVariants(file, widths)
    catalog.set(file, { width, height, widths, sizes: sizesFor(file), portrait })
  }

  let rewritten = 0
  for (const htmlFile of htmlFiles) {
    const before = readFileSync(htmlFile, "utf8")
    const after = before.replace(IMG_TAG, (tag) => {
      const src = parseAttrs(tag).find((attr) => attr.name.toLowerCase() === "src")?.value
      if (!src) return tag
      const resolved = resolveLocalSrc(htmlFile, src, root)
      const info = resolved ? catalog.get(resolved) : undefined
      if (!info) return tag
      rewritten++
      return rewriteImgTag(tag, { ...info, src })
    })
    if (after !== before) writeFileSync(htmlFile, after)
  }

  return { images: catalog.size, tags: rewritten }
}

const invokedDirectly =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (invokedDirectly) {
  const outDir = process.argv[2]
  if (!outDir) {
    console.error("usage: node scripts/optimize-images.mjs <outDir>")
    process.exit(2)
  }
  const result = await optimizeImages(outDir)
  console.log(`imagens de conteúdo otimizadas: ${result.images} arquivos, ${result.tags} tags`)
}
