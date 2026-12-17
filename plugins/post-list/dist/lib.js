// posts/index is the generated folder listing, not a post
export const isPost = (slug) => typeof slug === "string" && slug.startsWith("posts/") && !slug.endsWith("/index")

const created = (f) => f.dates?.created?.getTime?.() ?? 0

/** Published posts, newest `date` first; ties by title. */
export const sortPosts = (files) =>
  files
    .filter((f) => isPost(f.slug))
    .sort((a, b) => created(b) - created(a) || String(a.frontmatter?.title).localeCompare(String(b.frontmatter?.title)))

/** Same rule as the post page's reading time: 200 words per minute, rounded up, at least 1. */
export const readingMinutes = (text) =>
  Math.max(1, Math.ceil((String(text ?? "").match(/\S+/g)?.length ?? 0) / 200))
