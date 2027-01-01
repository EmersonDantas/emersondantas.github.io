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
// No celular não há tecla Esc nem área livre óbvia para tocar fora da busca.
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
    prompt.querySelector(".search-bar").after(close)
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
