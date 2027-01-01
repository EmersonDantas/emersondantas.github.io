import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readdirSync } from "node:fs"
import path from "node:path"
import { builtSite, read } from "./helpers/build"

test("FONT-01 PT, EN and 404 pages inline the self-hosted faces with absolute URLs", () => {
  for (const page of [
    "index.html",
    "en/index.html",
    "posts/primeiro-post.html",
    "en/posts/first-post.html",
    "404.html",
    "en/404.html",
    "tags/vida.html",
  ]) {
    const html = read(page)
    assert.match(html, /<style data-persist>@font-face\{font-family:"Newsreader"/, page)
    assert.match(html, /url\("\/static\/fonts\/newsreader-latin\.[0-9a-f]{8}\.woff2"\)/, page)
    assert.match(html, /url\("\/static\/fonts\/source-serif-4-latin\.[0-9a-f]{8}\.woff2"\)/, page)
    assert.match(
      html,
      /<link rel="preload" as="font" type="font\/woff2" href="\/static\/fonts\/newsreader-latin\.[0-9a-f]{8}\.woff2" crossorigin data-persist\/?>/,
      page,
    )
    assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net/, page)
  }
})

test("FONT-02 the build publishes hashed WOFF2 files and the OFL licenses", () => {
  const dir = path.join(builtSite(), "static", "fonts")
  const files = readdirSync(dir)
  for (const prefix of [
    "newsreader-latin.",
    "source-serif-4-latin.",
    "source-serif-4-italic-latin.",
    "ibm-plex-sans-latin.",
    "ibm-plex-mono-400-latin.",
    "ibm-plex-mono-500-latin.",
    "ibm-plex-mono-600-latin.",
  ]) {
    assert.ok(
      files.some((name) => name.startsWith(prefix) && name.endsWith(".woff2")),
      prefix,
    )
  }
  for (const license of [
    "OFL-Newsreader.txt",
    "OFL-SourceSerif4.txt",
    "OFL-IBMPlexSans.txt",
    "OFL-IBMPlexMono.txt",
  ]) {
    assert.ok(existsSync(path.join(dir, license)), license)
  }
})
