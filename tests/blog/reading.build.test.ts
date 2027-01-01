import { test } from "node:test"
import assert from "node:assert/strict"
import { allTextFiles, read } from "./helpers/build"

const text = (html: string) => html.replace(/<[^>]+>/g, "")

test("BYLINE-01 only posts are signed, with the name linking to the about page", () => {
  const byline = (page: string) => read(page).match(/<p class="byline[\s\S]*?<\/p>/)?.[0]
  const pt = byline("posts/primeiro-post.html")!
  assert.equal(
    text(pt),
    "Por Emerson Dantas, engenheiro de software sênior e arquiteto de soluções",
  )
  assert.match(pt, /<a href="\.\.\/sobre">Emerson Dantas<\/a>/)
  const en = byline("en/posts/first-post.html")!
  assert.equal(text(en), "By Emerson Dantas, senior software engineer and solutions architect")
  assert.match(en, /<a href="\.\.\/about">/)
  for (const page of ["index.html", "sobre.html", "posts/index.html", "tags/vida.html", "404.html"])
    assert.equal(byline(page), undefined, page)
})

test("NEXT-03 each post ends with other posts, before the subscription form", () => {
  for (const [file, html] of allTextFiles()) {
    if (!file.endsWith(".html")) continue
    const block = html.match(/<section class="next-posts[\s\S]*?<\/section>/)?.[0]
    const isPost = /^(en\/)?posts\/(?!index\.html$)/.test(file)
    assert.equal(Boolean(block), isPost, file)
    if (!block) continue
    assert.ok(html.indexOf(block) < html.indexOf('class="email-subscribe'), file)
    assert.match(block, /class="next-posts-all" href="\.\.\/posts\/"/, file)
    const own = file
      .split("/")
      .pop()!
      .replace(/\.html$/, "")
    assert.doesNotMatch(block, new RegExp(`posts/${own}"`), file)
  }
  assert.match(read("posts/primeiro-post.html"), />Leia também<\/h2>/)
  assert.match(read("en/posts/first-post.html"), />Read next<\/h2>/)
})

test("LIST-01 the posts page has the blog's title, count, topics and current menu item", () => {
  for (const [page, title, count, topics] of [
    ["posts/index.html", "Textos", "3 textos", "Temas"],
    ["en/posts/index.html", "Posts", "1 post", "Topics"],
  ]) {
    const html = read(page)
    assert.ok(html.includes(`<title>${title}</title>`), page)
    assert.match(html, new RegExp(`<h1[^>]*>${title}</h1>`), page)
    assert.ok(html.includes(`<div class="page-listing"><p>${count}</p>`), page)
    assert.match(html, new RegExp(`<nav class="topic-list" aria-label="${topics}"`), page)
    assert.match(html, new RegExp(`aria-current="page">${title}</a>`), page)
  }
})

test("SEARCH-01 the search speaks the page's language and can be closed", () => {
  for (const [page, none, close] of [
    ["index.html", "Nenhum texto encontrado.", "Fechar"],
    ["en/index.html", "No posts found.", "Close"],
  ]) {
    const html = read(page)
    assert.ok(html.includes(`data-no-results="${none}"`), page)
    assert.ok(html.includes(`data-close="${close}"`), page)
  }
  const scripts = [...allTextFiles()].filter(([f]) => f.endsWith(".js")).map(([, js]) => js)
  for (const js of scripts) assert.doesNotMatch(js, /No results\.|Try another search term/)
  assert.ok(scripts.some((js) => js.includes("search-close")))
})

test("SUB-05 the footer link is left out where the form already is", () => {
  for (const page of [
    "index.html",
    "posts/primeiro-post.html",
    "en/index.html",
    "en/posts/first-post.html",
  ])
    assert.doesNotMatch(read(page), /class="email-subscribe-link"/, page)
})
