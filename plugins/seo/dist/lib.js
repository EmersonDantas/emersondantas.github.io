import { joinSegments, simplifySlug } from "@quartz-community/utils"

/** Public URL of a page, matching the canonical link Quartz writes in <head>. */
export function pageUrl(baseUrl, slug) {
  const url = new URL(`https://${baseUrl}`)
  return joinSegments(url.toString(), encodeURI(simplifySlug(slug)))
}

/** The Portuguese build is the site root; the English build is served under /en. */
export function isRootSite(baseUrl) {
  return typeof baseUrl === "string" && !baseUrl.includes("/")
}

export function isPostSlug(slug) {
  return typeof slug === "string" && slug.startsWith("posts/") && !slug.endsWith("/index")
}

function escapeXml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

/** JSON-LD safe to drop into a script tag: `<` cannot close the element. */
export function jsonLdScript(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}

function cleanText(value) {
  if (typeof value !== "string") return undefined
  const trimmed = value.trim()
  return trimmed === "" ? undefined : trimmed
}

function descriptionOf(fileData) {
  const frontmatter = fileData.frontmatter ?? {}
  return (
    cleanText(frontmatter.socialDescription) ??
    cleanText(frontmatter.description) ??
    cleanText(fileData.description)
  )
}

/** A date the page actually declares, not the build-time stand-in. */
function realIso(fileData, type) {
  const date = fileData.dates?.[type]
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return undefined
  if (Array.isArray(fileData.fallbackDates) && fileData.fallbackDates.includes(type))
    return undefined
  return date.toISOString()
}

function sameAsOf(opts) {
  const list = Array.isArray(opts?.sameAs) ? opts.sameAs : []
  return list.filter((url) => typeof url === "string" && url.startsWith("https://"))
}

function person(name, siteUrl, sameAs) {
  return {
    "@type": "Person",
    name,
    url: siteUrl,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  }
}

/** WebSite + Person on ordinary pages, BlogPosting on posts. Real fields only. */
export function structuredData({ fileData, cfg, opts }) {
  const siteUrl = String(opts?.siteUrl ?? "https://emersondantas.eti.br").replace(/\/$/, "")
  const name = cfg?.pageTitle || "Emerson Dantas"
  const sameAs = sameAsOf(opts)
  const slug = fileData.slug
  const inLanguage = cfg?.locale
  const description = descriptionOf(fileData)

  if (isPostSlug(slug)) {
    const url = pageUrl(cfg.baseUrl, slug)
    const headline = cleanText(fileData.frontmatter?.title) ?? name
    const datePublished = realIso(fileData, "published") ?? realIso(fileData, "created")
    const keywords = (fileData.frontmatter?.tags ?? []).filter(
      (tag) => typeof tag === "string" && tag !== "",
    )
    return {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline,
      ...(description ? { description } : {}),
      ...(datePublished ? { datePublished } : {}),
      ...(inLanguage ? { inLanguage } : {}),
      url,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      author: person(name, siteUrl, sameAs),
      ...(keywords.length > 0 ? { keywords } : {}),
    }
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name,
        url: siteUrl,
        ...(description ? { description } : {}),
        ...(inLanguage ? { inLanguage } : {}),
      },
      person(name, siteUrl, sameAs),
    ],
  }
}

/** One <loc> per page that this build emits, including unlisted and empty tag pages. */
export function collectSitemapEntries(baseUrl, content) {
  const byLoc = new Map()
  for (const item of content ?? []) {
    const data = item?.[1]?.data ?? {}
    const slug = data.slug
    if (typeof slug !== "string" || slug === "" || slug === "404") continue
    const loc = pageUrl(baseUrl, slug)
    const lastmod = realIso(data, "published") ?? realIso(data, "created")
    const prev = byLoc.get(loc)
    if (!prev || (!prev.lastmod && lastmod))
      byLoc.set(loc, { loc, ...(lastmod ? { lastmod } : {}) })
  }
  return [...byLoc.values()].sort((a, b) => a.loc.localeCompare(b.loc))
}

export function sitemapXml(entries) {
  const urls = entries
    .map((entry) => {
      const lastmod = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ""
      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${lastmod}\n  </url>`
    })
    .join("\n")
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function robotsTxt(siteUrl) {
  const origin = String(siteUrl).replace(/\/$/, "")
  return `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`
}
