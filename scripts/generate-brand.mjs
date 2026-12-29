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

async function rasterMark16() {
  const raw = await sharp(markSvg, { density: 72 })
    .resize(16, 16, { kernel: "nearest" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { data, info } = raw
  for (let i = 0; i < data.length; i += info.channels) {
    const white = data[i] > 127
    data[i] = white ? 255 : 17
    data[i + 1] = white ? 255 : 17
    data[i + 2] = white ? 255 : 17
    data[i + 3] = 255
  }
  return sharp(data, { raw: { width: 16, height: 16, channels: info.channels } })
    .png()
    .toBuffer()
}

async function scaleNearest(png16, size) {
  return sharp(png16).resize(size, size, { kernel: "nearest" }).png().toBuffer()
}

async function appleTouch(png16) {
  const inner = await scaleNearest(png16, 176)
  return sharp({
    create: { width: 180, height: 180, channels: 3, background: { r: 17, g: 17, b: 17 } },
  })
    .composite([{ input: inner, left: 2, top: 2 }])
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
const icon192 = await scaleNearest(mark16, 192)
const apple180 = await appleTouch(mark16)
const icoImages = []
for (const size of [16, 32, 48]) {
  icoImages.push({ size, buffer: size === 16 ? mark16 : await scaleNearest(mark16, size) })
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
