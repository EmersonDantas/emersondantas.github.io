import { cloneElement } from "preact"
import { Search } from "@quartz-community/search/components"

// A busca do Quartz traz estes textos fixos em inglês no script.
const NO_RESULTS = '"No results."'
const NO_RESULTS_HINT = '"Try another search term?"'

/**
 * Troca um texto do script original pelo que está no HTML, para o script ser o mesmo nos dois
 * idiomas. Falha no build se uma atualização do plugin mudar o texto.
 */
function swap(script, from, key) {
  if (!script.includes(from))
    throw new Error(`blog-search: ${from} não está mais no script da busca`)
  return script.replaceAll(from, `document.querySelector(".search").dataset.${key}`)
}

// Fica fora do script da busca, que só é carregado quando a pessoa vai buscar.
// Botão para sair, teclado e leitor de tela: no script original o Tab trocava de resultado e
// prendia o foco no campo; aqui ele anda entre o campo e o Fechar, e as setas escolhem.
const closeScript = `
document.addEventListener("nav", () => {
  for (const search of document.querySelectorAll(".search")) {
    const container = search.querySelector(".search-container")
    const prompt = search.querySelector(".search-prompt")
    if (!container || !prompt || prompt.querySelector(".search-close")) continue
    const close = document.createElement("button")
    close.type = "button"
    close.className = "search-close"
    close.textContent = search.dataset.close
    close.addEventListener("click", () => {
      const button = search.querySelector(".search-button")
      // O clique no fundo é como a busca original se fecha.
      container.click()
      // Se o script dela ainda não chegou, fecha direto.
      if (container.classList.contains("active")) {
        container.classList.remove("active")
        button?.setAttribute("aria-expanded", "false")
      }
      button?.focus()
    })
    const input = prompt.querySelector(".search-bar")
    input.after(close)

    const status = document.createElement("p")
    status.className = "search-status"
    status.setAttribute("role", "status")
    container.append(status)

    container.setAttribute("role", "dialog")
    container.setAttribute("aria-modal", "true")
    input.setAttribute("role", "combobox")
    input.setAttribute("aria-autocomplete", "list")
    input.setAttribute("aria-haspopup", "listbox")

    // Os resultados e sugestões são criados pelo script original, a cada letra.
    const sync = () => {
      container.setAttribute(
        "aria-label",
        search.querySelector(".search-button")?.getAttribute("aria-label") ?? "",
      )
      const results = prompt.querySelector(".results-container")
      const topics = prompt.querySelector(".tag-suggestions")
      const suggesting = Boolean(topics && topics.style.display === "block")
      if (results) {
        results.id = "search-results"
        results.setAttribute("aria-label", search.dataset.resultsLabel)
      }
      if (topics) {
        topics.id = "search-topics"
        topics.setAttribute("aria-label", search.dataset.topicsLabel)
        topics.querySelectorAll(".tag-suggestion-item").forEach((item, i) => {
          item.id = "search-topic-" + i
          item.setAttribute("aria-selected", String(item.classList.contains("active")))
        })
      }
      const cards = results ? [...results.querySelectorAll(".result-card")] : []
      for (const card of cards) {
        if (card.classList.contains("no-match")) continue
        card.setAttribute("role", "option")
        card.setAttribute("aria-selected", String(card.classList.contains("focus")))
        card.tabIndex = -1
      }
      const empty = cards.some((card) => card.classList.contains("no-match"))
      const message = empty ? search.dataset.noResults + " " + search.dataset.noResultsHint : ""
      if (status.textContent !== message) status.textContent = message

      const active = suggesting
        ? topics.querySelector(".tag-suggestion-item.active")
        : results?.querySelector(".result-card.focus")
      input.setAttribute("aria-expanded", String(suggesting || (cards.length > 0 && !empty)))
      input.setAttribute("aria-controls", suggesting ? "search-topics" : "search-results")
      if (active?.id) input.setAttribute("aria-activedescendant", active.id)
      else input.removeAttribute("aria-activedescendant")
    }
    new MutationObserver(sync).observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "style"],
    })
    sync()

    // Na captura, antes do script original, que usaria o Tab para trocar de resultado.
    container.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Tab") return
        const topics = prompt.querySelector(".tag-suggestions")
        // Depois de "#", o Tab completa o tema sugerido, como no script original.
        if (!event.shiftKey && event.target === input && topics?.style.display === "block") return
        event.preventDefault()
        event.stopPropagation()
        ;(event.target === input ? close : input).focus()
      },
      true,
    )
  }
})
`

export const BlogSearch = (opts) => {
  const Original = Search()
  const Component = (props) =>
    cloneElement(Original(props), {
      "data-no-results": opts?.noResults ?? "Nenhum texto encontrado.",
      "data-no-results-hint": opts?.noResultsHint ?? "Tente outra palavra.",
      "data-close": opts?.close ?? "Fechar",
      "data-results-label": opts?.resultsLabel ?? "Resultados da busca",
      "data-topics-label": opts?.topicsLabel ?? "Sugestões de temas",
    })
  Component.css = Original.css
  Component.beforeDOMLoaded = closeScript
  Component.afterDOMLoaded = swap(
    swap(Original.afterDOMLoaded, NO_RESULTS, "noResults"),
    NO_RESULTS_HINT,
    "noResultsHint",
  )
  return Component
}
