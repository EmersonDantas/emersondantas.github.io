import { readFileSync } from "node:fs"
import path from "node:path"
import type { SocialImageOptions } from "@quartz-community/og-image"

// Capa Open Graph 1200×630 — Direção 01 "Margem & Grifo" (Emerson Dantas).
// Margens amplas protegem o conteúdo contra recortes no LinkedIn, X e celular.
// Regra de prioridade de editoria:
//   - Tecnologia / Technology (mesmo com outras tags) -> capa escura (#0F2236)
//   - Ausência de tags -> capa escura (#0F2236)
//   - Vida / Life, Filosofia / Philosophy, Livros / Books (sem Tecnologia) -> capa clara (#F8F7F4)
type ImageProps = Parameters<NonNullable<SocialImageOptions["imageStructure"]>>[0]

type Theme = {
  typography: {
    body: string | { name: string }
    header: string | { name: string }
    code?: string | { name: string }
  }
}

export type CoverTone = "dark" | "light"

export type CoverEditorial = {
  tone: CoverTone
  kicker: string
  langLabel: "PT-BR" | "EN"
}

export type FittedTitle = {
  text: string
  lines: string[]
  fontSize: number
  truncated: boolean
}

const MAX_LINES = 3
const FONT_LADDER: ReadonlyArray<{ fontSize: number; maxCharsPerLine: number }> = [
  { fontSize: 54, maxCharsPerLine: 32 },
  { fontSize: 48, maxCharsPerLine: 37 },
  { fontSize: 42, maxCharsPerLine: 43 },
  { fontSize: 38, maxCharsPerLine: 48 },
]

const LIGHT_TAGS = new Set(["vida", "life", "filosofia", "philosophy", "livros", "books"])
const TECH_TAGS = new Set(["tecnologia", "technology"])

const TAG_LABELS_PT: Record<string, string> = {
  tecnologia: "TECNOLOGIA",
  vida: "VIDA",
  filosofia: "FILOSOFIA",
  livros: "LIVROS",
}

const TAG_LABELS_EN: Record<string, string> = {
  technology: "TECHNOLOGY",
  life: "LIFE",
  philosophy: "PHILOSOPHY",
  books: "BOOKS",
}

type SatoriFont = ImageProps["fonts"][number]

let cachedBrandFonts: SatoriFont[] | null = null

function loadBrandSatoriFonts(): SatoriFont[] {
  if (cachedBrandFonts) return cachedBrandFonts
  const fontsDir = path.resolve(process.cwd(), "assets", "brand", "fonts")
  const specs: Array<{ file: string; name: string; weight: 400 | 500 }> = [
    { file: "Newsreader-Medium.ttf", name: "Newsreader", weight: 500 },
    { file: "IBMPlexMono-Regular.ttf", name: "IBM Plex Mono", weight: 400 },
    { file: "IBMPlexMono-Medium.ttf", name: "IBM Plex Mono", weight: 500 },
  ]
  const loaded: SatoriFont[] = []
  for (const s of specs) {
    try {
      const data = readFileSync(path.join(fontsDir, s.file))
      loaded.push({ name: s.name, data, weight: s.weight, style: "normal" })
    } catch {
      // Fallback gracefully if local font file is unavailable
    }
  }
  cachedBrandFonts = loaded
  return loaded
}

function ensureBrandFonts(fonts: ImageProps["fonts"] | undefined) {
  if (!Array.isArray(fonts)) return
  for (const bf of loadBrandSatoriFonts()) {
    const idx = fonts.findIndex((f) => f.name === bf.name && f.weight === bf.weight)
    if (idx === -1) {
      fonts.push(bf)
    }
  }
}

function fontName(font: string | { name: string } | undefined, fallback: string): string {
  if (!font) return fallback
  return typeof font === "string" ? font : font.name
}

function isPost(slug: string | undefined): boolean {
  return !!slug && /^(en\/)?posts\/.+/.test(slug)
}

/** Home PT e EN: cada idioma é um build Quartz separado, então o slug da capa é `index`. */
export function isHomeSlug(slug: string | undefined): boolean {
  return slug === "index" || slug === "en/index"
}

/** Primeira frase da description gerada (a abertura da home), sem o restante do parágrafo. */
export function firstSentence(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ")
  if (!clean) return ""
  const match = clean.match(/^[\s\S]+?[.!?…](?=\s|$)/)
  return (match?.[0] ?? clean).trim()
}

/**
 * Destaque da capa: posts e demais páginas usam o título; só a home troca o título
 * (nome do site) pela frase de abertura, para o nome aparecer uma vez, no rodapé.
 */
export function resolveCoverHeadline({
  title,
  description,
  slug,
}: {
  title: string
  description?: string
  slug?: string
}): string {
  if (!isHomeSlug(slug)) return title
  return firstSentence(description ?? "") || title
}

function baseTag(tag: string): string {
  return tag.trim().toLowerCase().split("/")[0] ?? ""
}

export function resolveCoverEditorial(
  tags: string[] | undefined,
  locale: string | undefined,
): CoverEditorial {
  const english = (locale ?? "pt-BR").toLowerCase().startsWith("en")
  const langLabel: "PT-BR" | "EN" = english ? "EN" : "PT-BR"
  const normalized = [...new Set((tags ?? []).map(baseTag).filter(Boolean))]

  const hasTech = normalized.some((t) => TECH_TAGS.has(t))
  const hasLight = normalized.some((t) => LIGHT_TAGS.has(t))
  // Tecnologia (ou ausência de tag) usa capa escura (#0F2236); vida, filosofia e livros usam capa clara (#F8F7F4).
  const tone: CoverTone = hasTech ? "dark" : hasLight ? "light" : "dark"

  const map = english ? TAG_LABELS_EN : TAG_LABELS_PT
  const labels = normalized.map((t) => map[t]).filter(Boolean)
  const kicker =
    labels.length > 0
      ? labels.slice(0, 2).join(" · ")
      : english
        ? "TECHNOLOGY · PHILOSOPHY · BOOKS · LIFE"
        : "TECNOLOGIA · FILOSOFIA · LIVROS · VIDA"

  return { tone, kicker, langLabel }
}

function wrapWords(title: string, maxCharsPerLine: number): string[] {
  const words = title.trim().replace(/\s+/g, " ").split(" ").filter(Boolean)
  if (words.length === 0) return [""]
  const lines: string[] = []
  let current = ""
  for (const word of words) {
    if (!current) {
      current = word
    } else if (current.length + 1 + word.length <= maxCharsPerLine) {
      current = `${current} ${word}`
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

/**
 * Ajusta o título ao limite de 3 linhas: reduz a fonte passo a passo (54 -> 48 -> 42 -> 38 px)
 * e, se ainda exceder 3 linhas no tamanho mínimo, corta na fronteira de palavra com reticências (…),
 * sem nunca partir uma palavra ao meio.
 */
export function fitCoverTitle(rawTitle: string): FittedTitle {
  const clean = rawTitle.trim().replace(/\s+/g, " ")
  if (!clean) {
    return { text: "", lines: [""], fontSize: FONT_LADDER[0].fontSize, truncated: false }
  }

  for (const step of FONT_LADDER) {
    const lines = wrapWords(clean, step.maxCharsPerLine)
    if (lines.length <= MAX_LINES) {
      return { text: lines.join(" "), lines, fontSize: step.fontSize, truncated: false }
    }
  }

  const minStep = FONT_LADDER[FONT_LADDER.length - 1]
  const allLines = wrapWords(clean, minStep.maxCharsPerLine)
  const kept = allLines.slice(0, MAX_LINES - 1)
  const remainingWords = allLines
    .slice(MAX_LINES - 1)
    .join(" ")
    .split(" ")
    .filter(Boolean)
  const maxLast = minStep.maxCharsPerLine - 1 // reserva 1 caractere para "…"

  let last = ""
  for (const word of remainingWords) {
    const candidate = last ? `${last} ${word}` : word
    if (candidate.length <= maxLast) {
      last = candidate
    } else {
      break
    }
  }
  if (!last && remainingWords.length > 0) {
    last = remainingWords[0]
  }
  last = last.replace(/[,;:\-—–\s]+$/u, "") + "…"
  const lines = [...kept, last]
  return { text: lines.join(" "), lines, fontSize: minStep.fontSize, truncated: true }
}

function formatCoverDate(rawDate: Date | undefined, locale: string): string | null {
  if (!rawDate || Number.isNaN(rawDate.getTime())) return null
  return rawDate.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  })
}

export const socialImage = ({ cfg, title, description, fileData, fonts }: ImageProps) => {
  // Garante que o Satori do build use exatamente Newsreader 500 + IBM Plex Mono 400/500 (F7).
  ensureBrandFonts(fonts)

  const theme = cfg.theme as Theme
  const locale = cfg.locale ?? "pt-BR"
  const headerFont = fontName(theme.typography.header, "Newsreader")
  const codeFont = fontName(theme.typography.code, "IBM Plex Mono")
  const post = isPost(fileData.slug)
  const tags = Array.isArray(fileData.frontmatter?.tags)
    ? (fileData.frontmatter?.tags as string[])
    : []
  const editorial = resolveCoverEditorial(tags, locale)
  const fitted = fitCoverTitle(resolveCoverHeadline({ title, description, slug: fileData.slug }))

  const dateType = (fileData as { defaultDateType?: string }).defaultDateType ?? "created"
  const rawDate = (fileData.dates as Record<string, Date> | undefined)?.[dateType]
  const formattedDate = post ? formatCoverDate(rawDate, locale) : null
  const rightMeta = formattedDate
    ? `${formattedDate} · ${editorial.langLabel}`
    : editorial.langLabel

  const isDark = editorial.tone === "dark"
  const bg = isDark ? "#0F2236" : "#F8F7F4"
  const titleColor = isDark ? "#F8F7F4" : "#0F2236"
  const kickerColor = isDark ? "#D4B15F" : "#7A5D18"
  const mutedColor = isDark ? "#AFBECC" : "#525D6A"
  const dividerColor = isDark ? "rgba(175, 190, 204, 0.24)" : "#E2DFD7"
  const ruleColor = "#B8923A"

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        width: "100%",
        height: "100%",
        backgroundColor: bg,
        padding: "66px 78px",
        fontFamily: codeFont,
      }}
    >
      {/* Filete vertical único de margem (Margem & Grifo — F8) */}
      <div
        style={{
          display: "flex",
          width: "5px",
          height: "100%",
          backgroundColor: ruleColor,
          flexShrink: 0,
        }}
      />

      {/* Coluna editorial */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
          height: "100%",
          paddingLeft: "42px",
        }}
      >
        {/* Topo: editoria + data/idioma em IBM Plex Mono */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: codeFont,
              fontSize: 18,
              fontWeight: 500,
              letterSpacing: "0.1em",
              color: kickerColor,
            }}
          >
            {editorial.kicker}
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: codeFont,
              fontSize: 17,
              fontWeight: 400,
              color: mutedColor,
            }}
          >
            {rightMeta}
          </div>
        </div>

        {/* Título ajustado (máx. 3 linhas, sem cortar palavra no meio) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            maxWidth: "960px",
          }}
        >
          {fitted.lines.map((line, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                fontFamily: headerFont,
                fontSize: fitted.fontSize,
                fontWeight: 500,
                lineHeight: 1.16,
                letterSpacing: "-0.015em",
                color: titleColor,
              }}
            >
              {line}
            </div>
          ))}
        </div>

        {/* Rodapé: assinatura tipográfica (sem filete duplicado) + domínio em IBM Plex Mono */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            paddingTop: "24px",
            borderTop: `1px solid ${dividerColor}`,
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: headerFont,
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: "-0.012em",
              color: titleColor,
            }}
          >
            Emerson Dantas
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: codeFont,
              fontSize: 18,
              fontWeight: 400,
              color: mutedColor,
            }}
          >
            emersondantas.eti.br
          </div>
        </div>
      </div>
    </div>
  )
}
