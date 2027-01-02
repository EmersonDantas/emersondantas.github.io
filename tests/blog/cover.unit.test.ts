import { test } from "node:test"
import assert from "node:assert/strict"
import { render } from "preact-render-to-string"
import {
  fitCoverTitle,
  resolveCoverEditorial,
  resolveCoverHeadline,
  socialImage,
} from "../../socialImage"

const HOME_PT =
  "Escrevo sobre engenharia de software, IA, livros e a vida que acontece entre um deploy e outro."
const HOME_EN =
  "I write about software engineering, AI, books, and the life that happens between one deploy and the next."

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

test("BRAND-09 home cover headline uses the opening sentence; posts keep the article title", () => {
  assert.equal(
    resolveCoverHeadline({
      title: "Emerson Dantas",
      description: `${HOME_PT} Engenheiro de software sênior e arquiteto de soluções.`,
      slug: "index",
    }),
    HOME_PT,
  )
  assert.equal(
    resolveCoverHeadline({
      title: "Emerson Dantas",
      description: `${HOME_EN} Senior software engineer and solutions architect. Read my story.`,
      slug: "index",
    }),
    HOME_EN,
  )
  assert.equal(
    resolveCoverHeadline({
      title: "Quando o código fica barato, o que ainda se vende?",
      description: "Cory Zue viu a receita do seu principal produto cair 80% em dois anos.",
      slug: "posts/quando-o-codigo-fica-barato-o-que-ainda-se-vende",
    }),
    "Quando o código fica barato, o que ainda se vende?",
  )
  assert.equal(
    resolveCoverHeadline({
      title: "Sobre",
      description: "Sou Emerson Dantas, engenheiro de software sênior e arquiteto de soluções.",
      slug: "sobre",
    }),
    "Sobre",
  )
})

test("BRAND-10 home opening phrases fit the cover in at most 3 lines without truncation", () => {
  for (const phrase of [HOME_PT, HOME_EN]) {
    const res = fitCoverTitle(phrase)
    assert.equal(res.truncated, false)
    assert.ok(res.lines.length <= 3)
    assert.equal(res.lines.join(" "), phrase)
    assert.ok(res.fontSize <= 54 && res.fontSize >= 38)
  }
})

function renderCover(opts: {
  title: string
  description: string
  slug: string
  locale?: string
  tags?: string[]
}): string {
  return render(
    socialImage({
      cfg: {
        locale: opts.locale ?? "pt-BR",
        theme: {
          typography: {
            header: "Newsreader",
            body: "Source Serif 4",
            code: "IBM Plex Mono",
          },
        },
      },
      title: opts.title,
      description: opts.description,
      fonts: [],
      fileData: {
        slug: opts.slug,
        frontmatter: { title: opts.title, tags: opts.tags ?? [] },
      },
    } as Parameters<typeof socialImage>[0]),
  )
}

test("BRAND-11 rendered home cover highlights the opening phrase and keeps the name in the footer", () => {
  const pt = renderCover({
    title: "Emerson Dantas",
    description: `${HOME_PT} Engenheiro de software sênior e arquiteto de soluções.`,
    slug: "index",
  })
  assert.match(pt, /Escrevo sobre engenharia de software,/)
  assert.match(pt, /entre um deploy e outro\./)
  assert.equal(pt.split("Emerson Dantas").length - 1, 1)

  const en = renderCover({
    title: "Emerson Dantas",
    description: `${HOME_EN} Senior software engineer and solutions architect. Read my story.`,
    slug: "index",
    locale: "en-US",
  })
  assert.match(en, /I write about software engineering,/)
  assert.match(en, /between one deploy and the next\./)
  assert.equal(en.split("Emerson Dantas").length - 1, 1)

  const post = renderCover({
    title: "Quando o código fica barato, o que ainda se vende?",
    description: "Cory Zue viu a receita do seu principal produto cair 80% em dois anos.",
    slug: "posts/quando-o-codigo-fica-barato-o-que-ainda-se-vende",
    tags: ["tecnologia"],
  })
  assert.match(post, /Quando o código fica barato, o/)
  assert.match(post, /que ainda se vende\?/)
  assert.doesNotMatch(post, /Cory Zue/)
})
