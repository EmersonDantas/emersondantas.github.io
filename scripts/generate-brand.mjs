// Rasterize the black-and-white brand SVGs into the static files Quartz publishes.
// Usage: node scripts/generate-brand.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const brand = path.join(root, "assets", "brand")
const fonts = path.join(brand, "fonts")
const staticDir = path.join(root, "quartz", "static")

mkdirSync(staticDir, { recursive: true })

const fontconfig = path.join(brand, ".fonts.conf")
writeFileSync(
  fontconfig,
  `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>${fonts}</dir>
  <include ignore_missing="yes">/etc/fonts/fonts.conf</include>
</fontconfig>
`,
)
process.env.FONTCONFIG_FILE = fontconfig

const markSvg = readFileSync(path.join(brand, "mark.svg"))
const ogSvg = readFileSync(path.join(brand, "og-image.svg"))

async function raster(svg, size) {
  return sharp(svg, { density: Math.max(72, Math.round((72 * size) / 32)) })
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

const icon192 = await raster(markSvg, 192)
const apple180 = await raster(markSvg, 180)
const icoImages = []
for (const size of [16, 32, 48]) {
  icoImages.push({ size, buffer: await raster(markSvg, size) })
}

writeFileSync(path.join(staticDir, "icon.png"), icon192)
writeFileSync(path.join(staticDir, "apple-touch-icon.png"), apple180)
writeFileSync(path.join(staticDir, "favicon.ico"), encodeIco(icoImages))

const og = await sharp(ogSvg, { density: 72 }).resize(1200, 630).png().toBuffer()
writeFileSync(path.join(staticDir, "og-image.png"), og)

console.log("wrote quartz/static/icon.png")
console.log("wrote quartz/static/apple-touch-icon.png")
console.log("wrote quartz/static/favicon.ico")
console.log("wrote quartz/static/og-image.png")
