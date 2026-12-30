// Gera localmente uma capa Open Graph 1200x630 no sistema "Margem & Grifo"
// a partir do frontmatter de um artigo Markdown (ou de flags manuais),
// usando os mesmos arquivos TTF locais e regras de socialImage.tsx.
//
// Uso:
//   npm run brand:cover -- content/pt/posts/<slug>.md [saida.png]
//   npm run brand:cover -- --title "Título" --tags tecnologia --lang pt-BR --date 2026-12-29 --out capa.png
import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import matter from "gray-matter"
import { firstSentence, fitCoverTitle, resolveCoverEditorial } from "../socialImage"

function parseArgs(argv: string[]) {
  const opts: {
    file?: string
    title?: string
    tags?: string[]
    lang?: string
    date?: string
    out?: string
  } = {}

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === "--title") opts.title = argv[++i]
    else if (a === "--tags" || a === "--editoria")
      opts.tags = (argv[++i] ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    else if (a === "--lang" || a === "--idioma") opts.lang = argv[++i]
    else if (a === "--date" || a === "--data") opts.date = argv[++i]
    else if (a === "--out" || a === "-o") opts.out = argv[++i]
    else if (!opts.file && a.endsWith(".md")) opts.file = a
    else if (!opts.out && (a.endsWith(".png") || a.endsWith(".jpg"))) opts.out = a
  }
  return opts
}

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function formatDate(raw: unknown, locale: string): string | null {
  if (!raw) return null
  const d = raw instanceof Date ? raw : new Date(String(raw))
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  })
}

const args = parseArgs(process.argv.slice(2))
let title = args.title ?? ""
let tags = args.tags ?? []
let locale = args.lang ?? ""
let rawDate: unknown = args.date

if (args.file) {
  const raw = readFileSync(args.file, "utf8")
  const { data, content } = matter(raw)
  title = title || String(data.title ?? "")
  // Home: o título do frontmatter é o nome do site; a capa usa a frase de abertura.
  if (!args.title && path.basename(args.file) === "index.md") {
    const opening = firstSentence(
      (content.trim().split(/\n\s*\n/)[0] ?? "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\s+/g, " "),
    )
    if (opening) title = opening
  }
  if (tags.length === 0 && Array.isArray(data.tags)) {
    tags = data.tags.map(String)
  }
  if (!locale) {
    locale = /(^|[\\/])en([\\/]|$)/.test(args.file) ? "en-US" : "pt-BR"
  }
  if (!rawDate && data.date) rawDate = data.date
}

if (!title) {
  console.error(
    "Uso: npm run brand:cover -- <artigo.md> [saida.png]\n" +
      '  ou npm run brand:cover -- --title "Título" --tags tecnologia --lang pt-BR --out capa.png',
  )
  process.exit(2)
}

locale = locale || "pt-BR"
const editorial = resolveCoverEditorial(tags, locale)
const fitted = fitCoverTitle(title)
const dateStr = formatDate(rawDate, locale)
const rightMeta = dateStr ? `${dateStr} · ${editorial.langLabel}` : editorial.langLabel

const isDark = editorial.tone === "dark"
const bg = isDark ? "#0F2236" : "#F8F7F4"
const titleColor = isDark ? "#F8F7F4" : "#0F2236"
const kickerColor = isDark ? "#D4B15F" : "#7A5D18"
const mutedColor = isDark ? "#AFBECC" : "#525D6A"
const dividerColor = isDark ? "rgba(175, 190, 204, 0.24)" : "#E2DFD7"

const fontsDir = path.resolve(process.cwd(), "assets", "brand", "fonts")
const fontNewsreader500 = `file://${path.join(fontsDir, "Newsreader-Medium.ttf")}`
const fontMono400 = `file://${path.join(fontsDir, "IBMPlexMono-Regular.ttf")}`
const fontMono500 = `file://${path.join(fontsDir, "IBMPlexMono-Medium.ttf")}`

const slugBase = args.file
  ? path.basename(args.file, ".md")
  : title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48)
const outPath = path.resolve(args.out ?? path.join("cover-previews", `${slugBase}-og.png`))
mkdirSync(path.dirname(outPath), { recursive: true })

const html = `<!doctype html>
<html lang="${escapeHtml(locale)}"><head><meta charset="utf-8">
<style>
  @font-face {
    font-family: 'Newsreader';
    font-style: normal;
    font-weight: 500;
    src: url('${fontNewsreader500}') format('truetype');
  }
  @font-face {
    font-family: 'IBM Plex Mono';
    font-style: normal;
    font-weight: 400;
    src: url('${fontMono400}') format('truetype');
  }
  @font-face {
    font-family: 'IBM Plex Mono';
    font-style: normal;
    font-weight: 500;
    src: url('${fontMono500}') format('truetype');
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; background: ${bg}; }
  .canvas {
    width: 1200px; height: 630px; padding: 66px 78px;
    background: ${bg}; display: flex; flex-direction: row;
  }
  .rule { width: 5px; height: 100%; background: #B8923A; flex-shrink: 0; }
  .inner {
    flex: 1; height: 100%; padding-left: 42px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .kicker {
    font-family: 'IBM Plex Mono', monospace; font-size: 18px; font-weight: 500;
    letter-spacing: 0.1em; text-transform: uppercase; color: ${kickerColor};
  }
  .meta { font-family: 'IBM Plex Mono', monospace; font-size: 17px; font-weight: 400; color: ${mutedColor}; }
  .title {
    display: flex; flex-direction: column; gap: 6px; max-width: 960px;
    font-family: 'Newsreader', Georgia, serif; font-size: ${fitted.fontSize}px; font-weight: 500;
    line-height: 1.16; letter-spacing: -0.015em; color: ${titleColor};
  }
  .foot {
    display: flex; justify-content: space-between; align-items: center;
    padding-top: 24px; border-top: 1px solid ${dividerColor};
  }
  .brand-name {
    font-family: 'Newsreader', Georgia, serif; font-size: 28px; font-weight: 500;
    letter-spacing: -0.012em; color: ${titleColor};
  }
  .domain { font-family: 'IBM Plex Mono', monospace; font-size: 18px; font-weight: 400; color: ${mutedColor}; }
</style></head>
<body>
  <div class="canvas">
    <div class="rule"></div>
    <div class="inner">
      <div class="top">
        <span class="kicker">${escapeHtml(editorial.kicker)}</span>
        <span class="meta">${escapeHtml(rightMeta)}</span>
      </div>
      <div class="title">
        ${fitted.lines.map((l) => `<div>${escapeHtml(l)}</div>`).join("")}
      </div>
      <div class="foot">
        <span class="brand-name">Emerson Dantas</span>
        <span class="domain">emersondantas.eti.br</span>
      </div>
    </div>
  </div>
</body></html>`

const tmpDir = mkdtempSync(path.join(os.tmpdir(), "emerson-cover-"))
const tmpHtml = path.join(tmpDir, "cover.html")
writeFileSync(tmpHtml, html, "utf8")

try {
  execFileSync("google-chrome", [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1200,630",
    "--virtual-time-budget=5000",
    `--screenshot=${outPath}`,
    `file://${tmpHtml}`,
  ])
} finally {
  rmSync(tmpDir, { recursive: true, force: true })
}

console.log(
  JSON.stringify(
    {
      out: outPath,
      tone: editorial.tone,
      kicker: editorial.kicker,
      lang: editorial.langLabel,
      fontSize: fitted.fontSize,
      lines: fitted.lines.length,
      truncated: fitted.truncated,
    },
    null,
    2,
  ),
)
