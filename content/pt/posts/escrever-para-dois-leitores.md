---
title: "Escrever para dois leitores: a pessoa que abre a página e o agente que ela mandou"
date: 2027-01-12
description: Alguns sites já publicam um llms.txt pensado para agentes, mas publicar o arquivo não garante que alguém o leia. O que ajuda quando a mesma página passa a ter dois leitores.
tags:
  - tecnologia
---

Tem um tipo novo de conteúdo aparecendo na web, e ele não foi escrito para a gente. Em alguns sites, ao lado da página que a pessoa abre no navegador, surgem um arquivo chamado `llms.txt` e versões das páginas em Markdown puro, sem menu nem rodapé. Parece texto feito para chamar a atenção dos agentes de IA e facilitar a leitura deles.

Faz sentido. Quando alguém pede a um agente para usar uma biblioteca nova, ele vai atrás da documentação antes de escrever a primeira linha. E encontra uma página feita para quem olha a tela, com a informação cercada de menus que não servem para ele.

Aí a mesma página passa a ter dois leitores: o agente e a pessoa que o mandou, que depois abre a página para conferir a resposta. Para esse leitor que é agente, Jeremy Howard, da Answer.AI, publicou em 3 de setembro de 2024 a proposta do [llms.txt](https://llmstxt.org/). A ideia me parece boa e prática. Mas publicar o arquivo não garante que alguém vá lê-lo.

## Um índice em Markdown

O llms.txt é um arquivo de texto em Markdown, publicado em `/llms.txt` na raiz do site ou de uma seção, como `/docs/llms.txt`. Começa com o nome do projeto, traz um resumo curto e lista links para as páginas mais úteis, cada um com uma nota opcional sobre o que tem ali. A proposta também sugere uma versão em Markdown de cada página, no mesmo endereço com `.md` no fim. O agente lê o índice, escolhe o link que interessa e busca só aquela página, já limpa.

![Exemplo da estrutura de um arquivo llms.txt: título, descrição opcional, detalhes e seções com listas de links](./images/llmstxt-exemplo-do-formato.png)

*Exemplo da estrutura de um llms.txt na versão anterior da proposta, publicado em [llmstxt.org](https://llmstxt.org/) sob a licença [Apache 2.0](https://github.com/answerdotai/llms-txt/blob/main/LICENSE). A seção "Optional" que aparece na imagem foi removida na v2.1, de novembro de 2026.*

A proposta foi revista em agosto e em novembro de 2026, e o próprio site diz que o uso mais forte está na documentação de software, onde agentes de código o seguem para achar referências de API e tutoriais.

## Publicar não garante leitura

A pergunta que interessa é outra: quantos sites fazem isso, e quem busca o arquivo?

Em 31 de agosto de 2026, a [Common Crawl](https://commoncrawl.org/blog/a-content-analysis-of-llms-txt-files-from-the-july-2026-crawl-archive), que mantém um arquivo aberto da web, publicou uma análise do seu crawl de julho de 2026. Ela pediu o `/llms.txt` de uma amostra aleatória de sites que consegue acessar, e 11,72% devolveram um arquivo de texto. Dos 584.107 arquivos analisados, 68,27% foram gerados por template ou plugin, e só a Wix responde por 41,34%.

O [capítulo de SEO do Web Almanac 2025](https://almanac.httparchive.org/en/2025/seo), do HTTP Archive, tinha encontrado arquivos llms.txt válidos em cerca de 2% dos sites. Só que as duas medições olham grupos e critérios diferentes, então os números não formam um antes e depois.

E publicar não mostra quem busca o arquivo. Num [estudo de 15 de junho de 2026](https://ahrefs.com/blog/llmstxt-study/), a Ahrefs, empresa de SEO, analisou os registros de acesso de cerca de 38 mil domínios com llms.txt válido, todos usuários da ferramenta Ahrefs Web Analytics, e viu que 97% desses arquivos não receberam nenhum pedido em maio de 2026. A própria Ahrefs lembra que buscar o arquivo não quer dizer que ele foi lido. Entre os pedidos que chegaram, porém, os agentes de IA e a infraestrutura que os atende responderam por 10,5%, mais que qualquer outro tipo de robô de IA.

Do outro lado, a [documentação do Google sobre os recursos de IA da Busca](https://developers.google.com/search/docs/appearance/ai-features), atualizada em 2 de dezembro de 2026, afirma que esse tipo de arquivo "will neither harm nor help your site's visibility or rankings in Google Search, as Google Search ignores them".

Isso não quer dizer que ninguém lê. Na mesma página, o Google diz que tudo bem criar esses arquivos para outros serviços que os usem. E o [Lighthouse](https://developer.chrome.com/docs/lighthouse/agentic-browsing), ferramenta de auditoria do Chrome, ganhou uma categoria experimental para agentes que verifica se há um llms.txt na raiz do domínio. Se ele não existir, a [auditoria](https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt) fica como não aplicável, porque por enquanto o arquivo é opcional.

E Jeremy Howard, como autor, tem interesse em que a proposta dê certo. Na página de [mudanças](https://llmstxt.org/changes.html), ele escreve que milhares de sites publicam o arquivo e que agentes de código o usam de forma confiável. As medições independentes mostram que ele ainda está em uma minoria dos sites.

## O que ajuda os dois leitores

Para mim, a parte mais útil da proposta são as orientações de escrita. O site recomenda linguagem concisa e clara, descrições informativas nos links e nada de jargão sem explicação. E sugere um teste: pedir a um agente que responda perguntas sobre o conteúdo partindo só do llms.txt.

Nada disso serve só para máquina. Quem abre a documentação também agradece um resumo claro e links que dizem para onde levam. Na prática, escrever bem para o agente melhora o texto para a pessoa.

Se você mantém um site, uma documentação ou um blog, isto ajuda os dois leitores:

- **Um resumo que diz o que o site é.** Duas ou três frases diretas antes dos links.
- **Links com descrição.** Uma nota curta dizendo o que cada página resolve.
- **Versões em Markdown das páginas principais.** O agente lê o texto sem limpar o HTML.
- **O mesmo conteúdo nas duas versões.** Se elas divergem, alguém sai com a informação errada.
- **O teste com um agente.** Perguntas reais sobre o seu conteúdo, para ver se ele chega às respostas certas.

Eu incentivo experimentar. Nos EUA, 42% dos adultos dizem usar chatbots de IA para buscar informação, o uso mais comum, segundo o [Pew Research Center](https://www.pewresearch.org/internet/2026/06/17/americans-and-ai-2026-chatbots-smart-devices-and-views-on-impact/). É gente buscando com IA, não assistentes lendo llms.txt, mas, como o arquivo ainda está em uma minoria dos sites, eu vejo aí uma chance de se destacar. É um arquivo de texto, custa pouco e o teste mostra rápido se ajuda. Só não vale tratá-lo como atalho para a busca: o Google diz que ignora esse arquivo. O ganho possível é ajudar quem chega ao seu conteúdo por meio de um agente a encontrar a informação certa.

## A página continua sendo para pessoas

Volto ao agente que foi atrás da documentação. Ele trouxe uma resposta, e a pessoa abriu a página para conferir. Se as duas leituras contam a mesma história, o trabalho de escrever valeu para os dois.

O llms.txt ainda está em uma minoria dos sites e fica de fora da Busca do Google. Mesmo assim, ele abre um caminho e deixa uma pergunta boa para quem publica na web: se um agente vai ler isto por alguém, o texto ajuda a encontrar o que importa? Quem responder bem a essa pergunta agora, escrevendo com clareza para os dois leitores, sai na frente.
