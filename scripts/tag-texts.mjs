// Os plugins de tags e de pastas trazem as próprias traduções e não deixam trocá-las. Aqui a
// contagem das listas ganha o texto do blog, e uma tag de livro ("livros/um-livro") aparece só como
// "livros", com link para a página do tema.
// Uso interno: applyTagTexts(outDir) no build, com as árvores PT e EN no lugar.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

const LISTING = '<div class="page-listing"><p>'
const LISTING_COUNT =
  /<div class="page-listing"><p>(\d+) items? (?:(neste arquivo)|under this folder)\.<\/p>/g
// <a href="../tags/livros/um-livro" class="internal tag-link">livros/um-livro</a>
const NESTED_TAG =
  /(<a\b(?=[^>]*\btag-link\b)[^>]*href="[^"]*?tags\/)([^/"]+)\/[^"]+("[^>]*>)[^<]+<\/a>/g

/** @param {string} html */
export function tagTexts(html) {
  return html
    .replaceAll(`${LISTING}0 items com esta tag.`, `${LISTING}Ainda não há posts sobre este tema.`)
    .replaceAll(`${LISTING}0 items with this tag.`, `${LISTING}No posts on this topic yet.`)
    .replace(/(<div class="page-listing"><p>\d+) items com esta tag\./g, "$1 itens com esta tag.")
    .replace(LISTING_COUNT, (_, n, portuguese) => {
      const one = n === "1"
      const noun = portuguese ? (one ? "texto" : "textos") : one ? "post" : "posts"
      return `${LISTING}${n} ${noun}</p>`
    })
    .replace(NESTED_TAG, "$1$2$3$2</a>")
}

/** @param {string} outDir */
export function applyTagTexts(outDir) {
  const folders = ["tags", "posts", "en/tags", "en/posts"]
  for (const dir of folders.map((folder) => path.join(outDir, folder))) {
    if (!existsSync(dir)) continue
    for (const name of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
      if (!name.endsWith(".html")) continue
      const file = path.join(dir, name)
      const html = readFileSync(file, "utf8")
      const next = tagTexts(html)
      if (next !== html) writeFileSync(file, next)
    }
  }
}
