import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import sharp from "sharp"
import {
  POST_SIZES,
  PORTRAIT_SIZES,
  isSkippedAsset,
  optimizeImages,
  rewriteImgTag,
  variantSrc,
  variantWidths,
} from "../../scripts/optimize-images.mjs"

test("IMG-01 variantWidths não amplia e usa a largura nativa quando o original é menor", () => {
  assert.deepEqual(variantWidths(2048), [600, 1200])
  assert.deepEqual(variantWidths(1038), [600, 1038])
  assert.deepEqual(variantWidths(600), [600])
  assert.deepEqual(variantWidths(400), [400])
  assert.deepEqual(variantWidths(800, true), [164, 328, 492])
})

test("IMG-02 variantSrc troca a extensão pelo sufixo WebP e preserva o caminho relativo", () => {
  assert.equal(
    variantSrc("./images/jetbrains-ides-agentes.png", 600),
    "./images/jetbrains-ides-agentes-600.webp",
  )
  assert.equal(
    variantSrc("../../posts/images/jetbrains-ides-agentes.png", 1200),
    "../../posts/images/jetbrains-ides-agentes-1200.webp",
  )
  assert.equal(
    variantSrc("./assets/emerson-profile-portrait.jpg", 164),
    "./assets/emerson-profile-portrait-164.webp",
  )
})

test("IMG-03 rewriteImgTag acrescenta srcset, sizes, dimensões e decoding sem lazy nem fetchpriority", () => {
  const tag =
    '<img src="./images/jetbrains-ides-agentes.png" alt="Diagrama da estratégia da JetBrains"/>'
  const rewritten = rewriteImgTag(tag, {
    src: "./images/jetbrains-ides-agentes.png",
    widths: [600, 1200],
    sizes: POST_SIZES,
    width: 2048,
    height: 1206,
  })
  assert.match(rewritten, /src="\.\/images\/jetbrains-ides-agentes\.png"/)
  assert.match(
    rewritten,
    /srcset="\.\/images\/jetbrains-ides-agentes-600\.webp 600w, \.\/images\/jetbrains-ides-agentes-1200\.webp 1200w"/,
  )
  assert.match(rewritten, /sizes="\(max-width: 600px\) calc\(100vw - 32px\), 600px"/)
  assert.match(rewritten, /width="2048"/)
  assert.match(rewritten, /height="1206"/)
  assert.match(rewritten, /decoding="async"/)
  assert.doesNotMatch(rewritten, /loading=/)
  assert.doesNotMatch(rewritten, /fetchpriority=/)
  assert.equal(
    rewriteImgTag(rewritten, {
      src: "./images/jetbrains-ides-agentes.png",
      widths: [600, 1200],
      sizes: POST_SIZES,
      width: 2048,
      height: 1206,
    }),
    rewritten,
  )
})

test("IMG-04 ícones, favicon e capas OG ficam de fora", () => {
  const root = "/tmp/site"
  assert.equal(isSkippedAsset("/tmp/site/favicon.ico", root), true)
  assert.equal(isSkippedAsset("/tmp/site/apple-touch-icon.png", root), true)
  assert.equal(isSkippedAsset("/tmp/site/static/icon.png", root), true)
  assert.equal(isSkippedAsset("/tmp/site/static/og-image.png", root), true)
  assert.equal(isSkippedAsset("/tmp/site/posts/foo-og-image.webp", root), true)
  assert.equal(isSkippedAsset("/tmp/site/posts/images/jetbrains-ides-agentes.png", root), false)
  assert.equal(isSkippedAsset("/tmp/site/assets/emerson-profile-portrait.jpg", root), false)
})

async function writeRaster(file: string, width: number, height: number, format: "png" | "jpeg") {
  mkdirSync(path.dirname(file), { recursive: true })
  const img = sharp({
    create: { width, height, channels: 3, background: { r: 20, g: 40, b: 80 } },
  })
  await (format === "png" ? img.png() : img.jpeg()).toFile(file)
}

test("IMG-05 o passo gera WebP, reescreve PT e EN e é idempotente", async () => {
  const root = mkdtempSync(path.join(tmpdir(), "opt-images-"))
  const postImg = path.join(root, "posts", "images", "diagrama.png")
  const portrait = path.join(root, "assets", "emerson-profile-portrait.jpg")
  const enPortrait = path.join(root, "en", "assets", "emerson-profile-portrait.jpg")
  const icon = path.join(root, "static", "icon.png")
  await writeRaster(postImg, 1038, 345, "png")
  await writeRaster(portrait, 800, 800, "jpeg")
  await writeRaster(enPortrait, 800, 800, "jpeg")
  await writeRaster(icon, 32, 32, "png")

  mkdirSync(path.join(root, "posts"), { recursive: true })
  mkdirSync(path.join(root, "en", "posts"), { recursive: true })
  writeFileSync(
    path.join(root, "posts", "exemplo.html"),
    '<p><span src="./images/diagrama.png"><img src="./images/diagrama.png" alt="Diagrama"/></span></p>',
  )
  writeFileSync(
    path.join(root, "en", "posts", "example.html"),
    '<p><img src="../../posts/images/diagrama.png" alt="Diagram"/></p>',
  )
  writeFileSync(
    path.join(root, "sobre.html"),
    '<p><img src="./assets/emerson-profile-portrait.jpg" alt="Emerson Dantas"/></p>',
  )
  writeFileSync(
    path.join(root, "en", "about.html"),
    '<p><img src="./assets/emerson-profile-portrait.jpg" alt="Emerson Dantas"/></p>',
  )
  writeFileSync(path.join(root, "index.html"), '<link rel="icon" href="./static/icon.png"/>')

  const first = await optimizeImages(root)
  assert.equal(first.images, 3)
  assert.ok(existsSync(path.join(root, "posts", "images", "diagrama-600.webp")))
  assert.ok(existsSync(path.join(root, "posts", "images", "diagrama-1038.webp")))
  assert.equal(existsSync(path.join(root, "posts", "images", "diagrama-1200.webp")), false)
  assert.ok(existsSync(path.join(root, "assets", "emerson-profile-portrait-164.webp")))
  assert.ok(existsSync(path.join(root, "en", "assets", "emerson-profile-portrait-492.webp")))
  assert.equal(existsSync(path.join(root, "static", "icon-600.webp")), false)

  const pt = readFileSync(path.join(root, "posts", "exemplo.html"), "utf8")
  assert.match(pt, /src="\.\/images\/diagrama\.png"/)
  assert.match(
    pt,
    /srcset="\.\/images\/diagrama-600\.webp 600w, \.\/images\/diagrama-1038\.webp 1038w"/,
  )
  assert.match(pt, /width="1038"/)
  assert.match(pt, /height="345"/)
  assert.match(pt, /decoding="async"/)
  assert.match(pt, /<span src="\.\/images\/diagrama\.png">/)

  const en = readFileSync(path.join(root, "en", "posts", "example.html"), "utf8")
  assert.match(
    en,
    /srcset="\.\.\/\.\.\/posts\/images\/diagrama-600\.webp 600w, \.\.\/\.\.\/posts\/images\/diagrama-1038\.webp 1038w"/,
  )

  const about = readFileSync(path.join(root, "sobre.html"), "utf8")
  assert.match(about, new RegExp(`sizes="${PORTRAIT_SIZES}"`))
  assert.match(about, /emerson-profile-portrait-164\.webp 164w/)
  assert.match(about, /width="800"/)
  assert.match(about, /height="800"/)

  const snapshot = {
    pt,
    en,
    about,
    webp: readFileSync(path.join(root, "posts", "images", "diagrama-600.webp")),
  }
  const second = await optimizeImages(root)
  assert.equal(second.images, 3)
  assert.equal(readFileSync(path.join(root, "posts", "exemplo.html"), "utf8"), snapshot.pt)
  assert.equal(readFileSync(path.join(root, "en", "posts", "example.html"), "utf8"), snapshot.en)
  assert.equal(readFileSync(path.join(root, "sobre.html"), "utf8"), snapshot.about)
})
