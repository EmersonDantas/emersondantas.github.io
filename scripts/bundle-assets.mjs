// Reduz o que cada página carrega, depois do build do Quartz:
// - as folhas de estilo viram um arquivo só (inline seria repetido em cada página pré-carregada);
// - os scripts de página viram um arquivo só;
// - a busca (script e índice) só é baixada quando alguém vai usá-la.
// Uso interno: bundleAssets(outDir) no build, com as árvores PT e EN no lugar.
import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { transform } from "esbuild"

const STYLESHEET = /<link href="([^"]+\.css)" rel="stylesheet"[^>]*>/g
const ASSET_PRELOAD = /<link rel="preload" href="[^"]+" as="(?:style|script)"\s*\/?>/g
const PRESCRIPT = /<script src="([^"]*prescript-[0-9a-f]+\.js)"[^>]*><\/script>/
const PAGE_SCRIPT =
  /<script src="([^"]*(?:static\/resource-after|postscript)-[0-9a-f]+\.js)"[^>]*><\/script>/g
const SCRIPT_IMPORT = /import\("\.\/(static\/scripts\/[^"]+\.js)"\)/g
const SEARCH_MARK = "content-index-updated"
const NAV_LISTENER = /document\.addEventListener\("nav",\s*([\w$]+)\)/g

/** Runs in the page until the search script takes over. `importSearch` resolves when it is ready. */
export function searchLoader(importSearch) {
  let state = "idle"
  let ready

  const load = () => {
    if (!ready) {
      state = "loading"
      ready = importSearch().then(
        () => {
          state = "ready"
        },
        (error) => {
          state = "idle"
          ready = undefined
          throw error
        },
      )
    }
    return ready
  }
  const parts = () => {
    const root = document.querySelector(".search")
    return {
      button: root?.querySelector(".search-button"),
      container: root?.querySelector(".search-container"),
      input: root?.querySelector(".search-bar"),
    }
  }
  const close = () => {
    const { button, container } = parts()
    container?.classList.remove("active")
    button?.setAttribute("aria-expanded", "false")
  }
  // The field opens at once, inside the user's gesture (phones only show the keyboard then).
  const open = async (prefix) => {
    const { button, container, input } = parts()
    if (!button || !container || !input) return
    container.classList.add("active")
    button.setAttribute("aria-expanded", "true")
    if (prefix) input.value = prefix
    input.focus()
    try {
      await load()
    } catch (error) {
      console.warn("[busca] não foi possível carregar", error)
      close()
      return
    }
    if (!container.classList.contains("active") || !button.isConnected) return
    button.click()
    if (input.value) input.dispatchEvent(new Event("input"))
  }
  const onButton = (event) =>
    event.target instanceof Element && event.target.closest(".search-button")
  const warm = (event) => {
    if (state === "idle" && onButton(event)) load().catch(() => {})
  }

  document.addEventListener("pointerover", warm, { passive: true })
  document.addEventListener("focusin", warm)
  document.addEventListener(
    "click",
    (event) => {
      if (state === "ready" || !onButton(event)) return
      event.preventDefault()
      event.stopPropagation()
      open()
    },
    true,
  )
  document.addEventListener("keydown", (event) => {
    if (state === "ready") return
    if (event.key === "Escape") close()
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return
    event.preventDefault()
    open(event.shiftKey ? "#" : "")
  })
  // A result opened with a full page load: the search script highlights the term.
  if (sessionStorage.getItem("search-term")) load().catch(() => {})
}

/** The search script sets itself up on `nav`, which has already fired when it loads on demand. */
export function prepareSearchScript(source) {
  const handlers = [...source.matchAll(NAV_LISTENER)]
  if (handlers.length !== 1) {
    throw new Error(`search script: expected 1 nav listener, found ${handlers.length}`)
  }
  return `${source}\nexport const ready = ${handlers[0][1]}();\n`
}

const hash = (content) => createHash("sha256").update(content).digest("hex").slice(0, 8)
const wrap = (source) => `(function () {${source}\n})();`
// `<` stays out of inline code, so nothing in it can close the tag.
const inlineScript = (source) => source.replace(/<\/script/gi, "<\\/script")

function walkHtml(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkHtml(full, files)
    else if (entry.name.endsWith(".html")) files.push(full)
  }
  return files
}

export async function bundleAssets(outDir) {
  const used = new Set()
  const bundles = new Map()
  const resolve = (page, url) =>
    url.startsWith("/") ? path.join(outDir, url) : path.join(path.dirname(page), url)
  const load = (file) => {
    used.add(file)
    return readFileSync(file, "utf8")
  }
  const publish = (name, content, ext = "js") => {
    const url = `/static/bundle/${name}-${hash(content)}.${ext}`
    mkdirSync(path.join(outDir, "static", "bundle"), { recursive: true })
    writeFileSync(path.join(outDir, url), content)
    return url
  }

  const styles = (files) => {
    const css = files.map(load).join("\n").trim()
    if (/@import|@charset/i.test(css) || /url\((?!\s*["']?(?:data:|https?:|\/|#))/i.test(css)) {
      throw new Error("stylesheet cannot be bundled: @import, @charset or relative url()")
    }
    return publish("site", css, "css")
  }

  const script = async (files) => {
    const sources = []
    let search
    for (const file of files) {
      const source = load(file)
      if (!path.basename(file).startsWith("postscript-")) {
        sources.push(source)
        continue
      }
      // The orchestrator lists the SPA router last; it fires the first `nav`.
      for (const [, rel] of source.matchAll(SCRIPT_IMPORT)) {
        const part = load(path.join(path.dirname(file), rel))
        if (!part.includes(SEARCH_MARK)) {
          sources.push(part)
          continue
        }
        if (search) throw new Error("more than one search script")
        const { code } = await transform(prepareSearchScript(part), { minify: true, format: "esm" })
        search = publish("search", code)
        const importer = `() => import(${JSON.stringify(search)}).then((m) => m.ready)`
        sources.push(`(${searchLoader.toString()})(${importer})`)
      }
    }
    if (!search) throw new Error("search script not found in the page scripts")
    const { code } = await transform(sources.map(wrap).join("\n"), { minify: true })
    return publish("site", code)
  }

  const once = async (kind, files, build) => {
    const key = [kind, ...files].join("|")
    if (!bundles.has(key)) bundles.set(key, await build(files))
    return bundles.get(key)
  }

  for (const page of walkHtml(outDir)) {
    let html = readFileSync(page, "utf8")
    const css = [...html.matchAll(STYLESHEET)].map((m) => resolve(page, m[1]))
    const js = [...html.matchAll(PAGE_SCRIPT)].map((m) => resolve(page, m[1]))
    // Redirect pages (aliases) carry no assets.
    if (css.length === 0 && js.length === 0) continue
    const pre = html.match(PRESCRIPT)
    if (css.length === 0 || js.length === 0 || !pre) throw new Error(`unexpected assets in ${page}`)

    const style = `<link rel="stylesheet" href="${await once("css", css, styles)}" data-persist>`
    const bundle = `<script src="${await once("js", js, script)}" type="module" data-persist></script>`
    const prescript = `<script data-persist>${inlineScript(load(resolve(page, pre[1])).trim())}</script>`

    let first = true
    html = html.replace(ASSET_PRELOAD, "").replace(STYLESHEET, () => {
      const tag = first ? style : ""
      first = false
      return tag
    })
    html = html.replace(PRESCRIPT, () => prescript)
    let left = js.length
    html = html.replace(PAGE_SCRIPT, () => (--left === 0 ? bundle : ""))
    writeFileSync(page, html)
  }

  for (const file of used) rmSync(file, { force: true })
}
