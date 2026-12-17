# Blog Quartz Tasks

**Approved**: 2026-12-17 - user: "Aprovo, pode começar"
**Slice gate**: `npx tsx --test --test-reporter=spec tests/blog/*.test.ts`
**Run blog**: `npx tsx --test --test-reporter=spec tests/blog/*.test.ts`
**Build**: `npm ci; npm run blog:build; npx tsc --noEmit; npm run blog:test`

## Slices

- [x] **S1** Quartz copiado, build PT de um post, CI com deploy condicionado - POST-01, UI-01, PUB-01, PUB-03..06
  Where: cópia do Quartz v5.5.0 na raiz (sem `docs/`, `content/`, `.github/`, `Dockerfile`, `CHANGELOG.md`, `CODE_OF_CONDUCT.md`), `quartz.config.yaml`, `quartz/styles/custom.scss`, `.github/workflows/site.yml`, scripts npm `blog:*`, `tests/blog/helpers/build.ts`, fixtures PT mínimas, `tests/blog/workflow.unit.test.ts`. Remove `index.html`, `css/`, `js/`.
- [x] **S2** Plugins `site-nav` e `post-list`: navegação, home com lista de posts, tags, tema e busca/RSS PT - HOME-01, HOME-02, NAV-01, NAV-02, UI-02, UI-03, SEARCH-01, FEED-01, UI-04
  Where: `plugins/site-nav/`, `plugins/post-list/`, `content/pt/index.md`, `content/pt/tags/*.md` (4 stubs), tema no `quartz.config.yaml`. Testes incluem: post sem lista (`is-index`), RSS só com posts, quatro tag pages sem posts.
- [x] **S3** Contrato editorial: validador, nota do LinkedIn, guia do Grok Bot - PUB-02, POST-02, PUB-07
  Where: `scripts/validate-content.ts`, `plugins/linkedin-note/`, `EDITORIAL.md`.
- [x] **S4** Página "Sobre" PT com foto e PDF - ABOUT-01..03, UI-05
  Where: `content/pt/sobre.md` (texto narrativo redigido a partir de `index.html`), `git mv` da foto e do PDF para `content/pt/`.
- [x] **S5** Inglês: build EN, seletor, hreflang, validação de tradução, About EN - I18N-01..12
  Where: `quartz.config.en.yaml`, `scripts/merge-en.mjs`, `plugins/language-switcher/` (switcher, transformer do `<head>`, `counterpartHref`), `content/en/` com stubs de tag, regra de `translation` no validador.

## Checks

**C1** - Botão de tema alterna claro/escuro e a escolha persiste ao recarregar e ao navegar para outra página (UI-04)
Proof: walk - abrir `/` do build local, alternar o tema, recarregar, abrir um post; registrar em `## Handoff` `**Walked:**`

**C2** - Sem rolagem horizontal em home, post, tag e sobre a 375px e 1280px (UI-05)
Proof: walk - em cada página e largura, `document.documentElement.scrollWidth <= window.innerWidth`; registrar em `**Walked:**`

## Handoff

**Settled mid-build:** após o Verifier, notas de segurança - user: "Corrija as notas"
**Notes:** `npm test` (suite do Quartz) fica fora da linha Build: 3 arquivos falham também no Quartz 5.5.0 intocado em Node 22.22.2 (`ERR_INVALID_RETURN_PROPERTY_VALUE` no loader do tsx).
**Dispatched:** Verifier at c848cf3 (2026-12-17) - returned: FAIL, 1 finding, closed by 9c379aa
**Walked:** 2026-12-17, site de teste (conteúdo de produção + posts das fixtures) servido como o Pages (`/x` -> `x.html`) em localhost:8790.
- C1 (UI-04): em `/`, sem tema salvo, o sistema dava `dark`; clique no botão de tema -> `light`, `localStorage.theme=light`; recarga de `/` -> `light`; clique no post "Primeiro post de teste" -> `/posts/primeiro-post` em `light`; seletor EN -> `/en/posts/first-post` em `light`.
- C2 (UI-05): em 375px e 1280px, `scrollWidth <= clientWidth` em `/`, `/posts/primeiro-post`, `/tags/vida`, `/sobre`, `/en/`, `/en/posts/first-post`, `/en/tags/technology`, `/en/about`. A primeira passada falhou em 375px (padding duplicado em `main` e a tabela de trajetória alargando `main`); corrigido em `quartz/styles/custom.scss`, segunda passada 16/16 ok.
- Stories: home PT lista "Segundo post" antes de "Primeiro post"; post mostra data, leitura, tag e "Publicado originalmente no LinkedIn"; seletor EN no post traduzido; busca em `/en/posts/first-post` por "test" devolve só `/en/posts/first-post`.
