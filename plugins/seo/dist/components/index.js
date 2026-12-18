import { h } from "preact"
import { pathToRoot } from "@quartz-community/utils"

/**
 * Site name in the header. On the home page it is the only h1; everywhere else it is
 * not a heading, so the article title stays the first heading. The class and CSS are
 * the ones @quartz-community/page-title used, so the type does not change the look.
 */
export const SiteTitle = () => {
  const Component = ({ fileData, cfg, displayClass }) => {
    const title = cfg?.pageTitle ?? "Emerson Dantas"
    const isHome = fileData.slug === "index"
    return h(
      isHome ? "h1" : "div",
      { class: `page-title ${displayClass ?? ""}`.trim() },
      h("a", { href: pathToRoot(fileData.slug) }, title),
    )
  }
  Component.css = `
.page-title {
  font-size: 1.75rem;
  margin: 0;
  font-family: var(--titleFont);
}
`
  return Component
}
