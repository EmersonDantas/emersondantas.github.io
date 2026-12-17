# Blog Quartz Design

**Spec**: `.specs/features/blog-quartz/spec.md`
**Status**: Draft
**Reviewed**: review.md

---

## Architecture Overview

Cópia do Quartz v5.5.0 na raiz do repositório (AD-001). Dois builds, um por idioma (AD-002). Um validador de conteúdo roda antes dos builds. Quatro plugins locais em `plugins/` fornecem os componentes que nenhum plugin do Quartz oferece. Um único workflow faz build e testes em todo PR e em todo push na `master`, e só publica no push na `master`.

```mermaid
flowchart TD
    PR[PR do Grok Bot] --> CI
    PUSH[push na master] --> CI
    subgraph CI[job build]
      V[scripts/validate-content.ts<br/>content/pt + content/en] --> T[testes tests/blog]
      T --> BPT[quartz build<br/>-d content/pt -o public]
      BPT --> BEN[quartz build -C quartz.config.en.yaml<br/>-d content/en -o public-en]
      BEN --> M[build-site.mjs move public-en para public/en]
      M --> U[upload-pages-artifact public]
    end
    U -->|só push na master| D[job deploy<br/>actions/deploy-pages]
    D --> GP[GitHub Pages<br/>emersondantas.eti.br]
```

O build EN escreve em `public-en` e só depois é movido para `public/en`. Assim um build nunca apaga a saída do outro, seja qual for a política de limpeza do `-o` (ver Risks).

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| Frame `full-width` | `quartz/components/frames/FullWidthFrame.tsx` (Quartz 5.5.0) | `layout.byPageType.<content,folder,tag>.template: full-width` - coluna única, sem sidebars (POST-01, UI-05) |
| Drafts embutido | `quartz/plugins/builtins/drafts.ts` | `configuration.drafts.publish: false` (padrão) - remove `draft: true` antes de qualquer emissor (PUB-01) |
| `@quartz-community/created-modified-date` | plugin padrão | `priority: [frontmatter, git, filesystem]`, `defaultDateType: created` - a data exibida é o `date` do frontmatter |
| `@quartz-community/content-meta` | plugin padrão | data e tempo de leitura no post (POST-01) |
| `@quartz-community/tag-list` | plugin padrão | tag no post (POST-01) |
| `@quartz-community/tag-page` | plugin padrão | `/tags/<tag>` (NAV-02, I18N-11), com frame `full-width` |
| `@quartz-community/search`, `@quartz-community/darkmode`, `@quartz-community/page-title` | plugins padrão | posição `header` (NAV-01, I18N-02, UI-04) |
| `@quartz-community/cname` | plugin padrão | escreve `CNAME` a partir de `baseUrl` (PUB-06); desligado no config EN |
| Built-in `contentIndex` | `quartz/plugins/builtins/contentIndex.ts` | sitemap, RSS `index.xml` e índice de busca por build (FEED-01, SEARCH-01, I18N-08, I18N-09) |
| Assets embutido | `quartz/plugins/emitters/assets.ts` | copia `content/pt/download/*.pdf` e `content/pt/assets/*` para a saída (ABOUT-03) |
| `quartz/styles/custom.scss` | Quartz 5.5.0 | estilos do site fora das cascade layers |
| `gray-matter`, `yaml`, `preact`, `preact-render-to-string`, `tsx` | `package.json` do Quartz 5.5.0 | parse de frontmatter e YAML, render de componentes em teste, runner `node:test` - nenhuma dependência nova |
| Fatos de "Sobre" | `index.html` atual (linhas 95-112, timeline, formação 707-728) | fonte do texto narrativo PT/EN que o agente redige (Q8) |
| Foto e PDF | `assets/img/emerson-profile-portrait.jpg`, `download/curriculo_emerson_ruan_dantas_silva.pdf` | `git mv` para `content/pt/assets/` e `content/pt/download/` |

### Integration Points

| System | Integration Method |
| --- | --- |
| GitHub Pages | `actions/upload-pages-artifact` + `actions/deploy-pages@v5`; Emerson muda Source para "GitHub Actions" |
| Grok Bot | PR com arquivos em `content/pt/posts/` e `content/en/posts/`, seguindo `EDITORIAL.md` |

---

## Components

### Plugins locais `plugins/*`

- **Purpose**: Componentes e o `<head>` extra que o blog precisa e nenhum plugin do Quartz tem.
- **Shape**: o loader posiciona um componente por entrada de plugin e só registra o componente pelo nome do plugin quando o plugin tem um componente (`quartz/plugins/loader/componentLoader.ts:72-84`, `config-loader.ts:1301-1312`). Por isso são quatro plugins, um componente cada, cada um com sua entrada, `layout` e `options` no config:
  - `plugins/site-nav`, `plugins/post-list`, `plugins/linkedin-note`, `plugins/language-switcher` (este também é transformer, para o `<head>`).
- **Location e build**: cada plugin é ESM puro em JavaScript, sem etapa de build: `package.json` (manifesto `quartz` com `category`, `components`, `quartzVersion: ">=5.5.0"`, `preact` em `peerDependencies`, `exports` `.` e `./components` apontando para `dist/`), `dist/index.js`, `dist/components/index.js`, componentes escritos com `h` do `preact`. Nada de `tsup`; o `dist/` é o código-fonte. Instalados com `npx quartz plugin add ./plugins/<nome>`; entram em `quartz.lock.json`.
- **Interfaces** (opções vindas de cada `quartz.config*.yaml`):
  - `SiteNav({ links: {label, href}[] })` - `header`; links de navegação do idioma (NAV-01, I18N-02).
  - `LanguageSwitcher({ label: string, otherBase: string, tagMap })` - `header`; renderiza `<a data-router-ignore href=counterpartHref(...)>` ou nada (I18N-03, I18N-05). `data-router-ignore` tira o link do roteador SPA (`quartz/components/scripts/spa.inline.ts:32`), então a troca de idioma carrega a página inteira e a busca lê o índice do outro build (SEARCH-01, I18N-08).
  - `PostList({ emptyText: string, dateLocale: string })` - `afterBody` com `condition: is-index` (`quartz/plugins/loader/conditions.ts:7`); lista `allFiles` cujo slug começa com `posts/`, por `dates.created` desc; cada item mostra data, tempo de leitura, título, `description`, primeira tag (HOME-01, HOME-02, I18N-12).
  - `LinkedinNote({ label: string })` - `afterBody`; renderiza `<a href={frontmatter.linkedin}>label</a>` quando o campo existe (POST-02).
  - Transformer do `language-switcher` com as mesmas opções - `externalResources().additionalHead`: emite `<link rel="alternate" hreflang>` para a página e a contraparte quando `counterpartHref` devolve valor (I18N-04).
  - `counterpartHref(slug: string, frontmatter, opts: { otherBase: string, tagMap: Record<string,string> }): string | null` - função pura em `plugins/language-switcher/dist/lib.js`, usada pelo switcher e pelo transformer:
    - página com `translation` no frontmatter: `otherBase + translation`;
    - `index`: `otherBase` (home sempre tem contraparte);
    - `tags/<t>` com `t` em `tagMap`: `otherBase + "tags/" + tagMap[t]`;
    - qualquer outro caso: `null`.
  - `isPost(slug)`, `sortPosts(files)` - funções puras em `plugins/post-list/dist/lib.js`, usadas por `PostList`.
- **Dependencies**: só `preact` (peer, ligado ao `node_modules` do site).
- **Reuses**: manifesto do plugin-template do Quartz; textos de interface vêm das opções, não do i18n do Quartz, porque cada build já tem seu idioma.

### Validador de conteúdo

- **Purpose**: Recusar conteúdo fora do contrato antes do build (PUB-02, I18N-07).
- **Location**: `scripts/validate-content.ts`, executado por `npx tsx scripts/validate-content.ts content`; exit 1 com uma linha por erro `<arquivo>: <campo> <problema>`.
- **Interfaces**:
  - `validateTree(root: string): Problem[]` onde `Problem = { file: string, field: string, message: string }`.
  - Regras de `title`, `description`, `date`, `tags`, `linkedin`, `draft` para `content/{pt,en}/posts/**/*.md`; a regra de `translation` para todo `.md` que tem o campo:
    - `title`, `description`: string não vazia.
    - `date`: data sem hora. Aceita o `Date` que o YAML produz para `date: 2026-12-17` sem aspas (com hora `00:00:00Z`) ou a string `"2026-12-17"`; recusa outra forma. `EDITORIAL.md` documenta a forma sem aspas.
    - `tags`: lista com 1 ou mais itens, todos no conjunto do idioma (PUB-02).
    - `linkedin`, quando presente: URL `https:` com host `linkedin.com` ou `*.linkedin.com` (vira `href`; fecha `javascript:` e afins).
    - `translation`, quando presente: `content/<outro idioma>/<translation>.md` existe (I18N-07) e, se o arquivo de origem não é rascunho, o alvo também não tem `draft: true` (link para 404 que exporia o slug do rascunho).
    - `draft`, quando presente: booleano.
- **Dependencies**: `gray-matter`.

### Configs

- **`quartz.config.yaml`** (PT): `extends: default`; uma entrada por plugin local, cada uma com `layout` e `options`; `pageTitle: Emerson Dantas`, `locale: pt-BR`, `baseUrl: emersondantas.eti.br`, `enablePopovers: false`, `analytics: null`, `slugs.stripDiacritics: true`, tema (cores e fontes abaixo); desliga `explorer`, `graph`, `backlinks`, `breadcrumbs`, `reader-mode`, `table-of-contents`, `note-properties`, `comments`, `recent-notes`, `footer` default links (footer só com LinkedIn e GitHub); liga os quatro plugins locais com opções PT; `layout.byPageType.{content,folder,tag}.template: full-width`.
- **`quartz.config.en.yaml`**: `extends: ./quartz.config.yaml`; muda `locale: en-US`, `baseUrl: emersondantas.eti.br/en`, opções EN dos plugins locais, desliga `cname`.
- **Tema**:
  - Fontes: `header`/`title` Inter, `body` Source Serif 4, `code` IBM Plex Mono; `custom.scss` aplica Inter à navegação, meta e listas.
  - Claro: `light #ffffff`, `lightgray #e5e7eb`, `gray #6b7280`, `darkgray #1f2937`, `dark #0B1D32`, `secondary #0B1D32`, `tertiary #7a5f1c`, `highlight rgba(201,168,76,0.12)`.
  - Escuro: `light #0f1115`, `lightgray #2a2f3a`, `gray #9ca3af`, `darkgray #d1d5db`, `dark #f3f4f6`, `secondary #C9A84C`, `tertiary #e0c77f`, `highlight rgba(201,168,76,0.15)`.
  - O dourado `#C9A84C` sobre branco não chega a 4.5:1; no claro ele aparece só em borda e marcador (UI-02, UI-03).

### Workflow

- **Location**: `.github/workflows/site.yml`.
- `on: pull_request` (branches `master`) e `push` (branches `master`). Sem `workflow_dispatch`.
- Job `build`: checkout (`fetch-depth: 0`), Node 24, `npm ci`, `npm run blog:check` (validador + testes do blog), `npm run blog:build`, `actions/upload-pages-artifact` com `public`.
- Job `deploy`: `needs: build`, `if: github.event_name == 'push' && github.ref == 'refs/heads/master'`, `environment: github-pages`, `actions/deploy-pages@v5`.
- Permissões `contents: read`, `pages: write`, `id-token: write`. `concurrency: { group: pages, cancel-in-progress: false }` só no job `deploy`, para um PR nunca cancelar um deploy pendente.

### Scripts npm

- `blog:validate`: `tsx scripts/validate-content.ts content`.
- `blog:build`: `node scripts/build-site.mjs content public`. O script roda o build PT; a partir da S5 também o EN em `public-en` e o move para `public/en`. Os testes de build chamam o mesmo script sobre `tests/fixtures/content`. O validador roda em `blog:check`, antes do build no CI.
- `blog:test`: `tsx --test tests/blog/*.test.ts`.
- `blog:check`: `npm run blog:validate && npm run blog:test`.

### Testes de build

- `tests/blog/helpers/build.ts`: roda os dois builds sobre `tests/fixtures/content/{pt,en}` numa pasta temporária, uma vez por processo (cache em módulo), e devolve o caminho da saída.
- Fixtures: as mesmas páginas fixas de produção (index, sobre/about, stubs de tag) mais PT com um post traduzido, um sem tradução, um com `linkedin`, um `draft: true`, posts em cada uma das quatro tags; EN com a tradução, `about.md`, `index.md`; `sobre.md`, `index.md`, PDF e foto falsos.

---

## Data Models

### Frontmatter de post

```yaml
title: string            # obrigatório
date: YYYY-MM-DD         # obrigatório; data exibida e ordem da lista
description: string      # obrigatório; resumo da lista e meta description
tags: [tecnologia]       # obrigatório, 1+; PT: tecnologia|vida|filosofia|livros, EN: technology|life|philosophy|books
linkedin: https://www.linkedin.com/...   # opcional; POST-02
translation: posts/slug  # opcional; slug no outro idioma, sem extensão
draft: true              # opcional; PUB-01
```

### Árvore de conteúdo

```
content/pt/index.md            # tagline + link /sobre; translation: index; unlisted: true
content/pt/sobre.md            # translation: about; unlisted: true
content/pt/tags/<tag>.md       # um stub por tag (4); unlisted: true
content/pt/posts/<slug>.md
content/pt/assets/emerson-profile-portrait.jpg
content/pt/download/curriculo_emerson_ruan_dantas_silva.pdf
content/en/index.md            # translation: index; unlisted: true
content/en/about.md            # translation: sobre; unlisted: true
content/en/tags/<tag>.md       # um stub por tag (4); unlisted: true
content/en/posts/<slug>.md
content/en/assets/emerson-profile-portrait.jpg
```

`unlisted: true` tira home, sobre/about e stubs de tag do RSS, do sitemap e da busca (`quartz/plugins/builtins/contentIndex.ts:195`): o RSS embutido indexa toda página publicada, e essas páginas sem `date` ganhariam data do checkout do CI (FEED-01, I18N-09). Custo aceito: "Sobre" não aparece na busca nem no sitemap; continua no header. Os stubs de tag garantem `/tags/<tag>` para as oito tags mesmo sem posts (NAV-02, I18N-11).

`translation` em `index.md`, `sobre.md` e `about.md` usa a mesma regra de `counterpartHref`; o validador checa a existência em todos os arquivos que têm o campo, não só em posts.

---

## Error Handling

- O validador roda antes dos builds e falha com todos os problemas de uma vez, não no primeiro.
- `blog:build` usa `&&`: qualquer etapa falha, o job `build` falha, o artefato não sobe e `deploy` não roda (PUB-05).

---

## Must never

| # | Mechanism |
| --- | --- |
| N1 | Job `deploy` com `if: github.event_name == 'push' && github.ref == 'refs/heads/master'`; PR só roda `build`. O merge na `master` é o ato de aprovação; a proteção de branch exigindo PR é configuração do GitHub que Emerson liga (Out of Scope). Teste de workflow prova o `if` (PUB-04). |
| N2 | Drafts embutido com `publish: false`, antes de qualquer emissor; teste de build procura o draft da fixture em HTML, tag page, `contentIndex.json`, `sitemap.xml` e `index.xml` (PUB-01). |
| N3 | `deploy` tem `needs: build`; `build` encadeia validador, testes e builds com `&&`; o Pages mantém a última publicação quando nada novo é publicado (PUB-05). |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| Config padrão liga `analytics: plausible` | `quartz.config.default.yaml:8-9` (Quartz 5.5.0) | Script de terceiro sem pedido | `analytics: null` no config PT; teste de build procura `plausible` na saída |
| `note-properties` vem ligado e mostra o frontmatter em painel | `quartz.config.default.yaml:221` | `linkedin` e `translation` apareceriam como propriedades cruas | Desligar; coberto pelo teste de POST-01 (sem painel) |
| Política de limpeza de `-o` no segundo build não documentada | `docs/cli/build.md` | Build EN poderia apagar o PT | EN escreve em `public-en`, `merge-en.mjs` move; S1 confirma |
| Busca e SPA entre builds no mesmo domínio | `quartz/components/renderPage.tsx:113-123`, `spa.inline.ts:32` | Após trocar de idioma pelo SPA, a busca usaria o índice do primeiro build | `data-router-ignore` em todo link entre idiomas; teste unitário do atributo; teste de build lê `public/en/static/contentIndex.json` |
| Plugins locais precisam de `dist/` | `docs/advanced/making plugins.md` "Shipping Pre-built Output" | CI sem build do plugin falha | Plugins em JS puro: `dist/` é a fonte, sem etapa de build |
| Tag sem post não gera página | `docs/plugins/TagPage.md` | Links fixos do header dariam 404 no lançamento | Stub `content/<lang>/tags/<tag>.md` para as oito tags; teste de build confirma as oito páginas sem posts; S2 confirma que o stub gera a página |
| Pages hoje é build legado da `master` (Jekyll) | `gh api repos/emersondantas/emersondantas.github.io/pages`: `build_type: legacy` | Merge antes de trocar a Source publicaria o repositório cru, rascunhos inclusos | Pré-condição de go-live (escalada a Emerson, review.md R9) |
| Markdown do Grok pode trazer HTML cru | conteúdo de PR | Script injetado no site | Revisão no PR (N1); `linkedin` validado como `https://*.linkedin.com` |
| `generate-docx.py` grava em `download/` | `generate-docx.py:412` | A pasta deixa de ter o PDF após o `git mv` | Script fora do escopo; continua funcionando se a pasta existir. Avisar Emerson |
| GitHub Pages não redireciona `/x/` para `/x` | `docs/hosting.md:129` | Links com barra final quebram | Todos os links internos sem barra final; teste de build procura `href="/sobre/"` e afins |
| API de plugins do v5 é recente | `docs/advanced/making plugins.md` | Upgrade do Quartz pode quebrar o plugin | `quartzVersion: ">=5.5.0"` no manifesto; testes de build pegam a quebra |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Onde roda a validação | Script antes do build, não transformer do Quartz | Precisa ver os dois idiomas para I18N-07; um build só vê o seu `-d` |
| Lista da home | Componente próprio `PostList` | `recent-notes` não mostra `description` e filtro exige override em TS |
| Plugins locais em JS puro | Sem TypeScript nem `tsup` | Evita toolchain extra no CI; quatro componentes pequenos |
| Workflow | Um arquivo, `deploy` condicionado | Mesmos passos de build no PR e no push, sem duplicar |
| Fonte da data | Frontmatter `date`, `defaultDateType: created` | Data editorial estável, não a data do último commit |
| Sem `workflow_dispatch` | Deploy só por push | PUB-04 literal |
