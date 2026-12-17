# Blog Quartz Specification

**Approved**: 2026-12-17 - user: "Aprovo, pode começar"

## Problem Statement

O emersondantas.eti.br hoje é um currículo de página única. Emerson quer um blog profissional e minimalista para publicar o que pensa sobre tecnologia e vida, começando por versões expandidas dos posts recentes do LinkedIn, escritas pela equipe editorial do Grok Bot. A trajetória profissional continua acessível numa página "Sobre", agora em formato narrativo.

## Goals

- [ ] Site em Quartz v5.5.0, publicado no GitHub Pages em emersondantas.eti.br, com posts em português na raiz e em inglês em `/en`.
- [ ] A equipe do Grok Bot publica um post abrindo um PR com Markdown; o post só vai ao ar quando Emerson faz o merge na `master`.
- [ ] Página "Sobre" narrativa, com trajetória condensada e link para o PDF do currículo.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Escrever os posts | Trabalho da equipe editorial do Grok Bot; esta feature entrega o site e o contrato de publicação |
| Importação automática do LinkedIn | O Grok Bot expande os posts manualmente |
| Grafo, explorer, backlinks, popover previews | Recursos de "digital garden"; o produto é um blog editorial |
| Sumário (ToC) e navegação anterior/próximo | Cromo extra para posts de tamanho médio; reavaliar quando houver posts longos |
| Comentários, newsletter, analytics | Nenhum pedido; cada um é uma feature própria |
| Redirecionamento automático por idioma do navegador | Q6: usuário escolheu seletor manual |
| Currículo completo em HTML (16 cargos detalhados) | Q1: detalhe fica no PDF |
| Alterar proteção de branch e fonte do Pages | Configurações da conta; Emerson as altera. São pré-condições de go-live (Go-live preconditions) |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | Post sem a aprovação de Emerson ir ao ar | PUB-04 |
| N2 | Rascunho publicado | PUB-01 |
| N3 | Deploy de build quebrado | PUB-05 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| Quartz v5.5.0 exige Node >= 22.22 e npm >= 10.9.2 | doc | `package.json` da tag v5.5.0, lido em 2026-12-17 |
| `quartz build` aceita `--config`/`-C`, `--directory`/`-d` e `--output`/`-o` | doc | https://github.com/jackyzha0/quartz/blob/v5.5.0/docs/cli/build.md |
| `locale` é um valor único por config; textos de interface seguem esse locale | doc | https://github.com/jackyzha0/quartz/blob/v5.5.0/docs/features/i18n.md |
| Quartz gera `pagina.html`; GitHub Pages serve `/pagina` mas não redireciona `/pagina/` | doc | https://github.com/jackyzha0/quartz/blob/v5.5.0/docs/hosting.md |
| Deploy no Pages pelo Actions exige "Source: GitHub Actions" nas configurações do repositório | doc | https://github.com/jackyzha0/quartz/blob/v5.5.0/docs/hosting.md, seção GitHub Pages |
| Domínio customizado exige arquivo `CNAME` na raiz do artefato publicado | doc | https://github.com/jackyzha0/quartz/blob/v5.5.0/docs/hosting.md, seção Custom Domain |

## Go-live preconditions

Ações de Emerson no GitHub; o agente as confere com `gh api` (somente leitura) antes de pedir o merge da migração.

| # | Precondition | When | Why |
| --- | --- | --- | --- |
| G1 | Pages Source = "GitHub Actions" | Antes do merge da migração na `master` | Hoje o Pages faz build legado (Jekyll) da `master`; ele publicaria o repositório cru, rascunhos inclusos (N2, N3) |
| G2 | `master` protegida: exige PR com aprovação de Emerson; Grok Bot sem push direto | Antes do primeiro PR do Grok Bot | Sem isso, N1 depende só de convenção |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| URL do PDF do currículo | Mantém `/download/curriculo_emerson_ruan_dantas_silva.pdf` | Custo zero; links externos existentes continuam válidos | y - padrão do código atual |
| Textos de interface fora do locale (tagline, rótulos de navegação) | Definidos por idioma em cada config | Cada build tem um locale | y - decorre de Q4 e Q6 |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 Formato de "Sobre": "Narrativa + resumo (Recommended)" - criteria ABOUT-01, ABOUT-02 / Out of Scope
- Q2 Fluxo de publicação do Grok Bot: "PR com sua aprovação (Recommended)" - criteria PUB-03, PUB-04
- Q3 Identidade visual: "Neutro + acento navy/dourado (Recommended)" - criteria UI-02, UI-03
- Q4 Idioma: "Português e inglês" - criteria I18N-01, I18N-02, I18N-03, I18N-04
- Q5 Tradução obrigatória: "Inglês opcional" - criteria I18N-03, I18N-05
- Q6 Entrada por idioma: "PT na raiz, seletor manual (Recommended)" - criteria I18N-01, I18N-06 / Out of Scope
- Q7 O que nunca pode acontecer: "Post sem sua aprovação,Rascunho publicado,Deploy de build quebrado" - criteria PUB-04, PUB-01, PUB-05
- Q8 Quem redige o texto de "Sobre": "Escreva vc mesmo" - criteria ABOUT-01, I18N-10
- Q10 Pré-condições de go-live (review R8, R9): "Aprovo, pode começar" - Go-live preconditions G1, G2 / Out of Scope
- Q9 Tags: "pode iniciar com as tags: tecnologia, vida, filosofia, livros" - criteria NAV-01, NAV-02, PUB-02, I18N-02, I18N-11


## User Stories

### P1: Ler posts ⭐ MVP

**User Story**: Como leitor, quero uma página inicial com os posts mais recentes e uma página de leitura limpa, para ler o que Emerson pensa sem distração.

**Why P1**: É o produto.

**Acceptance Criteria**:

1. **HOME-01** WHEN a visitor opens `/` THEN the site SHALL show the tagline, a link to `/sobre`, and every published PT post sorted by `date` descending, each with date, reading time, title, `description` and tag.
2. **HOME-02** IF no PT post is published THEN the site SHALL show the tagline, the link to `/sobre` and the text "Em breve, os primeiros textos." instead of the post list.
3. **NAV-01** The site SHALL show on every PT page a header with the site name linking to `/` and the links "Início", "Tecnologia", "Vida", "Filosofia", "Livros", "Sobre", plus search and theme toggle.
4. **NAV-02** WHEN a visitor opens `/tags/<tag>`, where `<tag>` is `tecnologia`, `vida`, `filosofia` or `livros`, THEN the site SHALL list only published PT posts with that tag.
6. **POST-01** WHEN a visitor opens a post THEN the site SHALL show title, date, reading time, tag and body in a single column with no sidebar.
7. **POST-02** WHERE a post has a `linkedin` URL in its frontmatter the site SHALL show "Publicado originalmente no LinkedIn" linking to that URL at the end of the post.
8. **UI-01** The site SHALL render no graph view, explorer or backlinks on any page.
9. **UI-02** The site SHALL keep body text and link colors at a contrast ratio of at least 4.5:1 against the background in both light and dark themes.
10. **UI-03** The site SHALL use `#0B1D32` (navy) or `#C9A84C` (gold) only for links, accents and borders, never as page background.
11. **UI-04** WHEN a visitor uses the theme toggle THEN the site SHALL switch between light and dark and keep the choice on the next page load.
12. **UI-05** WHILE the viewport is 375px or 1280px wide the site SHALL show no horizontal scroll on home, post, tag and about pages.
13. **SEARCH-01** WHEN a visitor searches on a PT page THEN the site SHALL return only PT pages.

**Independent Test**: Build com dois posts PT de exemplo; abrir `/`, um post e `/tags/vida`.

---

### P1: Página "Sobre" ⭐ MVP

**User Story**: Como recrutador ou leitor curioso, quero conhecer a história e a experiência de Emerson numa página própria.

**Why P1**: Pedido explícito; substitui o currículo que hoje ocupa a raiz.

**Acceptance Criteria**:

1. **ABOUT-01** WHEN a visitor opens `/sobre` THEN the site SHALL show the photo, a first-person narrative, a condensed timeline with period, role and company of each position, and education.
2. **ABOUT-02** WHEN a visitor opens `/sobre` THEN the site SHALL show links to the PDF at `/download/curriculo_emerson_ruan_dantas_silva.pdf`, to `https://www.linkedin.com/in/dantasemerson/` and to `https://github.com/emersondantas`.
3. **ABOUT-03** WHEN a visitor requests `/download/curriculo_emerson_ruan_dantas_silva.pdf` THEN the site SHALL serve the PDF.

**Independent Test**: Build e abrir `/sobre`; clicar no PDF.

---

### P1: Publicação pelo Grok Bot ⭐ MVP

**User Story**: Como equipe editorial do Grok Bot, quero um contrato claro de arquivo e um fluxo de PR, para publicar posts sem quebrar o site.

**Why P1**: Sem isso nenhum post chega ao site com segurança.

**Acceptance Criteria**:

1. **PUB-01** IF a content file has `draft: true` THEN the site SHALL omit it from every page, listing, tag page, search index, sitemap and RSS feed.
2. **PUB-02** IF a post lacks `title`, `date` or `description`, or has a tag outside its language's allowed set (PT: `tecnologia`, `vida`, `filosofia`, `livros`; EN: `technology`, `life`, `philosophy`, `books`) THEN the build SHALL fail with a message naming the file and the field.
3. **PUB-03** WHEN a pull request targets `master` THEN CI SHALL build the site and report pass or fail without deploying.
4. **PUB-04** The deploy workflow SHALL run only on a push to `master`.
5. **PUB-05** IF the build fails THEN the workflow SHALL not deploy, and the site SHALL keep serving the previous version.
6. **PUB-06** WHEN the deploy runs THEN the published artifact SHALL contain `CNAME` with `emersondantas.eti.br`.
7. **PUB-07** The repository SHALL contain a guide for the editorial team with the frontmatter contract, the folder of each language, the allowed tags and the PR flow.
8. **FEED-01** WHEN a reader requests `/index.xml` THEN the site SHALL return an RSS feed with only published PT posts.

**Independent Test**: Abrir PR com um post sem `description`; CI falha. Abrir PR com post válido; CI passa e nada é publicado até o merge.

---

### P2: Inglês

**User Story**: Como leitor de fora do Brasil, quero ler os posts e a apresentação em inglês.

**Why P2**: Pedido explícito (Q4), mas a tradução de cada post é opcional (Q5).

**Acceptance Criteria**:

1. **I18N-01** The site SHALL serve PT pages from `/` and EN pages from `/en`, each with interface text in its own language (`pt-BR`, `en-US`).
2. **I18N-02** The site SHALL show on every EN page a header with the site name linking to `/en` and the links "Home", "Technology", "Life", "Philosophy", "Books", "About", plus search and theme toggle.
3. **I18N-03** WHERE a page has a counterpart in the other language the site SHALL show a PT/EN switcher linking to that counterpart.
4. **I18N-04** WHERE a page has a counterpart the site SHALL emit `<link rel="alternate" hreflang>` tags for both languages.
5. **I18N-05** IF a post has no counterpart THEN the site SHALL hide the language switcher on that post.
6. **I18N-06** WHEN a visitor opens `/` THEN the site SHALL serve the PT home with no redirect, whatever the browser language.
7. **I18N-07** IF a post's `translation` field points to a file that does not exist THEN the build SHALL fail naming both files.
8. **I18N-08** WHEN a visitor searches on an EN page THEN the site SHALL return only EN pages.
9. **I18N-09** WHEN a reader requests `/en/index.xml` THEN the site SHALL return an RSS feed with only published EN posts.
10. **I18N-10** WHEN a visitor opens `/en/about` THEN the site SHALL show the content of ABOUT-01 and ABOUT-02 in English.
11. **I18N-11** WHEN a visitor opens `/en/tags/<tag>`, where `<tag>` is `technology`, `life`, `philosophy` or `books`, THEN the site SHALL list only published EN posts with that tag.
12. **I18N-12** IF no EN post is published THEN `/en` SHALL show the tagline, the link to `/en/about` and the text "First posts coming soon." instead of the post list.

**Independent Test**: Build com um post PT traduzido e um sem tradução; conferir seletor, hreflang, busca e RSS em `/en`.

---

## Sources

- `index.html` atual - fatos da trajetória, links de LinkedIn e GitHub, paleta navy `#0B1D32` e dourado `#C9A84C`
