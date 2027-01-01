import { test } from "node:test"
import assert from "node:assert/strict"
import vm from "node:vm"
import { nextPosts } from "../../plugins/next-posts/dist/lib.js"
import { topicsWithPosts } from "../../plugins/topic-list/dist/index.js"
import { ThemeToggle } from "../../plugins/theme-toggle/dist/index.js"
import { tagTexts } from "../../scripts/tag-texts.mjs"

const post = (slug: string, day: number, tags: string[], text = "") => ({
  slug: `posts/${slug}`,
  text,
  frontmatter: { title: slug, tags },
  dates: { created: new Date(Date.UTC(2026, 11, day)) },
})
const slugs = (files: { slug: string }[]) => files.map((f) => f.slug.replace("posts/", ""))

test("NEXT-01 the next posts are the closest ones on the same topic", () => {
  const current = post("atual", 1, ["tecnologia"], "junior contratado porta entrada carreira")
  const files = [
    current,
    post("novo-distante", 20, ["tecnologia"], "banco dados consulta indice"),
    post("meio", 10, ["tecnologia"], "junior revisando codigo antigo"),
    post("perto", 2, ["tecnologia"], "junior contratado porta entrada mudou"),
    post("outro-tema", 30, ["filosofia"], "junior contratado porta entrada carreira"),
  ]
  assert.deepEqual(slugs(nextPosts(current, files)), ["perto", "meio"])
})

test("NEXT-02 a topic with too few posts is completed with the newest of the others", () => {
  const current = post("seneca", 1, ["filosofia", "livros/um-livro"])
  const files = [
    current,
    post("velho", 2, ["tecnologia"]),
    post("novo", 9, ["tecnologia"]),
    post("livro", 3, ["livros"]),
  ]
  assert.deepEqual(slugs(nextPosts(current, files)), ["livro", "novo"])
  assert.deepEqual(nextPosts(current, [current]), [])
})

test("TOPIC-01 topics count posts once, group book subtags and leave out empty ones", () => {
  const files = [
    post("a", 1, ["tecnologia"]),
    post("b", 2, ["tecnologia"]),
    post("c", 3, ["livros", "livros/um-livro"]),
    { slug: "tags/vida", frontmatter: { title: "Vida", tags: [] } },
    { slug: "tags/tecnologia", frontmatter: { title: "Tecnologia", tags: [] } },
  ]
  assert.deepEqual(topicsWithPosts(files), [
    { topic: "tecnologia", count: 2, name: "Tecnologia" },
    { topic: "livros", count: 1, name: "livros" },
  ])
})

test("TAG-04 listings count posts in the page's language and book subtags show the topic", () => {
  const count = (text: string) => `<div class="page-listing"><p>${text}</p>`
  assert.equal(tagTexts(count("17 items neste arquivo.")), count("17 textos"))
  assert.equal(tagTexts(count("1 item neste arquivo.")), count("1 texto"))
  assert.equal(tagTexts(count("17 items under this folder.")), count("17 posts"))
  assert.equal(tagTexts(count("1 item under this folder.")), count("1 post"))
  const tag = (name: string) => `<a href="../tags/${name}" class="internal tag-link">${name}</a>`
  assert.equal(tagTexts(tag("livros/um-livro")), tag("livros"))
  assert.equal(tagTexts(tag("livros")), tag("livros"))
})

/** Runs the theme script against a minimal page whose system preference can change. */
function themePage(systemDark: boolean) {
  const store = new Map<string, string>()
  const root = new Map<string, string>()
  const label = new Map<string, string>()
  const on: Record<string, () => void> = {}
  const button = {
    dataset: { toDark: "Tema escuro", toLight: "Tema claro" },
    setAttribute: (name: string, value: string) => label.set(name, value),
    querySelectorAll: () => [],
    addEventListener: (_: string, fn: () => void) => (on.click = fn),
    removeEventListener() {},
  }
  const system = {
    matches: systemDark,
    addEventListener: (_: string, fn: () => void) => (on.system = fn),
  }
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  }
  vm.runInNewContext((ThemeToggle({}) as unknown as { beforeDOMLoaded: string }).beforeDOMLoaded, {
    window: { matchMedia: () => system, addCleanup() {} },
    localStorage,
    CustomEvent: class {},
    document: {
      documentElement: { setAttribute: (name: string, value: string) => root.set(name, value) },
      body: null,
      getElementsByClassName: () => [button],
      addEventListener: (name: string, fn: () => void) => (on[name] = fn),
      dispatchEvent() {},
    },
  })
  on.nav()
  return {
    click: () => on.click(),
    setSystem(dark: boolean) {
      system.matches = dark
      on.system()
    },
    state: () => [root.get("saved-theme"), store.get("theme"), label.get("aria-label")],
  }
}

test("THEME-01 the system decides only until the reader chooses, and is never saved", () => {
  const page = themePage(false)
  assert.deepEqual(page.state(), ["light", undefined, "Tema escuro"])
  page.setSystem(true)
  assert.deepEqual(page.state(), ["dark", undefined, "Tema claro"])
  page.click()
  assert.deepEqual(page.state(), ["light", "light", "Tema escuro"])
  page.setSystem(false)
  page.setSystem(true)
  assert.deepEqual(page.state(), ["light", "light", "Tema escuro"])
})
