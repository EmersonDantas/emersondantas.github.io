import { test } from "node:test"
import assert from "node:assert/strict"
import {
  applyListingDescription,
  listingDescription,
  listingSlug,
} from "../../plugins/seo/dist/lib.js"

test("listingSlug turns folder index slugs into the public listing path", () => {
  assert.equal(listingSlug("tags/index"), "tags")
  assert.equal(listingSlug("posts/index"), "posts")
  assert.equal(listingSlug("tags/livros/index"), "tags/livros")
  assert.equal(listingSlug("tags/tecnologia"), "tags/tecnologia")
})

test("listing descriptions use the tag display name and a fixed index sentence", () => {
  assert.equal(
    listingDescription({ slug: "tags/tecnologia", frontmatter: { title: "Tecnologia" } }, "pt-BR"),
    "Textos de Emerson Dantas com a tag Tecnologia.",
  )
  assert.equal(
    listingDescription({ slug: "tags/technology", frontmatter: { title: "Technology" } }, "en-US"),
    "Posts by Emerson Dantas tagged Technology.",
  )
  assert.equal(
    listingDescription({ slug: "tags/index", frontmatter: { title: "Sumário de Tags" } }, "pt-BR"),
    "Todas as tags dos textos de Emerson Dantas.",
  )
  assert.equal(
    listingDescription({ slug: "posts/index", frontmatter: { title: "posts" } }, "pt-BR"),
    "Todos os textos publicados por Emerson Dantas.",
  )
  assert.equal(
    listingDescription({ slug: "tags/index", frontmatter: { title: "Tag Index" } }, "en-US"),
    "All tags on posts by Emerson Dantas.",
  )
  assert.equal(
    listingDescription({ slug: "posts/index", frontmatter: { title: "posts" } }, "en-US"),
    "All posts published by Emerson Dantas.",
  )
})

test("a nested tag without a note uses the slug Quartz shows as the title", () => {
  assert.equal(
    listingDescription(
      {
        slug: "tags/livros/licoes-sobre-a-brevidade-da-vida",
        frontmatter: { title: "livros/licoes-sobre-a-brevidade-da-vida" },
      },
      "pt-BR",
    ),
    "Textos de Emerson Dantas com a tag livros/licoes-sobre-a-brevidade-da-vida.",
  )
})

test("posts, home and about do not get a listing description", () => {
  assert.equal(listingDescription({ slug: "index", frontmatter: { title: "Emerson Dantas" } }, "pt-BR"), undefined)
  assert.equal(
    listingDescription({ slug: "posts/primeiro-post", frontmatter: { title: "Primeiro" } }, "pt-BR"),
    undefined,
  )
  assert.equal(listingDescription({ slug: "sobre", frontmatter: { title: "Sobre" } }, "pt-BR"), undefined)
})

test("applyListingDescription fills a missing description and keeps an existing one", () => {
  const emptyTag = {
    slug: "tags/tecnologia",
    description: "",
    frontmatter: { title: "Tecnologia", tags: [] },
  }
  applyListingDescription(emptyTag, "pt-BR")
  assert.equal(emptyTag.frontmatter.description, "Textos de Emerson Dantas com a tag Tecnologia.")
  assert.equal(emptyTag.description, "")

  const custom = {
    slug: "tags/tecnologia",
    frontmatter: { title: "Tecnologia", description: "Nota própria da tag." },
  }
  applyListingDescription(custom, "pt-BR")
  assert.equal(custom.frontmatter.description, "Nota própria da tag.")

  const post = {
    slug: "posts/primeiro-post",
    description: "Resumo do primeiro post de teste.",
    frontmatter: { title: "Primeiro post de teste", description: "Resumo do primeiro post de teste." },
  }
  applyListingDescription(post, "pt-BR")
  assert.equal(post.frontmatter.description, "Resumo do primeiro post de teste.")
})
