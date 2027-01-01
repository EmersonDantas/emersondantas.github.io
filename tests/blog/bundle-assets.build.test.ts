import test from "node:test"
import assert from "node:assert/strict"
import { allTextFiles, exists, read } from "./helpers/build"

const PAGES = ["index.html", "posts/primeiro-post.html", "404.html", "en/index.html"]

test("PERF-01 each page loads one stylesheet and one script, both published", () => {
  for (const page of PAGES) {
    const html = read(page)
    const css = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)]
    const js = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
    assert.equal(css.length, 1, page)
    const href = css[0][0].match(/href="(\/static\/bundle\/site-[0-9a-f]{8}\.css)"/)?.[1]
    assert.ok(href && exists(href.slice(1)), page)
    assert.equal(js.length, 1, `${page}: ${js}`)
    assert.match(js[0], /^\/static\/bundle\/site-[0-9a-f]{8}\.js$/)
    assert.ok(exists(js[0].slice(1)), page)
  }
})

test("PERF-02 the search script is a separate file, imported on demand", () => {
  const files = allTextFiles()
  const search = [...files.keys()].filter((f) => /static\/bundle\/search-[0-9a-f]{8}\.js$/.test(f))
  assert.equal(search.length, 1)
  const site = [...files].find(([f]) => /static\/bundle\/site-[0-9a-f]{8}\.js$/.test(f))?.[1] ?? ""
  assert.ok(site.includes(`/static/bundle/${search[0].split("/").pop()}`))
  assert.doesNotMatch(site, /content-index-updated/)
  for (const page of PAGES) assert.doesNotMatch(read(page), /static\/bundle\/search-/, page)
})

test("PERF-03 the content index is requested on first use, from a URL fixed at load", () => {
  const html = read("posts/primeiro-post.html")
  assert.match(html, /new URL\("\.\.\/static\/contentIndex\.json", location\.href\)\.href/)
  assert.match(html, /then\(ok, fail\) \{ contentIndexRequest \?\?= fetch\(contentIndexUrl\)/)
  const site = [...allTextFiles()].filter(([f]) => /bundle\/site-.*\.js$/.test(f))
  for (const [file, js] of site) assert.doesNotMatch(js, /fetchData/, file)
})

test("PERF-04 internal links point at pages that exist, since prefetch trusts them", () => {
  const files = allTextFiles()
  for (const [file, html] of files) {
    if (!file.endsWith(".html")) continue
    const markup = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "")
    for (const [, raw] of markup.matchAll(/<a [^>]*href="([^"#?]+)/g)) {
      const url = new URL(raw, `https://emersondantas.eti.br/${file}`)
      if (url.hostname !== "emersondantas.eti.br") continue
      const rel = decodeURI(url.pathname).replace(/^\//, "").replace(/\/$/, "")
      const found = [rel, `${rel}.html`, `${rel}/index.html`, "index.html"].some((candidate, i) =>
        i === 3 ? rel === "" : rel !== "" && /\.\w+$/.test(candidate) && exists(candidate),
      )
      assert.ok(found, `${file} -> ${raw}`)
    }
  }
})
