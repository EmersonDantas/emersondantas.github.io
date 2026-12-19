import type { SocialImageOptions } from "@quartz-community/og-image"

// Social preview with a wide side margin. LinkedIn and other apps crop the
// edges of the 1200x630 image on mobile, so text stays inside a centered area.
type ImageProps = Parameters<NonNullable<SocialImageOptions["imageStructure"]>>[0]

const SIDE = 120

type Theme = {
  colors: Record<string, Record<string, string>>
  typography: { body: string | { name: string }; header: string | { name: string } }
}

function fontName(font: string | { name: string }): string {
  return typeof font === "string" ? font : font.name
}

function isPost(slug: string | undefined): boolean {
  return !!slug && /^(en\/)?posts\/.+/.test(slug)
}

function readingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

export const socialImage = ({
  cfg,
  userOpts,
  title,
  description,
  fileData,
  iconBase64,
}: ImageProps) => {
  const theme = cfg.theme as Theme
  const locale = cfg.locale ?? "pt-BR"
  const colors = theme.colors[userOpts.colorScheme]
  const bodyFont = fontName(theme.typography.body)
  const headerFont = fontName(theme.typography.header)
  const post = isPost(fileData.slug)
  const dateType = (fileData as { defaultDateType?: string }).defaultDateType ?? "created"
  const rawDate = (fileData.dates as Record<string, Date> | undefined)?.[dateType]
  const date =
    post && rawDate
      ? rawDate.toLocaleDateString(locale, { year: "numeric", month: "short", day: "2-digit" })
      : null
  const minutes = post ? readingMinutes(fileData.text ?? "") : null
  const english = locale.startsWith("en")

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        height: "100%",
        width: "100%",
        backgroundColor: colors.light,
        padding: `56px ${SIDE}px`,
        fontFamily: bodyFont,
        borderTop: "10px solid #C9A84C",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
        {iconBase64 && (
          <img src={iconBase64} alt="" width={48} height={48} style={{ borderRadius: "50%" }} />
        )}
        <div style={{ display: "flex", fontSize: 28, color: colors.gray }}>{cfg.baseUrl}</div>
      </div>
      <div style={{ display: "flex", marginBottom: "24px" }}>
        <h1
          style={{
            margin: 0,
            fontSize: title.length > 32 ? 58 : 68,
            fontFamily: headerFont,
            fontWeight: 700,
            color: colors.dark,
            lineHeight: 1.15,
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 2,
            overflow: "hidden",
          }}
        >
          {title}
        </h1>
      </div>
      <div style={{ display: "flex", fontSize: 32, color: colors.darkgray, lineHeight: 1.4 }}>
        <p
          style={{
            margin: 0,
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 3,
            overflow: "hidden",
          }}
        >
          {description}
        </p>
      </div>
      {date && (
        <div
          style={{
            display: "flex",
            gap: "32px",
            marginTop: "32px",
            fontSize: 26,
            color: colors.gray,
          }}
        >
          <div style={{ display: "flex" }}>{date}</div>
          <div style={{ display: "flex" }}>
            {english ? `${minutes} min read` : `${minutes} min de leitura`}
          </div>
        </div>
      )}
    </div>
  )
}
