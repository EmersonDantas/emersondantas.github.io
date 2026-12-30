# Guia de Identidade para o Agente do Blog — Emerson Dantas ("Margem & Grifo")

Guia operacional curto para aplicar a identidade visual e verbal **Direção 01 — Margem & Grifo** em toda publicação futura em `emersondantas.eti.br` (PT-BR e EN). Complementa o `EDITORIAL.md` do repositório.

---

## 1. Regras fixas (não alterar)

1. **Assinatura e nome:** sempre `Emerson Dantas` com o filete vertical ocre `#B8923A` à esquerda (`| Emerson Dantas`). Não trocar por iniciais isoladas em cabeçalho, não girar o filete, não distorcer a marca.
2. **Tipografia do blog (`quartz.config.yaml`):**
   - Títulos e assinatura: **Newsreader** (`title` e `header`)
   - Corpo de leitura longa: **Source Serif 4** (`body`)
   - Código e metadados: **IBM Plex Mono** (`code`)
   - Interface/tabelas: **IBM Plex Sans** (com fallback `system-ui`)
3. **Paleta e contraste (WCAG 2.2 AA):**
   - Modo claro: fundo `#F8F7F4` (papel), texto `#272C33`, títulos/links `#0F2236`, hover/rótulos `#7A5D18`, metadados `#525D6A`, divisórias `#E2DFD7`.
   - Modo escuro: fundo `#0B1622`, texto `#E6E9ED`, títulos `#F8F7F4`, links `#D4B15F`, apoio `#AFBECC`, metadados `#9BB0C2`, divisórias `#24374D`.
   - **Proibido:** usar `#B8923A` (ocre grifo) como cor de texto sobre fundo claro (contraste < 4.5:1 — usar `#7A5D18`), usar `#0F2236` ou `#B8923A` como fundo de página inteira no blog, ou usar ocre acima de ~5% da área da tela.
4. **Capas Open Graph (`1200 × 630 px`):**
   - **Tecnologia (`tecnologia` / `technology`):** capa **escura** (`#0F2236`, texto `#F8F7F4`, kicker `#D4B15F`).
   - **Vida, Filosofia e Livros (`vida`, `filosofia`, `livros`, `livros/*` e equivalentes em EN):** capa **clara** (`#F8F7F4`, texto `#0F2236`, kicker `#7A5D18`).
   - **Filete ocre `#B8923A` à esquerda** e rodapé com `| Emerson Dantas` + `emersondantas.eti.br` são fixos.
   - **Títulos longos:** o gerador (`socialImage.tsx`) ajusta automaticamente em até 3 linhas reduzindo a fonte (`54 → 48 → 42 → 38 px`) e, só se ultrapassar 3 linhas em `38 px`, corta na fronteira de palavra com `…` (nunca corta palavra ao meio).
5. **Estética proibida:** sem robôs, cérebros digitais, circuitos decorativos, terminais falsos, gradientes neon ou stock genérico de IA.
6. **Preservação técnica:** nunca alterar URLs existentes, traduções (`translation:`), metadados SEO ou o bloco de Google Analytics (`G-26D6G44GQ4`) em `quartz/components/Head.tsx`.
7. **Separação de marcas:** o **Aurum** tem identidade própria; não migrar a estética do Aurum para o blog pessoal.

---

## 2. O que pode variar por publicação

- **Tamanho do título:** títulos reais sem encurtamento artificial; o gerador adapta a escala tipográfica entre `54 px` e `38 px`.
- **Editorias e subtags de livros:** qualquer combinação válida do `EDITORIAL.md` (`tecnologia`, `vida`, `filosofia`, `livros`, `livros/<slug>` e equivalentes EN). Se um artigo misturar `tecnologia` com outra tag, prevalece a capa escura.
- **Elementos internos do artigo:** citações (`blockquote`, automaticamente com filete vertical ocre de 3 px), tabelas comparativas, blocos de código e diagramas SVG sóbrios (usando exclusivamente `#0F2236`, `#272C33`, `#525D6A`, `#AFBECC`, `#B8923A` e `#F8F7F4`).
- **Idioma:** PT-BR ou EN, mantendo o mesmo tom (primeira pessoa sóbria, pergunta real confrontada com experiência, raciocínio explícito, sem autoelogio nem jargão promocional).
- **Nota de origem (`linkedin:`):** opcional no frontmatter quando o texto nasceu no LinkedIn.

---

## 3. Como gerar e conferir uma capa localmente

O Quartz já gera automaticamente `<slug>-og-image.webp` (1200×630) para todo artigo em `npm run blog:build` usando `socialImage.tsx`. Para gerar e inspecionar uma capa isolada em PNG antes de abrir o PR:

```bash
# A partir de um arquivo Markdown real (lê title, tags, date e idioma do caminho)
npm run brand:cover -- content/pt/posts/<slug>.md

# Ou especificando saída e/ou metadados manualmente
npm run brand:cover -- content/en/posts/<slug>.md cover-previews/minha-capa.png
npm run brand:cover -- --title "Título do artigo" --tags filosofia,livros --lang pt-BR --date 2026-12-29 --out cover-previews/teste.png
```

O comando imprime no terminal o tema escolhido (`dark`/`light`), o `kicker`, o `fontSize`, o número de linhas e se houve truncamento (`truncated: true/false`).

---

## 4. Checklist antes de abrir o PR

- [ ] **Frontmatter completo e válido:** `title`, `date` (`YYYY-MM-DD` sem aspas), `description` (sem `]]>`), `tags` válidas do idioma e `translation` (se houver versão no outro idioma, existente e não-rascunho).
- [ ] **Voz preservada:** primeira pessoa calma, sem hipérboles, sem autoelogio e sem misturar o tom do X no blog.
- [ ] **Capa OG conferida:** gerada via `npm run brand:cover -- <artigo.md>` ou inspecionada em `public/posts/<slug>-og-image.webp` — cor correta para a editoria (escura p/ tecnologia, clara p/ vida/filosofia/livros), acentos intactos, ≤ 3 linhas, sem palavra cortada.
- [ ] **Imagens e diagramas (se houver):** sem stock genérico de IA; diagramas seguindo a paleta e com texto alternativo (`alt`) descritivo.
- [ ] **Validação automatizada verde:**
  ```bash
  npm run blog:check
  npm run blog:build
  ```
- [ ] **Branch isolada e PR:** commit em branch dedicada (nunca push direto na `master`); aguardar revisão e merge do Emerson.
