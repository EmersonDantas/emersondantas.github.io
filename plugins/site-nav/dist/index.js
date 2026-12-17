import { h } from "preact"
import { pathToRoot } from "@quartz-community/utils"

/** Joins a site-root-relative target ("", "sobre", "tags/vida") to the page's path to root. */
export function navHref(slug, target) {
  const root = pathToRoot(slug)
  return target === "" ? root : `${root}/${target}`
}

function isCurrent(slug, target) {
  return target === "" ? slug === "index" : slug === target
}

export const SiteNav = (opts) => {
  const links = opts?.links ?? []
  const Component = ({ fileData, displayClass }) =>
    h(
      "nav",
      { class: `site-nav ${displayClass ?? ""}`.trim() },
      h(
        "ul",
        null,
        links.map((l) =>
          h(
            "li",
            null,
            h(
              "a",
              {
                href: navHref(fileData.slug, l.href),
                "aria-current": isCurrent(fileData.slug, l.href) ? "page" : undefined,
              },
              l.label,
            ),
          ),
        ),
      ),
    )
  Component.css = `
.site-nav ul { list-style: none; display: flex; flex-wrap: wrap; gap: 0.25rem 1.1rem; margin: 0; padding: 0; }
.site-nav a { font-family: var(--titleFont); font-size: 0.95rem; color: var(--darkgray); background: none; }
.site-nav a:hover, .site-nav a[aria-current="page"] { color: var(--secondary); }
.site-nav a[aria-current="page"] { text-decoration: underline; text-decoration-color: #C9A84C; text-underline-offset: 6px; }
`
  return Component
}
