// O plugin de tags traz as próprias traduções e não deixa trocá-las. Aqui a contagem das páginas
// de tag ganha o texto do blog: uma frase quando não há posts e o plural certo em português.
// Uso interno: applyTagTexts(outDir) no build, com as árvores PT e EN no lugar.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

const LISTING = '<div class="page-listing"><p>'

/** @param {string} html */
export function tagTexts(html) {
  return html
    .replaceAll(`${LISTING}0 items com esta tag.`, `${LISTING}Ainda não há posts sobre este tema.`)
    .replaceAll(`${LISTING}0 items with this tag.`, `${LISTING}No posts on this topic yet.`)
    .replace(/(<div class="page-listing"><p>\d+) items com esta tag\./g, "$1 itens com esta tag.")
}

/** @param {string} outDir */
export function applyTagTexts(outDir) {
  for (const dir of [path.join(outDir, "tags"), path.join(outDir, "en", "tags")]) {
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
