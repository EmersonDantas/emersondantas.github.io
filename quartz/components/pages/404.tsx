import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"

const lowercaseRedirect = `
if (typeof fetchData !== "undefined") {
  fetchData.then(function(index) {
    var basePath = document.body.dataset.basepath || "";
    if (basePath.length > 1 && basePath.endsWith("/")) {
      basePath = basePath.slice(0, -1);
    }
    var pathname = window.location.pathname;
    var hasBasePrefix = basePath.length > 1 && pathname.startsWith(basePath);
    if (hasBasePrefix) {
      pathname = pathname.slice(basePath.length);
    }
    if (pathname.startsWith("/")) {
      pathname = pathname.slice(1);
    }
    if (pathname.endsWith("/")) {
      pathname = pathname.slice(0, -1);
    }
    if (pathname.endsWith(".html")) {
      pathname = pathname.slice(0, -5);
    }
    if (pathname.endsWith("/index")) {
      pathname = pathname.slice(0, -6);
    }
    var lowered = pathname.toLowerCase();
    if (lowered !== pathname && index[lowered] != null) {
      var prefix = hasBasePrefix ? basePath : "";
      var target = prefix + (prefix.endsWith("/") ? "" : "/") + lowered;
      window.location.replace(target);
    }
  });
}
`

const NotFound: QuartzComponent = (_props: QuartzComponentProps) => {
  return (
    <article class="popover-hint not-found">
      <p class="not-found-code" aria-hidden="true">
        404
      </p>
      <div class="not-found-copy" data-lang="pt">
        <h1>Página não encontrada</h1>
        <p>Esta página não existe ou o endereço mudou.</p>
        <ul class="not-found-links">
          <li>
            <a href="/">Início</a>
          </li>
          <li>
            <a href="/posts/">Textos</a>
          </li>
          <li>
            <a href="#busca" data-open-search>
              Busca
            </a>
          </li>
        </ul>
      </div>
      <div class="not-found-copy" data-lang="en">
        <h1>Page not found</h1>
        <p>This page does not exist, or the address has changed.</p>
        <ul class="not-found-links">
          <li>
            <a href="/en/">Home</a>
          </li>
          <li>
            <a href="/en/posts/">Posts</a>
          </li>
          <li>
            <a href="#search" data-open-search>
              Search
            </a>
          </li>
        </ul>
      </div>
      <script dangerouslySetInnerHTML={{ __html: lowercaseRedirect }} />
    </article>
  )
}

NotFound.css = `
.not-found {
  margin: 0.25rem 0 1.5rem;
}

.not-found-code {
  margin: 0 0 0.55rem;
  padding-left: 0.6rem;
  border-left: var(--brand-rule-width, 3px) solid var(--brand-ochre, #b8923a);
  font-family: var(--codeFont);
  font-size: 0.8125rem;
  letter-spacing: 0.08em;
  color: var(--brand-ochre-dark, #7a5d18);
}

.not-found h1 {
  margin: 0.15rem 0 0.7rem;
  font-family: var(--headerFont);
  font-size: 2.125rem;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.018em;
  color: var(--dark);
}

.not-found p {
  margin: 0;
  max-width: var(--brand-reading-measure, 600px);
}

.not-found-copy[data-lang="en"] {
  display: none;
}

html[data-not-found-lang="en"] .not-found-copy[data-lang="pt"] {
  display: none;
}

html[data-not-found-lang="en"] .not-found-copy[data-lang="en"] {
  display: block;
}

.not-found-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem 1.15rem;
  list-style: none;
  margin: 1.45rem 0 0;
  padding: 0;
}

.not-found-links a {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  font-family: var(--uiFont);
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--dark);
  text-decoration: underline;
  text-decoration-color: var(--brand-ochre-dark, #7a5d18);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 3px;
}

.not-found-links a:hover,
.not-found-links a:focus-visible {
  color: var(--brand-ochre-dark, #7a5d18);
}

.not-found-links a:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}

:root[saved-theme="dark"] .not-found-code {
  color: var(--brand-ochre-light, #d4b15f);
}

:root[saved-theme="dark"] .not-found-links a {
  text-decoration-color: var(--brand-ochre-light, #d4b15f);
}

:root[saved-theme="dark"] .not-found-links a:hover,
:root[saved-theme="dark"] .not-found-links a:focus-visible {
  color: var(--brand-ochre-light, #d4b15f);
}

@media (max-width: 799px) {
  .not-found h1 {
    font-size: 1.75rem;
  }
}
`

// Runs in <head> on every page. Pathname is enough: English pages already use lang=en,
// and GitHub Pages serves this Portuguese 404.html for missing /en/... URLs too.
NotFound.beforeDOMLoaded = `
(function () {
  var path = location.pathname;
  var en = path === "/en" || path.indexOf("/en/") === 0;
  document.documentElement.setAttribute("data-not-found-lang", en ? "en" : "pt");
  if (en) document.documentElement.lang = "en";
})();
`

NotFound.afterDOMLoaded = `
var notFoundNavEn = [
  ["Home", "/en/"],
  ["Posts", "/en/posts/"],
  ["About", "/en/about"]
];
var notFoundNavPt = [
  ["Início", "/"],
  ["Textos", "/posts/"],
  ["Sobre", "/sobre"]
];

function isEnglishNotFoundPath() {
  var path = location.pathname;
  return path === "/en" || path.indexOf("/en/") === 0;
}

function setText(el, value) {
  if (el) el.textContent = value;
}

function setAttr(el, name, value) {
  if (el) el.setAttribute(name, value);
}

function localizeNotFoundChrome(en) {
  var title = en ? "Page not found" : "Página não encontrada";
  document.documentElement.lang = en ? "en" : "pt";
  document.documentElement.setAttribute("data-not-found-lang", en ? "en" : "pt");
  document.title = title;
  // A busca monta os links com este prefixo; sem ele, um resultado em inglês abriria sem /en.
  if (en) document.body.dataset.basepath = "/en";
  var desc = document.querySelector('meta[name="description"]');
  setAttr(desc, "content", title);
  var ogTitle = document.querySelector('meta[property="og:title"]');
  setAttr(ogTitle, "content", title);
  var twitterTitle = document.querySelector('meta[name="twitter:title"]');
  setAttr(twitterTitle, "content", title);

  var home = document.querySelector(".page-title a");
  setAttr(home, "href", en ? "/en/" : "/");

  var nav = document.querySelector(".site-nav");
  setAttr(nav, "aria-label", en ? "Navigation" : "Navegação");
  var links = nav ? nav.querySelectorAll("a") : [];
  var items = en ? notFoundNavEn : notFoundNavPt;
  for (var i = 0; i < links.length && i < items.length; i++) {
    links[i].textContent = items[i][0];
    links[i].setAttribute("href", items[i][1]);
    links[i].removeAttribute("aria-current");
  }

  var searchButton = document.querySelector(".search-button");
  setAttr(searchButton, "aria-label", en ? "Search" : "Pesquisar");
  setText(searchButton ? searchButton.querySelector("p") : null, en ? "Search" : "Pesquisar");
  var search = document.querySelector(".search");
  setAttr(search, "data-no-results", en ? "No posts found." : "Nenhum texto encontrado.");
  setAttr(search, "data-no-results-hint", en ? "Try another word." : "Tente outra palavra.");
  setAttr(search, "data-close", en ? "Close" : "Fechar");
  setAttr(search, "data-results-label", en ? "Search results" : "Resultados da busca");
  setAttr(search, "data-topics-label", en ? "Topic suggestions" : "Sugestões de temas");
  setText(document.querySelector(".search-close"), en ? "Close" : "Fechar");
  var searchBar = document.querySelector(".search-bar");
  setAttr(searchBar, "aria-label", en ? "Search for something..." : "Pesquisar por algo");
  setAttr(searchBar, "placeholder", en ? "Search for something..." : "Pesquisar por algo");

  var switcher = document.querySelector(".language-switcher");
  if (switcher) {
    switcher.textContent = en ? "PT" : "EN";
    switcher.setAttribute("href", en ? "/" : "/en/");
    switcher.setAttribute("hreflang", en ? "pt-BR" : "en");
    switcher.setAttribute("lang", en ? "pt-BR" : "en");
    switcher.setAttribute("aria-label", en ? "Ler em português" : "Read in English");
  }

  // theme-toggle lê estes dois textos a cada troca de tema.
  var dark = document.documentElement.getAttribute("saved-theme") === "dark";
  var toDark = en ? "Dark theme" : "Tema escuro";
  var toLight = en ? "Light theme" : "Tema claro";
  var darkBtn = document.querySelector("button.darkmode");
  setAttr(darkBtn, "data-to-dark", toDark);
  setAttr(darkBtn, "data-to-light", toLight);
  setAttr(darkBtn, "aria-label", dark ? toLight : toDark);
  var icons = darkBtn ? darkBtn.querySelectorAll("title") : [];
  for (var k = 0; k < icons.length; k++) setText(icons[k], dark ? toLight : toDark);

  var rss = document.querySelector("a.rss-link");
  if (rss) {
    rss.setAttribute("href", en ? "https://emersondantas.eti.br/en/index.xml" : "https://emersondantas.eti.br/index.xml");
    rss.setAttribute("aria-label", en ? "RSS" : "Assine o RSS");
  }
  var rssAlt = document.querySelector('link[rel="alternate"][type="application/rss+xml"]');
  if (rssAlt) {
    rssAlt.setAttribute("title", en ? "RSS" : "Assine o RSS");
    rssAlt.setAttribute("href", en ? "https://emersondantas.eti.br/en/index.xml" : "https://emersondantas.eti.br/index.xml");
  }

  setText(document.querySelector(".email-subscribe-link"), en ? "Subscribe by email" : "Assinar por e-mail");
}

function openNotFoundSearch(event) {
  var button = document.querySelector(".search-button");
  if (!button) return;
  event.preventDefault();
  button.click();
  var bar = document.querySelector(".search-bar");
  if (bar) bar.focus();
}

function setupNotFoundPage() {
  if (!document.body || document.body.dataset.slug !== "404") return;
  localizeNotFoundChrome(isEnglishNotFoundPath());
  var openers = document.querySelectorAll("[data-open-search]");
  for (var i = 0; i < openers.length; i++) {
    if (openers[i].getAttribute("data-search-bound") === "true") continue;
    openers[i].setAttribute("data-search-bound", "true");
    openers[i].addEventListener("click", openNotFoundSearch);
  }
}

document.addEventListener("nav", setupNotFoundPage);
document.addEventListener("render", setupNotFoundPage);
if (document.body) setupNotFoundPage();
`

export default (() => NotFound) satisfies QuartzComponentConstructor
