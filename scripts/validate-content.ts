// Checks the frontmatter contract of every post before the site is built.
// Usage: tsx scripts/validate-content.ts <contentRoot>
// Exit 1 with one line per problem: "<file>: <field> <message>".
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs"
import path from "node:path"
import matter from "gray-matter"

export const TAGS: Record<string, string[]> = {
  pt: ["tecnologia", "vida", "filosofia", "livros"],
  en: ["technology", "life", "philosophy", "books"],
}

// Quartz nests tags on "/". A book subtag (livros/<slug>, books/<slug>) is allowed on top of
// TAGS; the slug is one lowercase ASCII kebab-case segment, so tecnologia/ia stays refused.
const BOOK_ROOT: Record<string, string> = { pt: "livros", en: "books" }
const BOOK_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function isBookSubtag(lang: string, tag: string): boolean {
  const root = BOOK_ROOT[lang]
  if (!root) return false
  const prefix = `${root}/`
  if (!tag.startsWith(prefix)) return false
  return BOOK_SLUG_RE.test(tag.slice(prefix.length))
}

export interface Problem {
  file: string
  field: string
  message: string
}

function markdownFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return markdownFiles(full)
    return name.endsWith(".md") ? [full] : []
  })
}

// gray-matter's default engines eval `---js` / `---javascript` frontmatter. Content comes from
// pull requests, so refuse it before it runs (Quartz refuses it too, but only at build time).
const refuseJs = (): never => {
  throw new Error("must be YAML; JavaScript frontmatter (---js) is not allowed")
}
export function readFrontmatter(file: string): Record<string, unknown> {
  return matter(readFileSync(file, "utf8"), { engines: { js: refuseJs, javascript: refuseJs } })
    .data
}

// A translation is a slug inside the other build: lowercase ASCII words joined by "-" and "/".
// No leading "/", "..", scheme or host, so the switcher can never link off the site.
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/

const nonEmpty = (v: unknown) => typeof v === "string" && v.trim() !== ""

// YAML reads an unquoted 2026-12-17 as a Date at UTC midnight; a quoted one stays a string.
function isDay(v: unknown): boolean {
  if (v instanceof Date) return !isNaN(v.getTime()) && v.toISOString().endsWith("T00:00:00.000Z")
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !isNaN(d.getTime()) && d.toISOString().startsWith(v)
}

function isLinkedin(v: unknown): boolean {
  if (typeof v !== "string") return false
  try {
    const u = new URL(v)
    return (
      u.protocol === "https:" &&
      (u.hostname === "linkedin.com" || u.hostname.endsWith(".linkedin.com"))
    )
  } catch {
    return false
  }
}

function isSource(v: unknown): boolean {
  if (typeof v !== "object" || v === null) return false
  const { title, by, url } = v as Record<string, unknown>
  if (!nonEmpty(title) || (by !== undefined && !nonEmpty(by))) return false
  return url === undefined || (typeof url === "string" && /^https:\/\/[^\s/]+/.test(url))
}

export function validatePost(file: string, lang: string, data: Record<string, unknown>): Problem[] {
  const out: Problem[] = []
  const add = (field: string, message: string) => out.push({ file, field, message })
  if (!nonEmpty(data.title)) add("title", "is required")
  if (!nonEmpty(data.description)) add("description", "is required")
  // The RSS feed wraps the description in CDATA, which "]]>" would close early.
  else if (String(data.description).includes("]]>")) add("description", 'must not contain "]]>"')
  if (data.date === undefined) add("date", "is required")
  else if (!isDay(data.date)) add("date", "must be a day as YYYY-MM-DD")
  const allowed = TAGS[lang] ?? []
  const root = BOOK_ROOT[lang]
  const tagHint = root ? `${allowed.join(", ")}, or ${root}/<slug>` : allowed.join(", ")
  const tags = data.tags
  if (!Array.isArray(tags) || tags.length === 0)
    add("tags", `needs at least one of: ${allowed.join(", ")}`)
  else
    for (const t of tags) {
      const tag = String(t)
      if (allowed.includes(tag) || isBookSubtag(lang, tag)) continue
      add("tags", `"${tag}" is not allowed; use: ${tagHint}`)
    }
  // Todo post termina com as fontes. `sources: []` declara que o texto não cita nenhuma.
  if (!Array.isArray(data.sources)) add("sources", "is required; use [] when the post cites none")
  else if (!data.sources.every(isSource))
    add("sources", "each item needs a title, and url must be https:// when present")
  if (data.linkedin !== undefined && !isLinkedin(data.linkedin))
    add("linkedin", "must be an https:// URL on linkedin.com")
  if (data.draft !== undefined && typeof data.draft !== "boolean")
    add("draft", "must be true or false")
  return out
}

const OTHER: Record<string, string> = { pt: "en", en: "pt" }

// Same rule as Quartz's draft filter (quartz/plugins/builtins/drafts.ts).
const isDraft = (data: Record<string, unknown>) => data.draft === true || data.draft === "true"

// A translation must exist and, from a published page, must not be a draft: the link and
// hreflang would point to a 404 and reveal the draft's slug.
export function validateTranslation(
  file: string,
  lang: string,
  data: Record<string, unknown>,
  root: string,
): Problem[] {
  const t = data.translation
  if (t === undefined) return []
  const add = (message: string) => [{ file, field: "translation", message }]
  if (typeof t !== "string" || !SLUG_RE.test(t)) return add("must be a slug such as posts/my-post")
  const target = path.join(root, OTHER[lang], `${t}.md`)
  if (!existsSync(target)) return add(`points to ${target}, which does not exist`)
  let targetData: Record<string, unknown>
  try {
    targetData = readFrontmatter(target)
  } catch {
    return add(`points to ${target}, whose frontmatter is not valid YAML`)
  }
  if (!isDraft(data) && isDraft(targetData)) return add(`points to ${target}, which is a draft`)
  return []
}

export function validateTree(root: string): Problem[] {
  const problems: Problem[] = []
  for (const lang of Object.keys(TAGS)) {
    const postsDir = path.join(root, lang, "posts")
    for (const file of markdownFiles(path.join(root, lang))) {
      let data: Record<string, unknown>
      try {
        data = readFrontmatter(file)
      } catch (e) {
        problems.push({ file, field: "frontmatter", message: (e as Error).message })
        continue
      }
      if (file.startsWith(postsDir + path.sep)) problems.push(...validatePost(file, lang, data))
      else if (data.draft !== undefined && typeof data.draft !== "boolean")
        problems.push({ file, field: "draft", message: "must be true or false" })
      problems.push(...validateTranslation(file, lang, data, root))
    }
  }
  return problems
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const root = process.argv[2]
  if (!root) {
    console.error("usage: tsx scripts/validate-content.ts <contentRoot>")
    process.exit(2)
  }
  const problems = validateTree(root)
  for (const p of problems) console.error(`${p.file}: ${p.field} ${p.message}`)
  process.exit(problems.length ? 1 : 0)
}
