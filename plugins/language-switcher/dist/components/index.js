import { h } from "preact"
import { counterpartHref } from "../lib.js"

export const LanguageSwitcher = (opts) => {
  const Component = ({ fileData, displayClass }) => {
    const href = counterpartHref(fileData.slug, fileData.frontmatter, opts)
    if (!href) return null
    // data-router-ignore: the other language is another build; a full load gets its own search index
    return h(
      "a",
      {
        class: `language-switcher ${displayClass ?? ""}`.trim(),
        href,
        hreflang: opts.otherLang,
        lang: opts.otherLang,
        "aria-label": opts.ariaLabel,
        "data-router-ignore": "",
      },
      opts.label,
    )
  }
  Component.css = `
.language-switcher { font-family: var(--titleFont); font-size: 0.85rem; font-weight: 600; letter-spacing: 0.04em; color: var(--darkgray); border: 1px solid var(--lightgray); border-radius: 4px; padding: 0.15rem 0.45rem; background: none; }
.language-switcher:hover { color: var(--secondary); border-color: #C9A84C; }
`
  return Component
}
