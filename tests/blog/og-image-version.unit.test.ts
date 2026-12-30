import { test } from "node:test"
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import {
  OG_HASH_LENGTH,
  applyOgImageVersions,
  collectOgImageVersions,
  ogImageVersion,
  versionOgImageUrls,
} from "../../scripts/og-image-version.mjs"

test("OG-01 o hash da capa usa os primeiros caracteres do sha256 dos bytes", () => {
  const bytes = Buffer.from("capa-og-estavel")
  const expected = createHash("sha256").update(bytes).digest("hex").slice(0, OG_HASH_LENGTH)
  assert.equal(ogImageVersion(bytes), expected)
  assert.equal(ogImageVersion(bytes), ogImageVersion(Buffer.from("capa-og-estavel")))
  assert.equal(ogImageVersion(bytes).length, OG_HASH_LENGTH)
  assert.match(ogImageVersion(bytes), /^[0-9a-f]+$/)
  assert.notEqual(ogImageVersion(bytes), ogImageVersion(Buffer.from("capa-og-diferente")))
})

test("OG-02 versionOgImageUrls acrescenta ?v= em og:image, twitter:image e JSON-LD", () => {
  const hash = "abc123def456"
  const versions = new Map([["/index-og-image.webp", hash]])
  const html = [
    `<meta property="og:image" content="https://emersondantas.eti.br/index-og-image.webp"/>`,
    `<meta property="og:image:url" content="https://emersondantas.eti.br/index-og-image.webp"/>`,
    `<meta property="og:image:secure_url" content="https://emersondantas.eti.br/index-og-image.webp"/>`,
    `<meta name="twitter:image" content="https://emersondantas.eti.br/index-og-image.webp"/>`,
    `<script type="application/ld+json">{"image":"https://emersondantas.eti.br/index-og-image.webp"}</script>`,
  ].join("")
  const versioned = versionOgImageUrls(html, versions)
  const expected = `https://emersondantas.eti.br/index-og-image.webp?v=${hash}`
  assert.equal([...versioned.matchAll(new RegExp(expected.replace("?", "\\?"), "g"))].length, 5)
  assert.doesNotMatch(versioned, /index-og-image\.webp"/)
  assert.equal(versionOgImageUrls(versioned, versions), versioned)
})

test("OG-03 applyOgImageVersions lê os bytes gerados e reescreve o HTML", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "og-version-"))
  mkdirSync(path.join(dir, "posts"))
  const home = Buffer.from("home-bytes")
  const post = Buffer.from("post-bytes")
  writeFileSync(path.join(dir, "index-og-image.webp"), home)
  writeFileSync(path.join(dir, "posts", "nota-og-image.webp"), post)
  writeFileSync(
    path.join(dir, "index.html"),
    `<meta property="og:image" content="https://emersondantas.eti.br/index-og-image.webp"/>`,
  )
  writeFileSync(
    path.join(dir, "posts", "nota.html"),
    `<meta name="twitter:image" content="https://emersondantas.eti.br/posts/nota-og-image.webp"/>`,
  )

  const versions = collectOgImageVersions(dir)
  assert.equal(versions.get("/index-og-image.webp"), ogImageVersion(home))
  assert.equal(versions.get("/posts/nota-og-image.webp"), ogImageVersion(post))
  assert.notEqual(versions.get("/index-og-image.webp"), versions.get("/posts/nota-og-image.webp"))

  applyOgImageVersions(dir)
  assert.match(
    readFileSync(path.join(dir, "index.html"), "utf8"),
    new RegExp(`index-og-image\\.webp\\?v=${ogImageVersion(home)}`),
  )
  writeFileSync(path.join(dir, "index-og-image.webp"), Buffer.from("home-bytes-changed"))
  applyOgImageVersions(dir)
  assert.match(
    readFileSync(path.join(dir, "index.html"), "utf8"),
    new RegExp(`index-og-image\\.webp\\?v=${ogImageVersion(Buffer.from("home-bytes-changed"))}`),
  )
  assert.doesNotMatch(
    readFileSync(path.join(dir, "index.html"), "utf8"),
    new RegExp(`index-og-image\\.webp\\?v=${ogImageVersion(home)}`),
  )
})
