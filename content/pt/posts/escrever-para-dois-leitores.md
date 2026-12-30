---
title: "Escrever para dois leitores: a pessoa que abre a página e o agente que ela mandou"
date: 2027-01-12
description: Sites já publicam um llms.txt pensado para agentes, mas a adoção medida em 2025 ainda era pequena. O que muda quando a mesma página passa a ter dois leitores.
tags:
  - tecnologia
---

Tem um tipo novo de conteúdo aparecendo na web, e ele não foi escrito para a gente. Em alguns sites, ao lado da página que a pessoa abre no navegador, surgem um arquivo chamado `llms.txt` e versões das páginas em Markdown puro, sem menu nem rodapé. Parece texto feito para chamar a atenção dos agentes de IA e facilitar a leitura deles.

Faz sentido. Quando alguém pede a um agente para usar uma biblioteca nova, ele vai atrás da documentação antes de escrever a primeira linha. E encontra uma página feita para quem olha a tela, com a informação de que precisa cercada de menus e seletores que não servem para ele.

Aí a mesma página passa a ter dois leitores: o agente e a pessoa que o mandou, que depois abre a página para conferir a resposta. Uma proposta pensada para o leitor que é agente é o [llms.txt](https://llmstxt.org/), publicada por Jeremy Howard, da Answer.AI, em 3 de setembro de 2024. A ideia me parece boa e prática. Mas publicar o arquivo não garante que alguém vá lê-lo.

## Um índice em Markdown

O llms.txt é um arquivo de texto em Markdown, publicado em `/llms.txt` na raiz do site ou de uma seção, como `/docs/llms.txt`. Começa com o nome do projeto, traz um resumo curto e lista links para as páginas mais úteis, cada um com uma nota opcional sobre o que tem ali. A proposta também sugere uma versão em Markdown de cada página, no mesmo endereço com `.md` no fim. O agente lê o índice, escolhe o link que interessa e busca só aquela página, já limpa.

![Exemplo da estrutura de um arquivo llms.txt: título, descrição opcional, detalhes e seções com listas de links](./images/llmstxt-exemplo-do-formato.png)

*Exemplo da estrutura de um llms.txt na versão anterior da proposta, publicado em [llmstxt.org](https://llmstxt.org/) sob a licença [Apache 2.0](https://github.com/answerdotai/llms-txt/blob/main/LICENSE). A seção "Optional" que aparece na imagem foi removida na v2.1, de novembro de 2026.*

A proposta foi revista em agosto e em novembro de 2026, e o próprio site diz que o uso mais forte está na documentação de software, onde agentes de código seguem o llms.txt para achar referências de API e tutoriais.

## Publicar não garante leitura

A pergunta que interessa é outra: quantos sites fazem isso, e quem lê?

O [capítulo de SEO do Web Almanac 2025](https://almanac.httparchive.org/en/2025/seo), publicado pelo HTTP Archive em janeiro de 2026, encontrou arquivos llms.txt válidos em 2,13% dos sites na versão desktop e em 2,10% na mobile, o que deu 324.184 arquivos entre os sites mobile. São dados de 2025, e a foto pode ter mudado, mas naquele momento a adoção era pequena.

Também tem o jeito como esses arquivos chegaram lá. Pelos comentários que alguns plugins deixam nos arquivos que geram, 39,6% dos arquivos llms.txt estavam ligados ao All in One SEO e 3,6% ao Yoast SEO, dois plugins de SEO para WordPress. Nesses casos, não dá para saber se o dono do site escolheu publicar o arquivo ou se ele veio com o plugin.

Do outro lado, a [documentação do Google sobre os recursos de IA da Busca](https://developers.google.com/search/docs/appearance/ai-features) afirma que esse tipo de arquivo "will neither harm nor help your site's visibility or rankings in Google Search, as Google Search ignores them". Para a Busca, o arquivo não ajuda nem atrapalha.

Isso não quer dizer que ninguém lê. Na mesma página, o Google diz que tudo bem criar esses arquivos para outros serviços que os usem. E o [Lighthouse](https://developer.chrome.com/docs/lighthouse/agentic-browsing), ferramenta de auditoria do Chrome, ganhou uma categoria experimental para agentes que verifica se há um llms.txt na raiz do domínio. Se ele não existir, a [auditoria](https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt) fica como não aplicável, porque por enquanto o arquivo é opcional. E verificar se o arquivo existe ainda não mostra quem o abre.

E Jeremy Howard, como autor, tem interesse em que a proposta dê certo. Na página de [mudanças](https://llmstxt.org/changes.html), ele escreve que milhares de sites publicam o arquivo e que agentes de código o usam de forma confiável. A medição independente do HTTP Archive mostra que, em 2025, era uma fatia pequena da web.

## O que ajuda os dois leitores

Para mim, a parte mais útil da proposta são as orientações de escrita. O site recomenda linguagem concisa e clara, descrições informativas nos links e nada de jargão sem explicação. E sugere um teste: pedir a um agente que responda perguntas sobre o conteúdo partindo só do llms.txt.

Nada disso serve só para máquina. Quem abre a documentação também agradece um resumo claro e links que dizem para onde levam. Na prática, escrever bem para o agente melhora o texto para a pessoa.

Se você mantém um site, uma documentação ou um blog, isto ajuda os dois leitores:

- **Um resumo que diz o que o site é.** Duas ou três frases diretas antes dos links.
- **Links com descrição.** Uma nota curta dizendo o que cada página resolve.
- **Versões em Markdown das páginas principais.** O agente lê o texto sem limpar o HTML.
- **O mesmo conteúdo nas duas versões.** Se elas divergem, alguém sai com a informação errada.
- **O teste com um agente.** Perguntas reais sobre o seu conteúdo, para ver se ele chega às respostas certas.

Eu incentivo experimentar. É um arquivo de texto, custa pouco e o teste mostra rápido se ajuda. Só não vale tratá-lo como atalho para a busca. O ganho possível é ajudar quem chega ao seu conteúdo por meio de um agente a encontrar a informação certa.

## A página continua sendo para pessoas

Volto ao agente que foi atrás da documentação. Ele trouxe uma resposta, e a pessoa abriu a página para conferir. Se as duas leituras contam a mesma história, o trabalho de escrever valeu para os dois.

O llms.txt ainda é uma proposta, com adoção pequena em 2025 e ignorado pela Busca do Google. Mesmo assim, ele deixa uma pergunta boa para quem publica na web: se um agente vai ler isto por alguém, o texto ajuda a encontrar o que importa? Para mim, a resposta começa pelo cuidado de sempre, escrever com clareza para quem vai ler.
