// O componente aurum-ad sai depois do artigo. Aqui ele vai para o meio do texto, sempre entre dois
// blocos: antes do subtítulo mais próximo da metade ou, sem subtítulos, entre dois parágrafos.
// Uso interno: placeAds(outDir) no build, com as árvores PT e EN no lugar.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

const AD = /<aside class="aurum-ad[\s\S]*?<\/aside>/
const ARTICLE = /(<article\b[^>]*>)([\s\S]*?)(<\/article>)/
const textLength = (html) => html.replace(/<[^>]*>/g, "").trim().length

/** @param {string} html */
export function placeAd(html) {
  const ad = html.match(AD)?.[0]
  if (!ad) return html
  const rest = html.replace(ad, () => "")
  const body = rest.match(ARTICLE)?.[2]
  const at = body && adPosition(body)
  // Sem um bom ponto de corte, o anúncio fica onde estava, depois do texto.
  if (!at) return html
  const placed = body.slice(0, at) + ad + body.slice(at)
  return rest.replace(ARTICLE, (_, open, _body, close) => open + placed + close)
}

/** Posição do bloco que o anúncio antecede, ou undefined. @param {string} body */
function adPosition(body) {
  const starts = [...body.matchAll(/<div class="el-([a-z0-9]+)/g)]
  const total = textLength(body)
  const blocks = starts.map((m, i) => ({
    at: m.index,
    tag: m[1],
    html: body.slice(m.index, starts[i + 1]?.index ?? body.length),
    share: textLength(body.slice(0, m.index)) / total,
  }))
  const central = blocks.filter((b) => b.share >= 0.25 && b.share <= 0.75)
  const betweenParagraphs = (b) => {
    const previous = blocks[blocks.indexOf(b) - 1]
    const text = previous.html.replace(/<[^>]*>/g, "").trim()
    return b.tag === "p" && previous.tag === "p" && !text.endsWith(":")
  }
  const headings = central.filter((b) => b.tag === "h2")
  const options = headings.length > 0 ? headings : central.filter(betweenParagraphs)
  options.sort((a, b) => Math.abs(a.share - 0.5) - Math.abs(b.share - 0.5))
  return options[0]?.at
}

/** @param {string} outDir */
export function placeAds(outDir) {
  for (const dir of [path.join(outDir, "posts"), path.join(outDir, "en", "posts")]) {
    if (!existsSync(dir)) continue
    for (const name of readdirSync(dir)) {
      if (!name.endsWith(".html")) continue
      const file = path.join(dir, name)
      const html = readFileSync(file, "utf8")
      const next = placeAd(html)
      if (next !== html) writeFileSync(file, next)
    }
  }
}
