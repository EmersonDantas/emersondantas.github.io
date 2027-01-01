import { h } from "preact"
import { LOGO_MARKUP, LOGO_VIEW_BOX } from "./logo.js"

const POST_SLUG = /^posts\/(?!index$).+/
const AURUM_URL = "https://aurum.rocks/#aurum-ai"

// "R$ 400" não pode quebrar entre o símbolo e o número.
const joinMoney = (text) => text.replaceAll("R$ ", "R$\u00a0")

// O valor da resposta é o resultado do exemplo e ganha destaque.
const highlightMoney = (text) =>
  joinMoney(text)
    .split(/(R\$\u00a0[\d.,]*\d)/)
    .map((part, i) => (i % 2 ? h("strong", null, part) : part))

export const AurumAd = (opts) => {
  const o = {
    label: "Anúncio",
    title: "Pergunte antes de gastar.",
    body: "App de finanças: você registra, a IA responde.",
    exampleLabel: "Exemplo",
    question: "Posso comprar um tênis de R$ 400 este mês?",
    answer: "Pode. Ficam R$ 815,40 livres no mês.",
    cta: "Ver a conversa no Aurum",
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
      // Um link só: o painel e a chamada abrem o mesmo destino.
      h(
        "a",
        {
          class: "aurum-ad-link",
          href: AURUM_URL,
          target: "_blank",
          rel: "sponsored noopener",
        },
        h(
          "div",
          { class: "aurum-ad-panel" },
          h(
            "div",
            { class: "aurum-ad-head" },
            h("svg", {
              class: "aurum-ad-logo",
              viewBox: LOGO_VIEW_BOX,
              role: "img",
              "aria-label": "Aurum",
              dangerouslySetInnerHTML: { __html: LOGO_MARKUP },
            }),
            h("p", { class: "aurum-ad-example" }, o.exampleLabel),
          ),
          h("p", { class: "aurum-ad-question" }, joinMoney(o.question)),
          h("p", { class: "aurum-ad-answer" }, highlightMoney(o.answer)),
        ),
        h(
          "p",
          { class: "aurum-ad-cta" },
          h("span", null, o.cta),
          h(
            "svg",
            { viewBox: "0 0 12 12", "aria-hidden": "true" },
            h("path", { d: "M3 9 9 3M4 3h5v5", fill: "none", stroke: "currentColor" }),
          ),
        ),
      ),
    )
  }

  // Conta no Analytics do blog quantas vezes o anúncio foi visto (metade na tela) e clicado, no painel ou na chamada.
  Component.afterDOMLoaded = `
document.addEventListener("nav", () => {
  const ad = document.querySelector(".aurum-ad")
  if (!ad) return
  const send = (name, extra) => {
    if (typeof gtag !== "function") return
    const place = getComputedStyle(ad).position === "absolute" ? "margem" : "coluna"
    gtag("event", name, { posicao: place, transport_type: "beacon", ...extra })
  }
  const link = ad.querySelector("a")
  const onClick = (e) =>
    send("anuncio_aurum_clique", { area: e.target.closest(".aurum-ad-panel") ? "painel" : "chamada" })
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
