import { h } from "preact"

const POST_SLUG = /^(en\/)?posts\/.+/

export const MarginNote = (opts) => {
  const label = opts?.label ?? "Nota de margem"
  const Component = ({ fileData, displayClass }) => {
    const slug = fileData?.slug ?? ""
    if (!POST_SLUG.test(slug)) return null
    const desc = fileData?.frontmatter?.description
    if (typeof desc !== "string" || desc.trim().length === 0) return null
    return h(
      "div",
      {
        class: `margin-note ${displayClass ?? ""}`.trim(),
        role: "note",
        "aria-label": label,
      },
      h("p", { class: "margin-note-kicker" }, label),
      h("p", { class: "margin-note-body" }, desc.trim()),
    )
  }
  return Component
}
