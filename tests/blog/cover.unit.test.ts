import { test } from "node:test"
import assert from "node:assert/strict"
import { fitCoverTitle, resolveCoverEditorial } from "../../socialImage"

test("BRAND-03 resolveCoverEditorial uses dark cover for technology and light for life, philosophy and books", () => {
  assert.deepEqual(resolveCoverEditorial(["tecnologia"], "pt-BR"), {
    tone: "dark",
    kicker: "TECNOLOGIA",
    langLabel: "PT-BR",
  })
  assert.deepEqual(resolveCoverEditorial(["technology"], "en-US"), {
    tone: "dark",
    kicker: "TECHNOLOGY",
    langLabel: "EN",
  })
  assert.deepEqual(
    resolveCoverEditorial(["filosofia", "livros/licoes-sobre-a-brevidade-da-vida"], "pt-BR"),
    {
      tone: "light",
      kicker: "FILOSOFIA · LIVROS",
      langLabel: "PT-BR",
    },
  )
  assert.deepEqual(resolveCoverEditorial(["life"], "en-US"), {
    tone: "light",
    kicker: "LIFE",
    langLabel: "EN",
  })
})

test("BRAND-04 fitCoverTitle scales down long real titles without cutting words", () => {
  const longest =
    "Shopify's alligator jaws — and how AI, rules, and guardrails help a team get there"
  const res = fitCoverTitle(longest)
  assert.ok(res.lines.length <= 3)
  assert.equal(res.truncated, false)
  assert.ok(res.fontSize <= 54 && res.fontSize >= 38)
  assert.equal(res.lines.join(" "), longest)
})

test("BRAND-05 fitCoverTitle truncates at word boundary with ellipsis when exceeding 3 lines at min size", () => {
  const huge =
    "Um título intencionalmente gigantesco sobre arquitetura de sistemas distribuídos, revisão de código com agentes autônomos e dívida técnica em produção durante décadas de evolução contínua"
  const res = fitCoverTitle(huge)
  assert.equal(res.fontSize, 38)
  assert.equal(res.lines.length, 3)
  assert.equal(res.truncated, true)
  assert.ok(res.lines[2].endsWith("…"))
  // Every word before the ellipsis must be a complete word from the original title
  const origWords = new Set(huge.split(/\s+/).map((w) => w.replace(/[,;:\-—–]+$/u, "")))
  const outWords = res.lines
    .join(" ")
    .replace(/…$/, "")
    .split(/\s+/)
    .map((w) => w.replace(/[,;:\-—–]+$/u, ""))
  for (const w of outWords) {
    assert.ok(origWords.has(w), `word "${w}" appears truncated mid-word`)
  }
})

test("BRAND-06 resolveCoverEditorial defaults to dark cover on mixed technology tags or empty tags", () => {
  assert.equal(resolveCoverEditorial(["tecnologia", "filosofia"], "pt-BR").tone, "dark")
  assert.equal(resolveCoverEditorial(["books", "technology"], "en-US").tone, "dark")
  assert.equal(resolveCoverEditorial([], "pt-BR").tone, "dark")
  assert.equal(resolveCoverEditorial(undefined, "en-US").tone, "dark")
})
