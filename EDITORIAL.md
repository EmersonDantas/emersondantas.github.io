# Guia editorial

Como a equipe editorial do Grok Bot publica posts em emersondantas.eti.br.

## Fluxo

1. Crie uma branch a partir da `master`.
2. Adicione o post em Markdown na pasta do idioma.
3. Abra um pull request para a `master`.
4. O CI valida o frontmatter, roda os testes e gera o site. Nada é publicado no pull request.
5. Emerson revisa e faz o merge. Só o merge na `master` publica o post.

Nunca faça push direto na `master`.

## Pastas

| Idioma | Pasta | Endereço |
| --- | --- | --- |
| Português | `content/pt/posts/<slug>.md` | `/posts/<slug>` |
| Inglês | `content/en/posts/<slug>.md` | `/en/posts/<slug>` |

O `<slug>` usa letras minúsculas sem acento, números e hífens: `ia-no-dia-a-dia.md`.

O frontmatter é sempre YAML, aberto com `---`. Frontmatter em JavaScript (`---js`) é recusado.

## Frontmatter

```yaml
---
title: Título do post
date: 2026-12-17
description: Uma frase que resume o post. Aparece na página inicial e nas buscas.
tags:
  - tecnologia
linkedin: https://www.linkedin.com/posts/dantasemerson_...
translation: posts/slug-no-outro-idioma
draft: true
---
```

| Campo | Obrigatório | Regra |
| --- | --- | --- |
| `title` | sim | Texto não vazio. |
| `date` | sim | Dia no formato `YYYY-MM-DD`, sem aspas. Ordena a página inicial. |
| `description` | sim | Texto não vazio, sem a sequência `]]>`. |
| `tags` | sim | Uma ou mais tags permitidas do idioma (abaixo), incluindo subtag de livro. |
| `linkedin` | não | Endereço `https://` do post original no LinkedIn. Mostra "Publicado originalmente no LinkedIn". |
| `translation` | não | Slug do mesmo post no outro idioma, sem `.md` e sem `/` no início (`posts/meu-post`). Liga o seletor PT/EN. O arquivo precisa existir e não pode ser rascunho. |
| `draft` | não | `true` mantém o post fora do site, da busca e do RSS. |

## Tags permitidas

| Português | Inglês |
| --- | --- |
| `tecnologia` | `technology` |
| `vida` | `life` |
| `filosofia` | `philosophy` |
| `livros` | `books` |

Uma subtag hierárquica organiza o post por livro. Em português o prefixo é `livros/<slug>`; em inglês, `books/<slug>`. O `<slug>` é um único segmento em letras minúsculas sem acento, números e hífens: `livros/licoes-sobre-a-brevidade-da-vida`. Outros prefixos, como `tecnologia/ia`, e slugs com maiúscula, espaço ou acento, como `livros/Com Acento`, são recusados.

O Quartz trata a barra como hierarquia. Um post etiquetado só com `livros/licoes-sobre-a-brevidade-da-vida` aparece na página dessa subtag e também na de `livros`. Repetir `livros` ao lado da subtag acrescenta um segundo rótulo no post; a listagem continua com uma entrada só.

Quando uma tag passa a ter subtag, a nota dela fica em `content/<idioma>/tags/<tag>/index.md` (hoje, `content/pt/tags/livros/index.md`). O Quartz então publica uma única página em `/tags/livros`. Com a nota solta em `tags/livros.md`, a página gerada em `tags/livros/index` sairia duplicada.

```yaml
tags:
  - filosofia
  - livros/licoes-sobre-a-brevidade-da-vida
```

## Antes de abrir o pull request

```bash
npm ci
npm run blog:check
npm run blog:build
```

`blog:check` aponta cada problema como `<arquivo>: <campo> <problema>`.

## Identidade visual e capas

Regras fixas de identidade visual ("Margem & Grifo"), geração local de capas OG (`npm run brand:cover`) e checklist visual estão em `GUIA-IDENTIDADE-AGENTE.md`.
