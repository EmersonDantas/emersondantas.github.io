---
title: "Escrever para dois leitores: a pessoa que abre a página e o agente que ela mandou"
date: 2027-01-12
description: Sites já publicam um llms.txt pensado para agentes, mas a adoção medida em 2025 ainda era pequena. O que muda quando a mesma página passa a ter dois leitores.
tags:
  - tecnologia
---

Imagine que você pediu a um agente de código para usar uma biblioteca que ainda não conhece. Antes de escrever a primeira linha, ele vai atrás da documentação. Abre a página, encontra o menu lateral, o aviso de cookies, o seletor de versão, o rodapé com links para tudo. A informação que ele precisa está ali no meio, mas vem cercada de coisas feitas para quem olha a tela.

Agora pense em quem fez o pedido. Essa pessoa também pode abrir a mesma página depois, para conferir se a resposta do agente bate com o que a documentação diz. São dois leitores para o mesmo conteúdo: a pessoa e o agente que ela mandou.

Foi pensando no segundo leitor que Jeremy Howard, da Answer.AI, publicou em 3 de setembro de 2024 a proposta do [llms.txt](https://llmstxt.org/). A ideia me parece boa e prática. Mas publicar o arquivo não garante que alguém vá lê-lo, e os números ajudam a colocar isso no tamanho certo.

## Um índice em Markdown

O llms.txt é um arquivo de texto simples, escrito em Markdown, publicado em `/llms.txt` na raiz do site ou dentro de uma seção, como `/docs/llms.txt`. Ele começa com o nome do projeto, traz um resumo curto e depois lista links para as páginas mais úteis, cada um com uma nota opcional explicando o que tem ali.

A proposta também sugere oferecer uma versão em Markdown de cada página, no mesmo endereço com `.md` no fim. O agente lê o índice, escolhe o link que interessa e busca só aquela página, já limpa de menu e propaganda.

![Exemplo da estrutura de um arquivo llms.txt: título, descrição opcional, detalhes e seções com listas de links](./images/llmstxt-exemplo-do-formato.png)

*Exemplo da estrutura de um llms.txt, publicado em [llmstxt.org](https://llmstxt.org/).*

O formato é fácil de ler para uma pessoa e fácil de processar para um programa. E a proposta foi revista duas vezes em 2026, em agosto e em novembro, com ajustes pensados para o jeito como os agentes usam o arquivo. Na versão atual, o próprio site diz que o uso mais forte está na documentação de software, onde agentes de código seguem o llms.txt para achar referências de API e tutoriais.

## Publicar não garante leitura

Até aqui, tudo parece simples. Aí vem a pergunta que interessa: quantos sites fazem isso, e quem lê?

O [capítulo de SEO do Web Almanac 2025](https://almanac.httparchive.org/en/2025/seo), publicado pelo HTTP Archive em janeiro de 2026, mediu a presença de arquivos llms.txt válidos. Eles aparecem em 2,13% dos sites na versão desktop e em 2,10% na versão mobile. Entre os sites mobile analisados, foram 324.184 arquivos válidos. São dados de 2025, então a foto pode ter mudado desde então. Mesmo assim, naquele momento a adoção era pequena.

E tem um detalhe sobre como esses arquivos chegaram lá. O Almanac olhou os comentários que alguns plugins deixam, por padrão, nos arquivos que geram. Por esse critério, 39,6% dos arquivos llms.txt estavam ligados ao All in One SEO e 3,6% ao Yoast SEO, dois plugins de SEO para WordPress. Os próprios autores observam que, nesses casos, não dá para saber se o dono do site escolheu publicar o arquivo ou se ele apareceu sozinho, junto com o plugin.

Do outro lado, o Google diz na sua [documentação sobre os recursos de IA da Busca](https://developers.google.com/search/docs/appearance/ai-features) que a Busca não usa arquivos como o llms.txt. O texto afirma que manter esse tipo de arquivo "will neither harm nor help your site's visibility or rankings in Google Search, as Google Search ignores them". Ou seja, para a Busca do Google, o arquivo não ajuda nem atrapalha.

Isso não quer dizer que ninguém lê. O próprio Google diz, na mesma página, que tudo bem criar esses arquivos para outros serviços ou sistemas que os utilizem. E o [Lighthouse](https://developer.chrome.com/docs/lighthouse/agentic-browsing), a ferramenta de auditoria do Chrome, ganhou uma categoria experimental de navegação por agentes que verifica se existe um llms.txt na raiz do domínio. Só que verificar se o arquivo existe ainda não mostra quem o abre.

Também vale lembrar de onde vem a proposta. Jeremy Howard é o autor, e tem interesse em que ela dê certo. Na página de [mudanças](https://llmstxt.org/changes.html), ele escreve que milhares de sites publicam o arquivo e que agentes de código o usam de forma confiável. A medição do HTTP Archive, que é independente, mostra que em 2025 isso ainda era uma fatia pequena da web.

## O que ajuda os dois leitores

Para mim, a parte mais útil da proposta está nas orientações de escrita que ela mesma dá. O site recomenda usar linguagem concisa e clara, colocar descrições breves e informativas nos links e evitar termos ambíguos ou jargão sem explicação. E sugere um teste: pedir a um agente que responda perguntas sobre o conteúdo, dando a ele só o llms.txt como ponto de partida.

Repare que nada disso serve só para máquina. Uma pessoa que abre a documentação também agradece um resumo claro, links que dizem para onde levam e termos explicados. Na prática, escrever bem para o agente puxa a escrita para o lado de quem lê com atenção.

Se você mantém um site, uma documentação ou um blog, algumas coisas ajudam os dois leitores:

- **Um resumo que diz o que o site é.** Duas ou três frases diretas, com o que alguém precisa saber antes de seguir os links.
- **Links com descrição.** Em vez de só o nome da página, uma nota curta dizendo o que ela resolve.
- **Versões em Markdown das páginas principais.** Assim o agente encontra o texto sem precisar limpar o HTML.
- **O mesmo conteúdo nas duas versões.** Se a página para pessoas e a versão para agentes dizem coisas diferentes, alguém vai sair com a informação errada.
- **O teste com um agente.** Faça perguntas reais sobre o seu conteúdo e veja se ele chega às respostas certas partindo do arquivo.

Eu incentivo experimentar. É um arquivo de texto, custa pouco para montar e o teste mostra rápido se ele ajuda. Só não vale tratar o llms.txt como atalho para aparecer melhor na busca, porque o Google já disse que ignora o arquivo. O ganho possível está em outro lugar: ajudar quem chega ao seu conteúdo por meio de um agente a encontrar a informação certa.

## A página continua sendo para pessoas

Volto à cena do começo. O agente leu a documentação e trouxe uma resposta. A pessoa abre a página para conferir. Se as duas leituras contam a mesma história, com clareza, o trabalho de escrever valeu para os dois.

O llms.txt ainda é uma proposta, com adoção pequena em 2025 e sem uso pela Busca do Google. Mesmo assim, ele levanta uma pergunta boa para quem publica qualquer coisa na web: se um agente vai ler isto por alguém, o texto ajuda esse agente a encontrar e entender o que importa? Para mim, a resposta começa pelo mesmo cuidado de sempre, que é escrever com clareza para quem vai ler.
