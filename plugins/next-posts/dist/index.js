import { h } from "preact"
import { formatDate, pathToRoot } from "@quartz-community/utils"
import { isPost, readingMinutes } from "../../post-list/dist/lib.js"
import { nextPosts } from "./lib.js"

export const NextPosts = (opts) => {
  const o = {
    title: "Leia também",
    readingTime: "Leitura de {n} min",
    all: "Todos os textos",
    ...opts,
  }

  const Component = ({ fileData, allFiles, cfg, displayClass }) => {
    if (!isPost(fileData?.slug)) return null
    const root = pathToRoot(fileData.slug)
    const posts = nextPosts(fileData, allFiles ?? [])
    return h(
      "section",
      { class: `next-posts ${displayClass ?? ""}`.trim(), "aria-labelledby": "next-posts-title" },
      h("h2", { id: "next-posts-title" }, o.title),
      h(
        "ul",
        null,
        posts.map((p) => {
          const date = p.dates?.created
          return h(
            "li",
            null,
            h("h3", null, h("a", { href: `${root}/${p.slug}` }, p.frontmatter?.title)),
            h(
              "p",
              null,
              date
                ? h(
                    "time",
                    { datetime: date.toISOString() },
                    formatDate(date, cfg?.locale ?? "en-US"),
                  )
                : null,
              h("span", null, o.readingTime.replace("{n}", String(readingMinutes(p.text)))),
            ),
          )
        }),
      ),
      h("a", { class: "next-posts-all", href: `${root}/posts/` }, o.all),
    )
  }

  // Eventos de leitura no Analytics do blog, em todos os textos:
  // texto_fim: o fim do artigo apareceu na tela após os 2 s iniciais, uma vez por página, com os segundos até ali;
  // texto_tempo: segundos com a página visível desde o último envio (somar por página);
  // texto_proximo: clique neste bloco, com item 1, 2 ou "todos".
  Component.afterDOMLoaded = `
document.addEventListener("nav", () => {
  const next = document.querySelector(".next-posts")
  const article = document.querySelector("article")
  if (!next || !article) return
  // Ao sair por um link interno o endereço já mudou quando o tempo é enviado.
  const page = location.href
  const send = (name, extra) => {
    if (typeof gtag !== "function") return
    gtag("event", name, { page_location: page, transport_type: "beacon", ...extra })
  }

  let visibleSince = document.hidden ? null : performance.now()
  let visibleBefore = 0
  let sentSeconds = 0
  const seconds = () =>
    Math.round((visibleBefore + (visibleSince === null ? 0 : performance.now() - visibleSince)) / 1000)
  const sendTime = () => {
    const unsent = seconds() - sentSeconds
    if (unsent < 1) return
    sentSeconds += unsent
    send("texto_tempo", { segundos: unsent })
  }
  const onVisibility = () => {
    if (document.hidden) {
      if (visibleSince !== null) visibleBefore += performance.now() - visibleSince
      visibleSince = null
      sendTime()
    } else if (visibleSince === null) visibleSince = performance.now()
  }

  const end = document.createElement("div")
  article.after(end)
  const reached = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return
    reached.disconnect()
    send("texto_fim", { segundos: seconds() })
  })
  // Ao trocar de texto a tela ainda está no fim do anterior por um instante: só vale depois disso.
  const settle = setTimeout(() => reached.observe(end), 2000)

  const links = [...next.querySelectorAll("a")]
  const onClick = (e) => {
    const link = e.target.closest("a")
    if (!link) return
    const item = link.classList.contains("next-posts-all") ? "todos" : String(links.indexOf(link) + 1)
    send("texto_proximo", { item })
  }

  next.addEventListener("click", onClick)
  document.addEventListener("visibilitychange", onVisibility)
  window.addEventListener("pagehide", sendTime)
  window.addCleanup(() => {
    next.removeEventListener("click", onClick)
    document.removeEventListener("visibilitychange", onVisibility)
    window.removeEventListener("pagehide", sendTime)
    clearTimeout(settle)
    reached.disconnect()
    end.remove()
    sendTime()
  })
})
`

  // O estilo fica em quartz/styles/custom.scss.
  return Component
}
