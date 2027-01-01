import { sortPosts } from "../../post-list/dist/lib.js"

const rootTags = (file) => (file.frontmatter?.tags ?? []).map((tag) => tag.split("/")[0])

const words = (text) =>
  String(text ?? "")
    .toLowerCase()
    .match(/\p{L}{4,}/gu) ?? []

/** Peso de cada palavra do texto; título e descrição valem mais porque dizem o assunto. */
function wordCounts(file) {
  const { title, description } = file.frontmatter ?? {}
  const counts = new Map()
  const add = (text, weight) => {
    for (const word of words(text)) counts.set(word, (counts.get(word) ?? 0) + weight)
  }
  add(file.text, 1)
  add(title, 5)
  add(description, 5)
  return counts
}

/** Semelhança de assunto entre o texto `slug` e os outros (TF-IDF com cosseno). */
function similarityTo(slug, posts) {
  const counts = new Map(posts.map((p) => [p.slug, wordCounts(p)]))
  const postsWith = new Map()
  for (const c of counts.values())
    for (const word of c.keys()) postsWith.set(word, (postsWith.get(word) ?? 0) + 1)
  const vectors = new Map(
    [...counts].map(([key, c]) => {
      const weights = new Map()
      for (const [word, n] of c)
        weights.set(word, (1 + Math.log(n)) * Math.log(posts.length / postsWith.get(word)))
      const norm = Math.hypot(...weights.values()) || 1
      return [key, { weights, norm }]
    }),
  )
  const from = vectors.get(slug)
  return (other) => {
    const to = vectors.get(other)
    let dot = 0
    for (const [word, weight] of from.weights) dot += weight * (to.weights.get(word) ?? 0)
    return dot / (from.norm * to.norm)
  }
}

/**
 * Os próximos textos: primeiro os do mesmo tema, do assunto mais próximo ao mais distante; se
 * faltarem, os mais recentes dos outros temas.
 */
export function nextPosts(current, files, limit = 2) {
  const posts = sortPosts(files)
  const others = posts.filter((p) => p.slug !== current.slug)
  const tags = rootTags(current)
  const sameTopic = others.filter((p) => rootTags(p).some((tag) => tags.includes(tag)))
  if (sameTopic.length > limit) {
    const similarity = similarityTo(current.slug, posts)
    sameTopic.sort((a, b) => similarity(b.slug) - similarity(a.slug))
  }
  return [...sameTopic, ...others.filter((p) => !sameTopic.includes(p))].slice(0, limit)
}
