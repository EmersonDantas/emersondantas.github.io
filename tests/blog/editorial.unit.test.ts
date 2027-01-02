import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { validatePost, validateTree, TAGS } from "../../scripts/validate-content"
import {
  counterpartHref,
  selfHref,
  switcherHref,
} from "../../plugins/language-switcher/dist/lib.js"
import { h } from "preact"
import { render } from "preact-render-to-string"
import { LinkedinNote } from "../../plugins/linkedin-note/dist/components/index.js"

const ok = {
  title: "T",
  date: new Date("2026-12-17T00:00:00Z"),
  description: "D",
  tags: ["tecnologia"],
  sources: [],
}
const fields = (data: Record<string, unknown>, lang = "pt") =>
  validatePost("f.md", lang, data).map((p) => p.field)

test("PUB-02 a complete PT post passes", () => {
  assert.deepEqual(fields(ok), [])
})

test("PUB-02 missing title, date or description fails naming the field", () => {
  assert.deepEqual(fields({ ...ok, title: undefined }), ["title"])
  assert.deepEqual(fields({ ...ok, title: "  " }), ["title"])
  assert.deepEqual(fields({ ...ok, date: undefined }), ["date"])
  assert.deepEqual(fields({ ...ok, description: "" }), ["description"])
})

test("PUB-02 date accepts an unquoted YAML day or a quoted YYYY-MM-DD string only", () => {
  assert.deepEqual(fields({ ...ok, date: "2026-12-17" }), [])
  assert.deepEqual(fields({ ...ok, date: "2026-02-30" }), ["date"])
  assert.deepEqual(fields({ ...ok, date: "17/12/2026" }), ["date"])
  assert.deepEqual(fields({ ...ok, date: new Date("2026-12-17T10:30:00Z") }), ["date"])
})

test("PUB-02 a tag outside the language's set fails, and so does a post with no tag", () => {
  assert.deepEqual(fields({ ...ok, tags: ["tecnologia", "carreira"] }), ["tags"])
  assert.deepEqual(fields({ ...ok, tags: ["technology"] }), ["tags"])
  assert.deepEqual(fields({ ...ok, tags: [] }), ["tags"])
  assert.deepEqual(fields({ ...ok, tags: undefined }), ["tags"])
  assert.deepEqual(fields({ ...ok, tags: ["technology"] }, "en"), [])
  assert.deepEqual(TAGS, {
    pt: ["tecnologia", "vida", "filosofia", "livros"],
    en: ["technology", "life", "philosophy", "books"],
  })
})

test("PUB-02 a book subtag is allowed under livros/ or books/ when the slug is kebab-case", () => {
  assert.deepEqual(
    fields({ ...ok, tags: ["filosofia", "livros/licoes-sobre-a-brevidade-da-vida"] }),
    [],
  )
  assert.deepEqual(fields({ ...ok, tags: ["livros/a1"] }), [])
  assert.deepEqual(fields({ ...ok, tags: ["books/on-the-shortness-of-life"] }, "en"), [])
  for (const bad of [
    "tecnologia/ia",
    "livros/Com Acento",
    "livros/com acento",
    "livros/",
    "livros/a/b",
    "books/on-the-shortness-of-life",
  ]) {
    assert.deepEqual(fields({ ...ok, tags: [bad] }), ["tags"], bad)
  }
  assert.deepEqual(fields({ ...ok, tags: ["livros/On-The-Shortness"] }, "en"), ["tags"])
})

test("PUB-02 every post declares its sources; each one needs a title and an https url", () => {
  const src = (sources: unknown) => fields({ ...ok, sources })
  assert.deepEqual(src(undefined), ["sources"])
  assert.deepEqual(src([{ title: "Livro", by: "Autor" }]), [])
  assert.deepEqual(src([{ title: "Artigo", url: "https://arxiv.org/abs/1" }]), [])
  for (const bad of [{ by: "A" }, { title: " " }, { title: "T", url: "javascript:alert(1)" }, "T"])
    assert.deepEqual(src([bad]), ["sources"])
})

test("PUB-02 linkedin must be https on linkedin.com; draft must be a boolean", () => {
  assert.deepEqual(fields({ ...ok, linkedin: "https://www.linkedin.com/posts/x" }), [])
  assert.deepEqual(fields({ ...ok, linkedin: "javascript:alert(1)" }), ["linkedin"])
  assert.deepEqual(fields({ ...ok, linkedin: "http://www.linkedin.com/posts/x" }), ["linkedin"])
  assert.deepEqual(fields({ ...ok, linkedin: "https://linkedin.com.evil.io/x" }), ["linkedin"])
  assert.deepEqual(fields({ ...ok, draft: "yes" }), ["draft"])
  assert.deepEqual(fields({ ...ok, draft: true }), [])
})

test("PUB-02 the CLI exits 1 and prints file and field for each problem", () => {
  const root = mkdtempSync(path.join(tmpdir(), "blog-validate-"))
  mkdirSync(path.join(root, "pt", "posts"), { recursive: true })
  const bad = path.join(root, "pt", "posts", "sem-descricao.md")
  writeFileSync(
    bad,
    "---\ntitle: Sem descrição\ndate: 2026-12-17\ntags:\n  - carreira\n---\nTexto.\n",
  )
  const r = spawnSync("npx", ["tsx", "scripts/validate-content.ts", root], { encoding: "utf8" })
  assert.equal(r.status, 1)
  assert.match(
    r.stderr,
    new RegExp(`${bad.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}: description is required`),
  )
  assert.match(r.stderr, /sem-descricao\.md: tags "carreira" is not allowed/)
})

test("PUB-02 the test fixtures and the production content pass", () => {
  assert.deepEqual(validateTree(path.join("tests", "fixtures", "content")), [])
  assert.deepEqual(validateTree("content"), [])
})

test("POST-02 the LinkedIn note links to the frontmatter URL with the configured label", () => {
  const C = LinkedinNote({ label: "Publicado originalmente no LinkedIn" })
  const html = render(
    h(C, { fileData: { frontmatter: { linkedin: "https://www.linkedin.com/posts/x" } } }),
  )
  assert.match(
    html,
    /<a href="https:\/\/www\.linkedin\.com\/posts\/x"[^>]*>Publicado originalmente no LinkedIn<\/a>/,
  )
  assert.equal(render(h(C, { fileData: { frontmatter: {} } })), "")
  assert.equal(render(h(C, { fileData: { frontmatter: { linkedin: "javascript:alert(1)" } } })), "")
})

test("I18N a tag page emitted as tags/<tag>/index still switches on the parent tag", () => {
  const opts = {
    otherBase: "/en/",
    selfBase: "/",
    tagMap: { livros: "books", filosofia: "philosophy" },
  }
  assert.equal(counterpartHref("tags/livros", {}, opts), "/en/tags/books")
  assert.equal(counterpartHref("tags/livros/index", {}, opts), "/en/tags/books")
  assert.equal(counterpartHref("tags/livros/licoes-sobre-a-brevidade-da-vida", {}, opts), null)
  assert.equal(selfHref("tags/livros/index", opts), "/tags/livros")
  assert.equal(selfHref("index", opts), "/")
  assert.equal(counterpartHref("posts/index", {}, opts), "/en/posts/")
  assert.equal(selfHref("posts/index", opts), "/posts/")
  assert.equal(selfHref("posts/o-tempo", opts), "/posts/o-tempo")
})

test("I18N switcher falls back to the other language home when there is no counterpart", () => {
  const opts = {
    otherBase: "/en/",
    selfBase: "/",
    tagMap: { livros: "books", filosofia: "philosophy" },
  }
  assert.equal(switcherHref("index", {}, opts), "/en/")
  assert.equal(switcherHref("tags/livros", {}, opts), "/en/tags/books")
  assert.equal(switcherHref("tags/livros/licoes-sobre-a-brevidade-da-vida", {}, opts), "/en/")
  assert.equal(switcherHref("tags", {}, opts), "/en/")
  assert.equal(switcherHref("posts/segundo-post", {}, opts), "/en/")
  assert.equal(
    switcherHref("posts/primeiro-post", { translation: "posts/first-post" }, opts),
    "/en/posts/first-post",
  )
})

test("PUB-07 the editorial guide documents frontmatter, folders, tags and the PR flow", () => {
  const guide = readFileSync("EDITORIAL.md", "utf8")
  for (const field of [
    "title",
    "date",
    "description",
    "tags",
    "sources",
    "linkedin",
    "translation",
    "draft",
  ])
    assert.match(guide, new RegExp("`" + field + "`"), field)
  assert.match(guide, /content\/pt\/posts\//)
  assert.match(guide, /content\/en\/posts\//)
  for (const tag of [...TAGS.pt, ...TAGS.en]) assert.match(guide, new RegExp("`" + tag + "`"), tag)
  assert.match(guide, /pull request para a `master`/)
  assert.match(guide, /Só o merge na `master` publica/)
  assert.match(guide, /npm run blog:check/)
})

import { validateTranslation } from "../../scripts/validate-content"

function tree(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), "blog-translation-"))
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, rel)), { recursive: true })
    writeFileSync(path.join(root, rel), body)
  }
  return root
}

test("I18N-07 a translation pointing to a missing file fails naming both files", () => {
  const root = tree({ "pt/posts/a.md": "---\ntranslation: posts/nao-existe\n---\n" })
  const src = path.join(root, "pt/posts/a.md")
  const problems = validateTranslation(src, "pt", { translation: "posts/nao-existe" }, root)
  assert.equal(problems.length, 1)
  assert.equal(problems[0].file, src)
  assert.equal(problems[0].field, "translation")
  assert.match(
    problems[0].message,
    new RegExp(path.join(root, "en/posts/nao-existe.md").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
  )
  assert.match(problems[0].message, /does not exist/)
})

test("I18N-07 a published page may not point to a draft translation; existing targets pass", () => {
  const root = tree({
    "en/posts/draft.md": "---\ndraft: true\n---\n",
    "en/posts/ok.md": "---\ntitle: ok\n---\n",
  })
  const draftTarget = validateTranslation(
    "pt/posts/a.md",
    "pt",
    { translation: "posts/draft" },
    root,
  )
  assert.equal(draftTarget.length, 1)
  assert.match(draftTarget[0].message, /is a draft/)
  assert.deepEqual(
    validateTranslation("pt/posts/a.md", "pt", { translation: "posts/ok" }, root),
    [],
  )
  assert.deepEqual(
    validateTranslation("pt/posts/a.md", "pt", { translation: "posts/draft", draft: true }, root),
    [],
  )
})

test("I18N-07 the CLI fails on a broken translation in any page, not only posts", () => {
  const root = tree({ "pt/sobre.md": "---\ntitle: Sobre\ntranslation: about\n---\n" })
  const r = spawnSync("npx", ["tsx", "scripts/validate-content.ts", root], { encoding: "utf8" })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /sobre\.md: translation points to .*en\/about\.md, which does not exist/)
})

test('PUB-01 a published page may not link to a translation written as draft: "true" (Quartz treats it as a draft)', () => {
  const root = tree({
    "pt/posts/a.md": "---\ntitle: a\ntranslation: notes/rascunho\n---\n",
    "en/notes/rascunho.md": '---\ntitle: r\ndraft: "true"\n---\n',
  })
  const t = validateTranslation(
    path.join(root, "pt/posts/a.md"),
    "pt",
    { translation: "notes/rascunho" },
    root,
  )
  assert.equal(t.length, 1)
  assert.match(t[0].message, /is a draft/)
  const all = validateTree(root).map((p) => `${path.relative(root, p.file)} ${p.field}`)
  assert.ok(all.includes("pt/posts/a.md translation"), all.join("; "))
  assert.ok(all.includes("en/notes/rascunho.md draft"), all.join("; "))
})

test("PUB-02 JavaScript frontmatter is refused without running it", () => {
  const g = globalThis as { __blogFrontmatterRan?: boolean }
  delete g.__blogFrontmatterRan
  const root = tree({
    "pt/posts/js.md":
      "---js\n{ title: (globalThis.__blogFrontmatterRan = true, 'x') }\n---\nTexto.\n",
  })
  const problems = validateTree(root)
  assert.equal(g.__blogFrontmatterRan, undefined)
  assert.deepEqual(
    problems.map((p) => [path.relative(root, p.file), p.field]),
    [["pt/posts/js.md", "frontmatter"]],
  )
  assert.match(problems[0].message, /must be YAML/)
})

test("PUB-02 a description containing ]]> fails, since the RSS feed wraps it in CDATA", () => {
  assert.deepEqual(fields({ ...ok, description: "fim ]]> <script>x</script>" }), ["description"])
})

test("I18N-07 a translation must be a site slug: no leading slash, dot segments, scheme or accents", () => {
  const root = tree({ "en/posts/ok.md": "---\ntitle: ok\n---\n" })
  for (const bad of [
    "/evil.com/x",
    "//evil.com/x",
    "../posts/ok",
    "https://evil.com/x",
    "posts/Reflexão",
    "posts/ok/",
    "",
  ]) {
    const p = validateTranslation("pt/posts/a.md", "pt", { translation: bad }, root)
    assert.equal(p.length, 1, bad)
    assert.match(p[0].message, /must be a slug/, bad)
  }
  assert.deepEqual(
    validateTranslation("pt/posts/a.md", "pt", { translation: "posts/ok" }, root),
    [],
  )
})
