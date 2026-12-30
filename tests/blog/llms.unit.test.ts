import { test } from "node:test"
import assert from "node:assert/strict"
import {
  OPENING,
  parseRssItems,
  publishedPosts,
  renderLlmsTxt,
  sitemapLocs,
} from "../../scripts/llms-txt.mjs"

const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <item>
      <title>Segundo &amp; post &#039;teste&#039;</title>
      <link>https://emersondantas.eti.br/posts/segundo-post</link>
      <description><![CDATA[ Resumo do segundo post. ]]></description>
    </item>
    <item>
      <title>Rascunho secreto de teste</title>
      <link>https://emersondantas.eti.br/posts/rascunho-secreto</link>
      <description><![CDATA[ Este rascunho nunca pode ser publicado. ]]></description>
    </item>
    <item>
      <title>Sobre</title>
      <link>https://emersondantas.eti.br/sobre</link>
      <description><![CDATA[ Página sobre. ]]></description>
    </item>
  </channel>
</rss>`

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://emersondantas.eti.br/posts/segundo-post</loc></url>
  <url><loc>https://emersondantas.eti.br/sobre</loc></url>
</urlset>`

test("LLMS-01 RSS items keep title, absolute URL and description", () => {
  const items = parseRssItems(rss)
  assert.equal(items[0].title, "Segundo & post 'teste'")
  assert.equal(items[0].url, "https://emersondantas.eti.br/posts/segundo-post")
  assert.equal(items[0].description, "Resumo do segundo post.")
})

test("LLMS-02 published posts are the RSS items that the sitemap also lists", () => {
  const posts = publishedPosts({
    rssXml: rss,
    sitemapXml: sitemap,
    postUrl: /^https:\/\/emersondantas\.eti\.br\/posts\/[a-z0-9-]+$/,
  })
  assert.deepEqual(
    posts.map((post) => post.url),
    ["https://emersondantas.eti.br/posts/segundo-post"],
  )
  assert.ok(!posts.some((post) => post.url.includes("rascunho")))
  assert.deepEqual(sitemapLocs(sitemap), [
    "https://emersondantas.eti.br/posts/segundo-post",
    "https://emersondantas.eti.br/sobre",
  ])
})

test("LLMS-03 rendered llms.txt follows the spec order and approved opening lines", () => {
  const pt = renderLlmsTxt({
    lang: "pt",
    posts: [
      {
        title: "Segundo post de teste",
        url: "https://emersondantas.eti.br/posts/segundo-post",
        description: "Resumo do segundo post, sobre a vida.",
      },
    ],
    includeAbout: true,
  })
  assert.match(pt, /^# Emerson Dantas\n/)
  assert.match(pt, new RegExp(`^> ${OPENING.pt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "m"))
  assert.match(
    pt,
    /^- \[Segundo post de teste\]\(https:\/\/emersondantas\.eti\.br\/posts\/segundo-post\): Resumo do segundo post, sobre a vida\.$/m,
  )
  assert.match(pt, /^- \[Sobre\]\(https:\/\/emersondantas\.eti\.br\/sobre\): /m)
  assert.match(pt, /^- \[RSS\]\(https:\/\/emersondantas\.eti\.br\/index\.xml\): /m)
  assert.ok(pt.indexOf("# Emerson Dantas") < pt.indexOf(`> ${OPENING.pt}`))
  assert.ok(pt.indexOf(`> ${OPENING.pt}`) < pt.indexOf("## Posts"))
  assert.ok(pt.indexOf("## Posts") < pt.indexOf("## Sobre"))
  assert.ok(pt.indexOf("## Sobre") < pt.indexOf("## RSS"))
  assert.ok(pt.indexOf("## RSS") < pt.indexOf("## Outros idiomas"))
  assert.match(
    pt,
    /^- \[llms\.txt em inglês\]\(https:\/\/emersondantas\.eti\.br\/en\/llms\.txt\): /m,
  )
  assert.doesNotMatch(pt, /^## Optional$/m)

  const en = renderLlmsTxt({ lang: "en", posts: [], includeAbout: true })
  assert.match(en, new RegExp(`^> ${OPENING.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "m"))
  assert.match(en, /^- \[About\]\(https:\/\/emersondantas\.eti\.br\/en\/about\): /m)
  assert.match(en, /^- \[RSS\]\(https:\/\/emersondantas\.eti\.br\/en\/index\.xml\): /m)
  assert.match(en, /^## Other languages$/m)
  assert.match(
    en,
    /^- \[llms\.txt in Portuguese\]\(https:\/\/emersondantas\.eti\.br\/llms\.txt\): /m,
  )
  assert.doesNotMatch(en, /^## Optional$/m)
})
