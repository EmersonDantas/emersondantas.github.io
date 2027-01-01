import { h } from "preact"
import { isPost } from "../../post-list/dist/lib.js"

/** Temas com ao menos um texto, do maior para o menor. "livros/um-livro" conta em "livros". */
export function topicsWithPosts(files) {
  const counts = new Map()
  for (const file of files.filter((f) => isPost(f.slug))) {
    const topics = new Set((file.frontmatter?.tags ?? []).map((tag) => tag.split("/")[0]))
    for (const topic of topics) counts.set(topic, (counts.get(topic) ?? 0) + 1)
  }
  const nameOf = (topic) => {
    const page = files.find((f) => f.slug === `tags/${topic}` || f.slug === `tags/${topic}/index`)
    return page?.frontmatter?.title ?? topic
  }
  return [...counts]
    .map(([topic, count]) => ({ topic, count, name: nameOf(topic) }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export const TopicList = (opts) => {
  const label = opts?.label ?? "Temas"
  // O estilo fica em quartz/styles/custom.scss.
  return ({ fileData, allFiles, displayClass }) => {
    if (fileData?.slug !== "posts/index") return null
    const topics = topicsWithPosts(allFiles ?? [])
    if (topics.length === 0) return null
    return h(
      "nav",
      { class: `topic-list ${displayClass ?? ""}`.trim(), "aria-label": label },
      h("p", { "aria-hidden": "true" }, label),
      h(
        "ul",
        null,
        topics.map((t) =>
          h(
            "li",
            null,
            h("a", { href: `../tags/${t.topic}` }, t.name),
            " ",
            h("span", null, `(${t.count})`),
          ),
        ),
      ),
    )
  }
}
