import { cloneElement } from "preact"
import { Darkmode } from "@quartz-community/darkmode/components"

// O script original gravava o tema do aparelho por cima da escolha da pessoa. Aqui o aparelho só
// decide enquanto não há escolha salva, e o nome do botão diz o que o clique faz.
const script = `
(() => {
  const system = window.matchMedia("(prefers-color-scheme: dark)")
  const saved = () => localStorage.getItem("theme")
  const current = () => saved() ?? (system.matches ? "dark" : "light")
  const show = () => {
    const theme = current()
    document.documentElement.setAttribute("saved-theme", theme)
    document.body?.classList.remove("theme-dark", "theme-light")
    document.body?.classList.add("theme-" + theme)
    for (const button of document.getElementsByClassName("darkmode")) {
      const label = theme === "dark" ? button.dataset.toLight : button.dataset.toDark
      button.setAttribute("aria-label", label)
      for (const title of button.querySelectorAll("title")) title.textContent = label
    }
    return theme
  }
  const change = () => {
    const theme = show()
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }))
  }
  const choose = () => {
    localStorage.setItem("theme", current() === "dark" ? "light" : "dark")
    change()
  }
  const followSystem = () => {
    if (saved() === null) change()
  }
  const setup = () => {
    show()
    for (const button of document.getElementsByClassName("darkmode")) {
      button.addEventListener("click", choose)
      window.addCleanup(() => button.removeEventListener("click", choose))
    }
  }
  show()
  system.addEventListener("change", followSystem)
  document.addEventListener("nav", setup)
  document.addEventListener("render", setup)
})()
`

export const ThemeToggle = (opts) => {
  const Original = Darkmode()
  const toDark = opts?.toDark ?? "Tema escuro"
  const toLight = opts?.toLight ?? "Tema claro"
  const Component = (props) =>
    cloneElement(Original(props), {
      "aria-label": toDark,
      "data-to-dark": toDark,
      "data-to-light": toLight,
    })
  Component.css = Original.css
  Component.beforeDOMLoaded = script
  return Component
}
