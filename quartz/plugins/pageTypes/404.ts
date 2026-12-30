import { QuartzPageTypePlugin } from "../types"
import { match } from "./matchers"
import { NotFound } from "../../components"
import { defaultProcessedContent } from "../vfile"
import { FullSlug } from "../../util/path"

function notFoundTitle(locale: string | undefined): string {
  return (locale ?? "").toLowerCase().startsWith("pt") ? "Página não encontrada" : "Page not found"
}

export const NotFoundPageType: QuartzPageTypePlugin = () => ({
  name: "404",
  priority: -1,
  match: match.none(),
  generate({ cfg }) {
    const notFound = notFoundTitle(cfg.locale)
    const slug = "404" as FullSlug
    const [, vfile] = defaultProcessedContent({
      slug,
      text: notFound,
      description: notFound,
      frontmatter: { title: notFound, tags: [] },
      unlisted: true,
    })

    return [
      {
        slug,
        title: notFound,
        data: vfile.data,
      },
    ]
  },
  layout: "404",
  // Same reading column as the rest of the site, with header and navigation.
  // GitHub Pages still serves this file as HTTP 404.
  frame: "full-width",
  body: NotFound,
})
