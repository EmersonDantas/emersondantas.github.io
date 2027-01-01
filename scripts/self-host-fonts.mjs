// Publica as fontes WOFF2 do próprio site e troca o CSS do Google Fonts por
// regras @font-face inline. Uso interno: applySelfHostedFonts(outDir) no build.
//
// Os arquivos em assets/brand/fonts/web/*.woff2 são gerados por
// scripts/subset-fonts.py e commitados, para o CI não depender de Python nem
// da rede. As URLs são absolutas (/static/fonts/...) para PT, EN e o 404.
import { createHash } from "node:crypto"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const FONT_DIR = path.join(ROOT, "assets", "brand", "fonts", "web")

export const UNICODE_RANGE =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"

export const FONT_FACES = [
  {
    family: "Newsreader",
    style: "normal",
    weight: "400 600",
    file: "newsreader-latin.woff2",
    preload: true,
  },
  {
    family: "Source Serif 4",
    style: "normal",
    weight: "400 600",
    file: "source-serif-4-latin.woff2",
    preload: true,
  },
  {
    family: "Source Serif 4",
    style: "italic",
    weight: "400 600",
    file: "source-serif-4-italic-latin.woff2",
    preload: false,
  },
  {
    family: "IBM Plex Sans",
    style: "normal",
    weight: "400 600",
    file: "ibm-plex-sans-latin.woff2",
    preload: false,
  },
  {
    family: "IBM Plex Mono",
    style: "normal",
    weight: "400",
    file: "ibm-plex-mono-400-latin.woff2",
    preload: false,
  },
  {
    family: "IBM Plex Mono",
    style: "normal",
    weight: "500",
    file: "ibm-plex-mono-500-latin.woff2",
    preload: false,
  },
  {
    family: "IBM Plex Mono",
    style: "normal",
    weight: "600",
    file: "ibm-plex-mono-600-latin.woff2",
    preload: false,
  },
]

const LICENSE_FILES = [
  "OFL-Newsreader.txt",
  "OFL-SourceSerif4.txt",
  "OFL-IBMPlexSans.txt",
  "OFL-IBMPlexMono.txt",
]

const GOOGLE_FONT_TAGS =
  /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com"\s*\/?>|<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com"[^>]*>|<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2[^"]*"\s*\/?>/g

function hashedName(file, bytes) {
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 8)
  return file.replace(/\.woff2$/, `.${hash}.woff2`)
}

export function publishedFonts() {
  return FONT_FACES.map((face) => {
    const src = path.join(FONT_DIR, face.file)
    if (!existsSync(src)) {
      throw new Error(`missing subset ${src}; run python3 scripts/subset-fonts.py`)
    }
    const bytes = readFileSync(src)
    return { ...face, src, bytes, published: hashedName(face.file, bytes) }
  })
}

export function fontFaceCss(fonts) {
  return fonts
    .map(
      (face) =>
        `@font-face{font-family:"${face.family}";font-style:${face.style};font-weight:${face.weight};font-display:swap;src:url("/static/fonts/${face.published}") format("woff2");unicode-range:${UNICODE_RANGE};}`,
    )
    .join("")
}

export function fontHeadTags(fonts) {
  const preloads = fonts
    .filter((face) => face.preload)
    .map(
      (face) =>
        `<link rel="preload" as="font" type="font/woff2" href="/static/fonts/${face.published}" crossorigin data-persist>`,
    )
    .join("")
  return `${preloads}<style data-persist>${fontFaceCss(fonts)}</style>`
}

function walkHtml(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkHtml(full, files)
    else if (entry.name.endsWith(".html")) files.push(full)
  }
  return files
}

export function rewriteHtml(html, headTags) {
  let next = html.replace(GOOGLE_FONT_TAGS, "")
  if (next.includes('<style data-persist>@font-face{font-family:"Newsreader"')) return next
  if (!next.includes("</head>")) {
    throw new Error("HTML is missing </head>")
  }
  return next.replace("</head>", `${headTags}</head>`)
}

export function applySelfHostedFonts(outDir) {
  const fonts = publishedFonts()
  const destDir = path.join(outDir, "static", "fonts")
  mkdirSync(destDir, { recursive: true })
  for (const face of fonts) {
    writeFileSync(path.join(destDir, face.published), face.bytes)
  }
  for (const license of LICENSE_FILES) {
    const src = path.join(FONT_DIR, license)
    if (!existsSync(src)) throw new Error(`missing license ${src}`)
    copyFileSync(src, path.join(destDir, license))
  }
  const headTags = fontHeadTags(fonts)
  for (const file of walkHtml(outDir)) {
    writeFileSync(file, rewriteHtml(readFileSync(file, "utf8"), headTags))
  }
}
