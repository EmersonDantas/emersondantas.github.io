import { h } from "preact"
import { pathToRoot } from "@quartz-community/utils"
import { isPost } from "../../post-list/dist/lib.js"

export const Byline = (opts) => {
  const o = {
    prefix: "Por",
    name: "Emerson Dantas",
    role: "engenheiro de software sênior e arquiteto de soluções",
    href: "sobre",
    ...opts,
  }
  // O estilo fica em quartz/styles/custom.scss.
  return ({ fileData, displayClass }) => {
    if (!isPost(fileData?.slug)) return null
    return h(
      "p",
      { class: `byline ${displayClass ?? ""}`.trim() },
      `${o.prefix} `,
      h("a", { href: `${pathToRoot(fileData.slug)}/${o.href}` }, o.name),
      `, ${o.role}`,
    )
  }
}
