import { h } from "preact"

export const LinkedinNote = (opts) => {
  const label = opts?.label ?? "LinkedIn"
  const Component = ({ fileData, displayClass }) => {
    const url = fileData.frontmatter?.linkedin
    // scripts/validate-content.ts enforces https://*.linkedin.com; never render another scheme
    if (typeof url !== "string" || !url.startsWith("https://")) return null
    return h(
      "p",
      { class: `linkedin-note ${displayClass ?? ""}`.trim() },
      h("a", { href: url, class: "external", target: "_blank", rel: "noopener noreferrer" }, label),
    )
  }
  Component.css = `
.linkedin-note { margin-top: 2.5rem; padding-top: 1rem; border-top: 1px solid var(--lightgray); font-family: var(--titleFont); font-size: 0.9rem; color: var(--gray); }
`
  return Component
}
