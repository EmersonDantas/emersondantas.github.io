import { h } from "preact"
import { switcherHref } from "../lib.js"

export const LanguageSwitcher = (opts) => {
  const Component = ({ fileData, displayClass }) => {
    const href = switcherHref(fileData.slug, fileData.frontmatter, opts)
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
.language-switcher { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; min-width: 24px; min-height: 24px; font-family: var(--titleFont); font-size: 0.85rem; font-weight: 600; letter-spacing: 0.04em; color: var(--darkgray); border: 1px solid var(--lightgray); border-radius: 4px; padding: 0.2rem 0.5rem; background: none; }
.language-switcher:hover { color: var(--secondary); border-color: #C9A84C; }
.language-switcher:focus-visible { outline: 2px solid var(--secondary); outline-offset: 2px; }
`
  return Component
}
