import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import YAML from "yaml"
import { h } from "preact"
import { render } from "preact-render-to-string"
import { PostList } from "../../plugins/post-list/dist/components/index.js"

const cfg = YAML.parse(readFileSync("quartz.config.yaml", "utf8"))
const colors = cfg.configuration.theme.colors

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}
function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

test("UI-02 text and link colors reach 4.5:1 against the background in both themes", () => {
  for (const mode of ["lightMode", "darkMode"]) {
    const c = colors[mode]
    for (const key of ["darkgray", "dark", "gray", "secondary", "tertiary"]) {
      const ratio = contrast(c[key], c.light)
      assert.ok(ratio >= 4.5, `${mode}.${key} ${c[key]} on ${c.light}: ${ratio.toFixed(2)}`)
    }
  }
})

const NAVY = /#0b1d32/i
const GOLD = /#c9a84c/i

test("UI-03 navy and gold are never the page background", () => {
  for (const mode of ["lightMode", "darkMode"]) {
    assert.doesNotMatch(colors[mode].light, NAVY)
    assert.doesNotMatch(colors[mode].light, GOLD)
  }
  const css = [
    readFileSync("quartz/styles/custom.scss", "utf8"),
    ...readdirSync("plugins").map((p) => readFileSync(path.join("plugins", p, "dist/components/index.js"), "utf8")),
  ].join("\n")
  for (const decl of css.match(/background(-color)?\s*:[^;]*/g) ?? []) {
    assert.doesNotMatch(decl, NAVY, decl)
    assert.doesNotMatch(decl, GOLD, decl)
  }
})

const props = (allFiles: unknown[]) => ({
  allFiles,
  cfg: { locale: "pt-BR" },
  fileData: { slug: "index" },
  displayClass: undefined,
})

test("HOME-02 with no published post the home shows the coming-soon text instead of a list", () => {
  const Component = PostList({ emptyText: "Em breve, os primeiros textos.", readingTime: "Leitura de {n} min" })
  const html = render(h(Component, props([{ slug: "index", frontmatter: { title: "Emerson Dantas" } }])))
  assert.match(html, /<p class="post-list-empty">Em breve, os primeiros textos\.<\/p>/)
  assert.doesNotMatch(html, /<ul|post-item/)
})

test("I18N-12 with no published EN post the EN home shows its coming-soon text", () => {
  const Component = PostList({ emptyText: "First posts coming soon.", readingTime: "{n} min read" })
  const html = render(h(Component, { ...props([]), cfg: { locale: "en-US" } }))
  assert.match(html, /<p class="post-list-empty">First posts coming soon\.<\/p>/)
  assert.doesNotMatch(html, /post-item/)
})
