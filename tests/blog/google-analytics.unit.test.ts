import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"
import { googleAnalyticsScript } from "../../quartz/util/google-analytics"

/** Runs the snippet in a fake page. `arrive` stands for gtag.js finishing its download. */
function page(url: string, title: string) {
  let library: { onload?: () => void } = {}
  const listeners: Record<string, () => void> = {}
  const document = Object.assign(new EventTarget(), {
    title,
    referrer: "https://example.com/",
    createElement: () => (library = {}),
    head: { appendChild() {} },
  })
  const window: Record<string, unknown> = {}
  const context = {
    window,
    document,
    location: new URL(url),
    addEventListener: (name: string, fn: () => void) => (listeners[name] = fn),
  }
  Object.defineProperty(context, "dataLayer", { get: () => window.dataLayer })
  vm.runInNewContext(googleAnalyticsScript("G-TEST"), context)
  // Array.from: arrays made inside the vm are not deep-equal to the ones of the test.
  const calls = () =>
    Array.from(window.dataLayer as ArrayLike<any>[], (args) => Array.from(args) as any[])
  return {
    arrive() {
      listeners.pointerdown()
      library.onload?.()
    },
    go(next: string, nextTitle: string) {
      context.location.href = next
      document.title = nextTitle
      document.dispatchEvent(new Event("nav"))
    },
    configs: () => calls().filter(([name]) => name === "config").length,
    views: () =>
      calls()
        .filter(([name, event]) => name === "event" && event === "page_view")
        .map(([, , v]) => [v.page_location, v.page_title, v.page_referrer]),
  }
}

test("GA-01 each page opened inside the blog is one view; the first is left to gtag.js", () => {
  const blog = page("https://blog.test/", "Início")
  blog.arrive()
  blog.go("https://blog.test/", "Início")
  assert.equal(blog.configs(), 1)
  assert.deepEqual(blog.views(), [])
  blog.go("https://blog.test/posts/a", "Post A")
  blog.go("https://blog.test/posts/a#parte", "Post A")
  blog.go("https://blog.test/", "Início")
  assert.deepEqual(blog.views(), [
    ["https://blog.test/posts/a", "Post A", "https://blog.test/"],
    ["https://blog.test/", "Início", "https://blog.test/posts/a"],
  ])
})

test("GA-02 a page left before gtag.js arrives is sent; gtag.js counts the one on screen", () => {
  const blog = page("https://blog.test/", "Início")
  blog.go("https://blog.test/posts/a", "Post A")
  assert.deepEqual(blog.views(), [["https://blog.test/", "Início", "https://example.com/"]])
  blog.arrive()
  blog.go("https://blog.test/posts/b", "Post B")
  assert.deepEqual(blog.views().slice(1), [
    ["https://blog.test/posts/b", "Post B", "https://blog.test/posts/a"],
  ])
})

test("GA-03 the snippet comes after the title it reads, with the id of the blog", () => {
  const head = readFileSync("quartz/components/Head.tsx", "utf8")
  const snippet = head.indexOf('googleAnalyticsScript("G-26D6G44GQ4")')
  assert.ok(snippet > head.indexOf("<title>{title}</title>"))
})
