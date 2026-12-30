import { h } from "preact"

const rssIcon = h(
  "svg",
  {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    width: 16,
    height: 16,
    "aria-hidden": "true",
    focusable: "false",
    fill: "currentColor",
  },
  h("circle", { cx: "6.18", cy: "17.82", r: "2.18" }),
  h("path", {
    d: "M4 4.44v2.83c7.03 0 12.73 5.7 12.73 12.73h2.83c0-8.59-6.97-15.56-15.56-15.56zm0 5.66v2.83c3.9 0 7.07 3.17 7.07 7.07h2.83c0-5.47-4.43-9.9-9.9-9.9z",
  }),
)

export const RssLink = (opts) => {
  const label = opts?.label ?? "RSS"
  const ariaLabel = opts?.ariaLabel ?? label
  const Component = ({ cfg, displayClass }) => {
    const href = cfg?.baseUrl
      ? `https://${String(cfg.baseUrl).replace(/\/$/, "")}/index.xml`
      : "index.xml"
    return h(
      "div",
      { class: `site-footer ${displayClass ?? ""}`.trim() },
      h(
        "a",
        {
          class: "rss-link",
          href,
          type: "application/rss+xml",
          "aria-label": ariaLabel,
          // The SPA router would otherwise fetch the XML as if it were a page.
          "data-router-ignore": "",
        },
        rssIcon,
        h("span", null, label),
      ),
    )
  }
  Component.css = `
.site-footer { box-sizing: border-box; }
.site-footer .rss-link { display: inline-flex; align-items: center; gap: 0.4rem; }
`
  return Component
}
