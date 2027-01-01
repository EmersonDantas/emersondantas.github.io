// Pages live in two Quartz builds: PT at "/" and EN at "/en/". Links between them are
// absolute paths, since neither build knows the other's files.

const join = (base, slug) => (slug === "index" ? base : base + slug)

// A tag with child tags is emitted as tags/<tag>/index. The public address, and the tagMap
// key, stay tags/<tag>: hosts serve the index file at the directory.
const publicSlug = (slug) =>
  typeof slug === "string" && slug.endsWith("/index") ? slug.slice(0, -"/index".length) : slug

// The posts page has the same address in both builds, with the slash its canonical link uses.
const POSTS_PAGE = "posts/index"

/** Path of the same page in the other language, or null when it has none. */
export function counterpartHref(slug, frontmatter, opts) {
  const translation = frontmatter?.translation
  if (typeof translation === "string" && translation !== "")
    return join(opts.otherBase, translation)
  if (slug === "index") return opts.otherBase
  if (slug === POSTS_PAGE) return `${opts.otherBase}posts/`
  if (typeof slug === "string" && slug.startsWith("tags/")) {
    const other = opts.tagMap?.[publicSlug(slug.slice("tags/".length))]
    if (other) return join(opts.otherBase, `tags/${other}`)
  }
  return null
}

/** Switcher target: the counterpart when it exists, otherwise the other language's home. */
export function switcherHref(slug, frontmatter, opts) {
  return counterpartHref(slug, frontmatter, opts) ?? opts.otherBase
}

/** Path of this page in its own build. */
export const selfHref = (slug, opts) =>
  slug === POSTS_PAGE ? `${opts.selfBase}posts/` : join(opts.selfBase, publicSlug(slug))
