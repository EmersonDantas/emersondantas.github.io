// Rasterize the Margem & Grifo brand SVGs into the static files Quartz publishes.
// Usage: node scripts/generate-brand.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const brand = path.join(root, "assets", "brand")
const staticDir = path.join(root, "quartz", "static")

mkdirSync(staticDir, { recursive: true })

const markSvg = readFileSync(path.join(brand, "mark.svg"))
const markSmoothSvg = readFileSync(path.join(brand, "mark-smooth.svg"))
const ogSvgPath = path.join(brand, "og-image.svg")

async function rasterMark16() {
  return sharp(markSvg, { density: 72 }).resize(16, 16, { kernel: "nearest" }).png().toBuffer()
}

async function rasterSmooth(size) {
  return sharp(markSmoothSvg, { density: Math.max(144, Math.round((72 * size) / 64) * 2) })
    .resize(size, size)
    .png()
    .toBuffer()
}

function encodeIco(images) {
  const count = images.length
  const headerSize = 6 + 16 * count
  let offset = headerSize
  const placed = images.map(({ size, buffer }) => {
    const entry = { size, buffer, offset }
    offset += buffer.length
    return entry
  })
  const out = Buffer.alloc(offset)
  out.writeUInt16LE(0, 0)
  out.writeUInt16LE(1, 2)
  out.writeUInt16LE(count, 4)
  placed.forEach((entry, i) => {
    const o = 6 + i * 16
    out.writeUInt8(entry.size >= 256 ? 0 : entry.size, o)
    out.writeUInt8(entry.size >= 256 ? 0 : entry.size, o + 1)
    out.writeUInt8(0, o + 2)
    out.writeUInt8(0, o + 3)
    out.writeUInt16LE(1, o + 4)
    out.writeUInt16LE(32, o + 6)
    out.writeUInt32LE(entry.buffer.length, o + 8)
    out.writeUInt32LE(entry.offset, o + 12)
    entry.buffer.copy(out, entry.offset)
  })
  return out
}

const mark16 = await rasterMark16()
const mark32 = await rasterSmooth(32)
const mark48 = await rasterSmooth(48)
const icon192 = await rasterSmooth(192)
const apple180 = await rasterSmooth(180)
const icoImages = [
  { size: 16, buffer: mark16 },
  { size: 32, buffer: mark32 },
  { size: 48, buffer: mark48 },
]

writeFileSync(path.join(staticDir, "icon.png"), icon192)
writeFileSync(path.join(staticDir, "apple-touch-icon.png"), apple180)
writeFileSync(path.join(staticDir, "favicon.ico"), encodeIco(icoImages))

const ogPngFallback = path.join(brand, "og-image.png")
if (existsSync(ogPngFallback)) {
  copyFileSync(ogPngFallback, path.join(staticDir, "og-image.png"))
} else if (existsSync(ogSvgPath)) {
  const ogSvg = readFileSync(ogSvgPath)
  const og = await sharp(ogSvg, { density: 72 }).resize(1200, 630).png().toBuffer()
  writeFileSync(path.join(staticDir, "og-image.png"), og)
}

console.log("wrote quartz/static/icon.png")
console.log("wrote quartz/static/apple-touch-icon.png")
console.log("wrote quartz/static/favicon.ico")
console.log("wrote quartz/static/og-image.png")
