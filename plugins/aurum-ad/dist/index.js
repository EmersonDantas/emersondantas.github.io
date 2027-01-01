import { h } from "preact"
import { LOGO_MARKUP, LOGO_VIEW_BOX } from "./logo.js"

const POST_SLUG = /^(en\/)?posts\/(?!index$).+/
const AURUM_URL = "https://aurum.rocks/"

// "R$ 400" não pode quebrar entre o símbolo e o número.
const joinMoney = (text) => text.replaceAll("R$ ", "R$\u00a0")

export const AurumAd = (opts) => {
  const o = {
    label: "Anúncio · projeto do autor",
    title: "Pergunte antes de gastar.",
    body: "Veja se uma compra cabe no mês. Registre seus gastos sem conectar seu banco.",
    exampleLabel: "Exemplo",
    question: "Um tênis de R$ 400 cabe este mês?",
    answer: "Cabe. Depois da compra, sobram R$ 815,40.",
    cta: "Conhecer o Aurum",
    note: "",
    ...opts,
  }

  const Component = ({ fileData, displayClass }) => {
    if (!POST_SLUG.test(fileData?.slug ?? "")) return null
    return h(
      "aside",
      {
        class: `aurum-ad ${displayClass ?? ""}`.trim(),
        "aria-label": o.label,
        "data-nosnippet": true,
      },
      h("p", { class: "aurum-ad-label" }, o.label),
      h("p", { class: "aurum-ad-title" }, o.title),
      h("p", { class: "aurum-ad-body" }, o.body),
      h(
        "div",
        { class: "aurum-ad-panel" },
        h("svg", {
          class: "aurum-ad-logo",
          viewBox: LOGO_VIEW_BOX,
          role: "img",
          "aria-label": "Aurum",
          dangerouslySetInnerHTML: { __html: LOGO_MARKUP },
        }),
        h("p", { class: "aurum-ad-example" }, o.exampleLabel),
        h("p", { class: "aurum-ad-question" }, joinMoney(o.question)),
        h("p", { class: "aurum-ad-answer" }, joinMoney(o.answer)),
      ),
      h(
        "p",
        { class: "aurum-ad-action" },
        h("a", { href: AURUM_URL, target: "_blank", rel: "sponsored noopener" }, o.cta),
        o.note ? h("span", { class: "aurum-ad-note" }, o.note) : null,
      ),
    )
  }

  // Conta no Analytics do blog quantas vezes o anúncio foi visto (metade na tela) e clicado.
  Component.afterDOMLoaded = `
document.addEventListener("nav", () => {
  const ad = document.querySelector(".aurum-ad")
  if (!ad) return
  const send = (name) => {
    if (typeof gtag !== "function") return
    const place = getComputedStyle(ad).position === "absolute" ? "margem" : "coluna"
    gtag("event", name, { posicao: place, transport_type: "beacon" })
  }
  const link = ad.querySelector("a")
  const onClick = () => send("anuncio_aurum_clique")
  link.addEventListener("click", onClick)
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return
    seen.disconnect()
    send("anuncio_aurum_visto")
  }, { threshold: 0.5 })
  seen.observe(ad)
  window.addCleanup(() => {
    link.removeEventListener("click", onClick)
    seen.disconnect()
  })
})
`

  // O estilo fica em quartz/styles/custom.scss: o CSS de componente perde para as regras de "article p".
  return Component
}
