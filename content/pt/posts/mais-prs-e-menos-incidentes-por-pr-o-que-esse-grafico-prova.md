---
title: O gráfico dos sonhos da engenharia tem um denominador
date: 2026-12-18
description: "Um ex-CTO da Shopify disse ter sonhado 35 anos com um gráfico de mais PRs e menos incidentes. O sonho pode ser real — ou efeito do denominador. Os estudos divergem."
tags:
  - tecnologia
---

Na noite de 15 de dezembro de 2026, no horário de Brasília — já 16 de dezembro em UTC —, Jean-Michel Lemieux (`@jmwind`), ex-CTO da Shopify que retornou à empresa em dezembro de 2026, publicou um [post no X](https://x.com/jmwind/status/2133007274528379291) com um gráfico da `@ShopifyEng`. O título é *"Bad + worst incidents per 10,000 merged PRs, 4-week rolling"*. O escopo é *"Shopify + shop orgs, GitHub/Gitstream/Delta; incidents by created week"*, de maio de 2025 a novembro de 2026.

Leio a figura como um dado parcial, divulgado por um executivo, sem dados brutos. Não há post oficial da Shopify Engineering explicando o gráfico. Lemieux escreveu que passou 35 anos em software sonhando com esse gráfico — o de mais PRs e menos incidentes graves. Na minha leitura, falta saber se a curva realiza o sonho ou se o denominador a produz.

## O que as curvas registram

A taxa de incidentes graves — "Bad + worst" — por 10 mil pull requests, em janela móvel de quatro semanas, começa perto de 2,1. Passa de 3,0 nos picos de agosto e de outubro–novembro de 2025, volta a subir perto de 1,4–1,5 em abril–maio de 2026 e cai, nos últimos cinco pontos rotulados, para **0,05, 0,05, 0,05, 0,08 e 0,08**.

No mesmo período, o volume semanal de PRs integrados sai da faixa de 10–20 mil em 2025, passa de 70 mil no pico de novembro de 2026 e termina perto de 60 mil.

Em uma [resposta na própria conversa](https://x.com/jmwind/status/2133013412556738569), Lemieux mencionou uma ferramenta interna de revisão de código, ainda em evolução, com uma primeira versão de avaliação de risco e complexidade treinada no último ano de incidentes. Nem o gráfico nem essa resposta atribuem a queda da taxa à inteligência artificial. A causa da curva não está demonstrada.

## O denominador faz parte do resultado

[José Valim (`@josevalim`)](https://x.com/josevalim/status/2133075314771218900) elogiou olhar incidentes em vez de pull requests revertidos, e apontou o problema do denominador. Se cada PR for dividido em dois, a taxa cai pela metade sem que a estabilidade mude em nada relevante. Ele pediu o número absoluto ao lado da taxa. Na minha leitura, sem o numerador a razão não fecha.

Terceiros no X tentaram estimar esse absoluto a partir das duas curvas. [@iamnafets](https://x.com/iamnafets/status/2133102014032990433) estimou 19 incidentes na janela de quatro semanas no pico de outubro de 2025, 15 em abril de 2026 e 2 em novembro de 2026. [@sxlijin](https://x.com/sxlijin/status/2133395585394737185) chegou a 2 incidentes na mesma janela, com 63 mil PRs por semana no fim da série. Se essas leituras estiverem próximas do real, o número absoluto também teria caído. Trato as duas como estimativas visuais arredondadas de terceiros, não como dados oficiais da Shopify.

Outras limitações concretas ficam de fora da figura:

- Não informa o tamanho médio dos PRs. Mudanças pequenas e mudanças grandes não pesam igual no denominador.
- Não define publicamente o que separa um incidente "Bad" de um "worst", e exclui os incidentes menores.
- Conta incidentes pela semana de criação, sem mostrar como cada um é ligado aos PRs do denominador.
- Agrega três sistemas — GitHub, Gitstream e Delta — sem abertura por origem.
- Não traz tempo de recuperação (MTTR) nem impacto ao cliente.

## Por que DORA, Faros e DX não contam a mesma história

O gráfico da Shopify não fala de inteligência artificial, e não o uso como evidência sobre IA. Os estudos externos também não convergem.

O [DORA 2025 — State of AI-assisted Software Development](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf) é uma pesquisa global com quase 5.000 profissionais e dados declarados. Concluiu que a adoção de IA passou a melhorar a vazão de entrega, mas continua aumentando a instabilidade, medida por taxa de falha de mudança e retrabalho. Observou ainda que boa capacidade de *rollback* amplifica o ganho no desempenho do time, mas não reduz a instabilidade de forma direta.

O [Faros AI — AI Engineering Report 2026 (*The Acceleration Whiplash*)](https://pages.faros.ai/hubfs/AI_Engineering_Report_2026_The_Acceleration_Whiplash_Faros.pdf) é um relatório observacional de fornecedor, com interesse comercial, baseado em telemetria de 22.000 desenvolvedores e mais de 4.000 times. Comparando os dois trimestres de maior adoção de IA com os dois de menor adoção por time, encontrou **+16,2%** na taxa de merge de PRs por desenvolvedor, **+242,7%** em incidentes por PR e **+57,9%** em incidentes mensais, além de revisões 5× mais longas. Os próprios autores recomendam acompanhar a taxa por PR junto de incidentes mensais normalizados por linhas alteradas.

O [DX — State of AI Impact in Engineering, Q3 2026](https://getdx.com/uploads/state-of-ai-impact-in-engineering-q3-report.pdf) também é um relatório observacional de fornecedor, com interesse comercial, sobre mais de 500 organizações. Registrou **+75,5%** em PRs semanais ponderados por complexidade (*TrueThroughput*, de 1,43 para 2,51 por desenvolvedor em quatro trimestres) e PRs 122% maiores em um ano. A taxa de falha de mudança ficou praticamente estável — variação trimestral mediana de 0% para cerca de +0,5% — e o tempo de recuperação permaneceu estável perto de **30 minutos**. Mesmo assim, taxa estável com volume 47% maior pode coexistir com mais incidentes em número absoluto.

Em [He et al. (CMU/Stanford, arXiv:2607.01904)](https://arxiv.org/abs/2607.01904), os PRs cresceram em tamanho (mediana de 35 para 61 linhas) enquanto a fração de reversões caiu um pouco. Os autores alertam que taxas por PR sofrem diluição conforme o volume cresce e não substituem a contagem de incidentes.

DORA, Faros e DX medem populações diferentes. Eu não escolho um desses recortes para explicar o gráfico da Shopify.

## O que a taxa mede e o que ela só sugere

Um gráfico de mais PRs e menos incidentes por PR é um ponto de partida interessante, nunca uma prova encerrada. A métrica mede uma razão: incidentes graves, numa definição que não foi publicada, divididos por PRs integrados, numa janela móvel, sobre três sistemas agregados. O que ela apenas sugere — processo mais seguro, lotes de outro tamanho, régua de severidade mais estreita — permanece hipótese.

Para avaliar se velocidade e estabilidade andam juntas no próprio time, eu acompanharia, ao lado da taxa por PR, o número absoluto de incidentes, a severidade bem definida, o tempo de recuperação (MTTR) e o tamanho e a composição das mudanças. A queda pode ser diluição, mudança de régua ou melhora real, e a figura não separa as três. Sem os dados brutos, o que isso prova sobre a estabilidade segue em aberto.
