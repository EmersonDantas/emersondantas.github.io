# Guia de Identidade para o Agente do Blog — Emerson Dantas ("Margem & Grifo")

Guia operacional curto para aplicar a identidade visual e verbal **Direção 01 — Margem & Grifo** em toda publicação futura em `emersondantas.eti.br` (PT-BR e EN). Complementa o `EDITORIAL.md` do repositório.

---

## 1. Regras fixas (não alterar)

1. **Assinatura e nome:** sempre `Emerson Dantas` com o filete vertical ocre `#B8923A` à esquerda (`| Emerson Dantas`), com área de proteção livre antes da navegação. Não trocar por iniciais isoladas em cabeçalho, não girar o filete, não distorcer a marca.
2. **Tipografia do blog (`quartz.config.yaml`):**
   - Títulos e assinatura: **Newsreader** (`400, 500, 600`)
   - Corpo de leitura longa: **Source Serif 4** (`400, 600`, itálico; `18 px` e entrelinha `1,7` no desktop, `17 px` no celular, coluna única de `600 px`, ~65–72 caracteres, com cabeçalho e rodapé na mesma largura)
   - Código e metadados: **IBM Plex Mono** (`400, 500, 600`)
   - Interface, navegação e tabelas: **IBM Plex Sans** (`400, 500, 600`, carregada via `configuration.fonts.interface`)
3. **Paleta e contraste (WCAG 2.2 AA):**
   - Modo claro: fundo `#F8F7F4` (papel), texto `#272C33`, títulos/links `#0F2236` com sublinhado sólido `#7A5D18` (`5,75:1`), hover/rótulos `#7A5D18`, metadados `#525D6A`, divisórias `#E2DFD7`.
   - Modo escuro: fundo `#0B1622`, texto `#E6E9ED`, títulos `#F8F7F4`, links `#D4B15F` com sublinhado sólido, apoio `#AFBECC`, metadados `#9BB0C2`, divisórias `#24374D`.
   - **Proibido:** usar `#B8923A` (ocre grifo) como cor de texto ou sublinhado de link sobre fundo claro (contraste < 4.5:1 — usar `#7A5D18`), usar `#0F2236` ou `#B8923A` como fundo de página inteira no blog, ou usar ocre acima de ~5% da área da tela.
4. **Gesto de Margem & Grifo dentro do artigo:**
   - Todo artigo publicado exibe automaticamente a **Nota de margem / Margin note** (`./plugins/margin-note`, alimentada pelo `description` do frontmatter) como comentário lateral na margem direita no desktop (`≥ 1140 px`) e nota inline com filete ocre de `3 px` no celular/tablet.
   - Citações (`blockquote`) recebem o mesmo filete vertical ocre de `3 px` sobre fundo papel sutil (`#F2EFE8` claro / `#132233` escuro).
   - Grifos (`<mark>` ou `.grifo`) usam marca-texto ocre suave com sublinhado `#B8923A`; anotações extras inline do autor podem usar `.nota-autor` com `.nota-autor-rotulo` em `IBM Plex Mono`.
5. **Capas Open Graph (`1200 × 630 px`):**
   - **Um único filete vertical ocre `#B8923A`** à esquerda por capa (sem repetir filete antes do nome no rodapé).
   - **Regra de prioridade de editoria:** `tecnologia` / `technology` (mesmo combinada com outras tags) e artigos **sem tag** geram capa **escura** (`#0F2236`, texto `#F8F7F4`, kicker `#D4B15F`); `vida`, `filosofia`, `livros` / `livros/*` (e equivalentes EN, sem `tecnologia`) geram capa **clara** (`#F8F7F4`, texto `#0F2236`, kicker `#7A5D18`).
   - **Fonte única entre build e demo:** `socialImage.tsx` (Satori do build `.webp`) e `scripts/generate-cover.ts` (CLI `.png`) usam os mesmos arquivos TTF locais (`assets/brand/fonts/Newsreader-Medium.ttf`, `IBMPlexMono-Regular.ttf`, `IBMPlexMono-Medium.ttf`), com editoria, data e domínio em `IBM Plex Mono`.
   - **Títulos longos:** `fitCoverTitle` ajusta automaticamente em até 3 linhas (`54 → 48 → 42 → 38 px`) e, só se ultrapassar 3 linhas em `38 px`, corta na fronteira de palavra com `…`.
   - **Capa da home (PT e EN):** o destaque é a primeira frase da description gerada (a abertura da home); o nome `Emerson Dantas` fica só no rodapé. Posts e demais páginas continuam com o título da página.
6. **Estética proibida:** sem robôs, cérebros digitais, circuitos decorativos, terminais falsos, gradientes neon ou stock genérico de IA.
7. **Preservação técnica:** nunca alterar URLs existentes, traduções (`translation:`), metadados SEO ou o bloco de Google Analytics (`G-26D6G44GQ4`) em `quartz/components/Head.tsx`.
8. **Separação de marcas:** o **Aurum** tem identidade própria; não migrar a estética do Aurum para o blog pessoal.
9. **Textos de abertura e apresentação aprovados (29/12/2026):** usar exatamente os textos abaixo, sem misturar com as alternativas descartadas.
   - **Frase de abertura do blog:**
     - PT-BR: Escrevo sobre engenharia de software, IA, livros e a vida que acontece entre um deploy e outro.
     - EN: I write about software engineering, AI, books, and the life that happens between one deploy and the next.
   - **Apresentação de uma linha:**
     - PT-BR: Engenheiro de software sênior e arquiteto de soluções; escrevo sobre tecnologia, filosofia, livros e vida.
     - EN: Senior software engineer and solutions architect; I write about technology, philosophy, books, and life.
   - **Bio curta:**
     - PT-BR: Sou Emerson Dantas, engenheiro de software sênior e arquiteto de soluções, com foco em backend, arquitetura e uso prático de agentes de IA. Também pesquisei priorização de dívida técnica baseada em risco e mantenho o Aurum, meu projeto pessoal de organização financeira. Escrevo em emersondantas.eti.br sobre o que testo no código, os livros que leio, filosofia, fé e a vida fora da tela.
     - EN: I'm Emerson Dantas, a senior software engineer and solutions architect focused on backend systems, architecture, and practical work with AI agents. I have also researched risk-based technical debt prioritization and maintain Aurum, my personal finance project. At emersondantas.eti.br, I write about what I test in code, the books I read, philosophy, faith, and life away from the screen.
   - **Bio para eventos e palestras:**
     - PT-BR: Emerson Dantas é engenheiro de software sênior e arquiteto de soluções, atualmente no Banco Inter (via act digital), com formação em Sistemas de Informação pela UFPB e MBA em Arquitetura de Software e Soluções. Ao longo da carreira em logística, serviços financeiros e plataformas digitais — além da pesquisa sobre priorização de dívida técnica baseada em risco e dos experimentos com agentes de IA no projeto pessoal Aurum —, desenvolveu o hábito de confrontar ideias com a prática e documentar o raciocínio por escrito. Esse mesmo olhar aparece no blog bilíngue emersondantas.eti.br, onde escreve sobre tecnologia, livros, filosofia e a vida, incluindo reflexões a partir da fé cristã.
     - EN: Emerson Dantas is a senior software engineer and solutions architect, currently at Banco Inter (through act digital), with a degree in Information Systems from UFPB and an MBA in Software and Solutions Architecture. Across roles in logistics, financial services, and digital platforms — alongside research on risk-based technical debt prioritization and experiments with AI agents in his personal project Aurum — he built a habit of testing ideas against practice and writing out the reasoning. The same lens shapes his bilingual blog emersondantas.eti.br, where he writes about technology, books, philosophy, and life, including reflections grounded in Christian faith.

---

## 2. O que pode variar por publicação

- **Tamanho do título:** títulos reais sem encurtamento artificial; o gerador adapta a escala tipográfica entre `54 px` e `38 px`.
- **Editorias e subtags de livros:** qualquer combinação válida do `EDITORIAL.md` (`tecnologia`, `vida`, `filosofia`, `livros`, `livros/<slug>` e equivalentes EN).
- **Elementos internos do artigo:** citações (`blockquote`), grifos pontuais (`<mark>`/`.grifo`), anotações do autor (`.nota-autor`), tabelas comparativas, blocos de código e diagramas SVG sóbrios (paleta `#0F2236`, `#272C33`, `#525D6A`, `#AFBECC`, `#B8923A` e `#F8F7F4`).
- **Idioma:** PT-BR ou EN, mantendo a mesma voz (examinar uma questão, confrontá-la com a experiência e explicar a conclusão, em primeira pessoa sóbria e sem autoelogio).
- **Nota de origem (`linkedin:`):** opcional no frontmatter quando o texto nasceu no LinkedIn.

---

## 3. Como gerar e conferir uma capa localmente

O Quartz gera automaticamente `<slug>-og-image.webp` (1200×630) para todo artigo em `npm run blog:build` via `socialImage.tsx`. Para gerar e inspecionar uma capa isolada em PNG antes de abrir o PR:

```bash
# A partir de um arquivo Markdown real (lê title, tags, date e idioma do caminho)
npm run brand:cover -- content/pt/posts/<slug>.md

# Ou especificando saída e/ou metadados manualmente
npm run brand:cover -- content/en/posts/<slug>.md cover-previews/minha-capa.png
npm run brand:cover -- --title "Título do artigo" --tags filosofia,livros --lang pt-BR --date 2026-12-29 --out cover-previews/teste.png
```

Confira também o arquivo `.webp` realmente emitido em `public/posts/<slug>-og-image.webp` (ou `public/en/posts/<slug>-og-image.webp`) após `npm run blog:build`.

---

## 4. Checklist antes de abrir o PR

- [ ] **Frontmatter completo e válido:** `title`, `date` (`YYYY-MM-DD` sem aspas), `description` (vira a Nota de margem do artigo; sem `]]>`), `tags` válidas do idioma e `translation` (se houver versão no outro idioma, existente e não-rascunho).
- [ ] **Voz preservada:** primeira pessoa calma, sem hipérboles, sem autoelogio e sem misturar o tom do X no blog.
- [ ] **Capa OG conferida:** gerada via `npm run brand:cover -- <artigo.md>` e conferida em `public/posts/<slug>-og-image.webp` — 1 filete único, metadados em `IBM Plex Mono`, cor correta para a editoria, acentos intactos, ≤ 3 linhas, sem palavra cortada.
- [ ] **Imagens e diagramas (se houver):** sem stock genérico de IA; diagramas seguindo a paleta e com texto alternativo (`alt`) descritivo.
- [ ] **Validação automatizada verde:**
  ```bash
  npx tsc --noEmit
  npm run blog:check
  npm test
  npm run blog:build
  ```
- [ ] **Branch isolada e PR:** commit em branch dedicada (nunca push direto na `master`); aguardar revisão e merge do Emerson.
