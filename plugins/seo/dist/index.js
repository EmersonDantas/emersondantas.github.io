import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { h } from "preact"
import {
  applyListingDescription,
  applyListingTitle,
  collectSitemapEntries,
  isRootSite,
  jsonLdScript,
  robotsTxt,
  sitemapXml,
  structuredData,
} from "./lib.js"

// The plugin is both a transformer and an emitter, so Quartz calls externalResources twice
// on the same build context. Register the head script once.
const headRegistered = new WeakSet()

async function writeOut(dir, name, content) {
  const file = path.join(dir, name)
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, content)
  return file
}

export const plugin = (opts) => ({
  name: "Seo",
  htmlPlugins: () => [],
  // Tag stubs and virtual listing pages never get a usable description from Quartz.
  // Fill frontmatter before Head renders so meta, OG and Twitter stay in sync.
  renderTransforms(ctx) {
    const locale = ctx?.cfg?.configuration?.locale
    return {
      before: [
        (_tree, _slug, componentData) => {
          applyListingTitle(componentData?.fileData, locale)
          applyListingDescription(componentData?.fileData, locale)
        },
      ],
    }
  },
  externalResources(ctx) {
    if (!ctx || headRegistered.has(ctx)) return {}
    headRegistered.add(ctx)
    const cfg = ctx.cfg.configuration
    return {
      additionalHead: [
        (fileData) => {
          if (!fileData?.slug || !cfg.baseUrl) return null
          const json = jsonLdScript(structuredData({ fileData, cfg, opts }))
          return h("script", {
            type: "application/ld+json",
            dangerouslySetInnerHTML: { __html: json },
          })
        },
      ],
    }
  },
  async emit(ctx, content) {
    const cfg = ctx.cfg.configuration
    const out = []
    if (cfg.baseUrl) {
      const xml = sitemapXml(collectSitemapEntries(cfg.baseUrl, content))
      out.push(await writeOut(ctx.argv.output, "sitemap.xml", xml))
    }
    if (cfg.baseUrl && isRootSite(cfg.baseUrl)) {
      out.push(await writeOut(ctx.argv.output, "robots.txt", robotsTxt(opts?.siteUrl)))
    }
    return out
  },
  async partialEmit(ctx, content) {
    return this.emit(ctx, content)
  },
})
