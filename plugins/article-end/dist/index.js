import { h } from "preact"

const POST_SLUG = /^posts\/(?!index$).+/

// Fontes (campo `sources`, exigido por scripts/validate-content.ts) e a nota sobre o uso de IA.
// Fica depois do artigo, fora do RSS, da busca e da conta que posiciona o anúncio.
export const ArticleEnd = (opts) => {
  const o = {
    title: "Fontes",
    empty: "Este texto não cita fontes externas.",
    note: "",
    linkLabel: "Como escrevo",
    linkHref: "sobre#como-escrevo",
    ...opts,
  }
  const Component = ({ fileData, displayClass }) => {
    const slug = fileData?.slug ?? ""
    if (!POST_SLUG.test(slug)) return null
    const sources = Array.isArray(fileData.frontmatter?.sources) ? fileData.frontmatter.sources : []
    const root = "../".repeat(slug.split("/").length - 1)
    return h(
      "section",
      { class: `article-end ${displayClass ?? ""}`.trim(), "aria-labelledby": "fontes" },
      h("h2", { id: "fontes" }, o.title),
      sources.length === 0
        ? h("p", null, o.empty)
        : h(
            "ul",
            null,
            sources.map(({ title, by, url }) =>
              h(
                "li",
                null,
                typeof url === "string" && url.startsWith("https://")
                  ? h("a", { href: url, class: "external" }, title)
                  : title,
                by ? h("span", null, `. ${by}`) : null,
              ),
            ),
          ),
      o.note
        ? h(
            "p",
            { class: "writing-note" },
            `${o.note} `,
            h("a", { href: root + o.linkHref, class: "internal" }, o.linkLabel),
          )
        : null,
    )
  }
  return Component
}
