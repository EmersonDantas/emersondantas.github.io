import { h } from "preact"
import { formatDate } from "@quartz-community/utils"
import { sortPosts, readingMinutes } from "../lib.js"

export const PostList = (opts) => {
  const emptyText = opts?.emptyText ?? ""
  const readingTime = opts?.readingTime ?? "{n} min"
  const Component = ({ allFiles, cfg, displayClass }) => {
    const posts = sortPosts(allFiles ?? [])
    const cls = `post-list ${displayClass ?? ""}`.trim()
    if (posts.length === 0)
      return h("section", { class: cls }, h("p", { class: "post-list-empty" }, emptyText))
    return h(
      "section",
      { class: cls },
      h(
        "ul",
        null,
        posts.map((p) => {
          // "livros/um-livro" aparece só como "livros".
          const tag = p.frontmatter?.tags?.[0]?.split("/")[0]
          const date = p.dates?.created
          return h(
            "li",
            { class: "post-item" },
            h(
              "p",
              { class: "post-meta" },
              date
                ? h(
                    "time",
                    { datetime: date.toISOString() },
                    formatDate(date, cfg?.locale ?? "en-US"),
                  )
                : null,
              h("span", null, readingTime.replace("{n}", String(readingMinutes(p.text)))),
              tag ? h("a", { class: "post-tag", href: `./tags/${tag}` }, tag) : null,
            ),
            h("h3", { class: "post-title" }, h("a", { href: `./${p.slug}` }, p.frontmatter?.title)),
            h("p", { class: "post-description" }, p.frontmatter?.description),
          )
        }),
      ),
    )
  }
  Component.css = `
.post-list ul { list-style: none; padding: 0; margin: 2rem 0 0; }
.post-item { padding: 1.25rem 0; border-top: 1px solid var(--lightgray); }
.post-meta { margin: 0; display: flex; flex-wrap: wrap; gap: 0.75rem; font-family: var(--titleFont); font-size: 0.85rem; color: var(--gray); }
.post-tag { color: var(--secondary); background: none; }
.post-title { margin: 0.35rem 0; font-size: 1.3rem; }
.post-title a { color: var(--dark); background: none; }
.post-description { margin: 0; color: var(--darkgray); }
.post-list-empty { color: var(--gray); font-style: italic; }
`
  return Component
}
