---
title: "A boca de jacaré da Shopify — e como IA, rules e guardrails ajudam a chegar lá"
date: 2026-12-18
description: "Um gráfico da Shopify no X mostra PRs disparando enquanto incidentes despencam. A cena anima quem trabalha com software — e aponta para como revisão de código por IA, rules e guardrails ajudam qualquer time a abrir essa curva."
tags:
  - tecnologia
translation: posts/shopifys-alligator-jaws-ai-rules-and-guardrails
sources:
  - title: "Gráfico de PRs e incidentes graves na Shopify"
    by: "Jean-Michel Lemieux, X"
    url: https://x.com/jmwind/status/2133007274528379291
  - title: "Resposta no mesmo post"
    by: "Jean-Michel Lemieux, X"
    url: https://x.com/jmwind/status/2133013412556738569
  - title: "State of AI-assisted Software Development 2025"
    by: "DORA, 2025"
    url: https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf
  - title: "AI Engineering Report 2026: The Acceleration Whiplash"
    by: "Faros AI, 2026"
    url: https://pages.faros.ai/hubfs/AI_Engineering_Report_2026_The_Acceleration_Whiplash_Faros.pdf
  - title: "State of AI Impact in Engineering: Q3 Report"
    by: "DX, 2026"
    url: https://getdx.com/uploads/state-of-ai-impact-in-engineering-q3-report.pdf
---

Encontrei no X um [gráfico da `@ShopifyEng`](https://x.com/jmwind/status/2133007274528379291) publicado por Jean-Michel Lemieux (`@jmwind`) e parei nele na hora. A curva é uma boca de jacaré bem grande, no sentido que a gente gosta de ver: o volume de pull requests dispara enquanto a taxa de incidentes graves despenca. Para quem trabalha com TI e com engenharia de software, ter um exemplo real assim é muito bom. Entregar mais rápido não precisa significar deixar o sistema mais frágil. As duas coisas podem andar juntas, e essa figura mostra a forma disso.

![Gráfico da Shopify mostrando o volume semanal de pull requests mesclados em alta (linha laranja pontilhada) enquanto a taxa de incidentes graves a cada 10 mil PRs despenca (linha azul), entre maio de 2025 e dezembro de 2026.](./images/shopify-boca-de-jacare-prs-incidentes.jpg)

*Gráfico publicado por Jean-Michel Lemieux (@jmwind) no [X](https://x.com/jmwind/status/2133007274528379291), comparando volume semanal de PRs mesclados (laranja) e incidentes graves a cada 10 mil PRs na Shopify (azul).*

Lemieux escreveu que passou 35 anos em software sonhando com esse gráfico. Eu entendo o sonho. É a imagem que eu quero num time: mais mudanças entrando, menos dor grave saindo do outro lado.

Nas [respostas do próprio post](https://x.com/jmwind/status/2133013412556738569), ele conta que a Shopify desenvolveu uma ferramenta interna de revisão de código, ainda em evolução. A primeira versão avalia risco e complexidade, treinada no histórico de incidentes, antes do merge. O gesto é o que me interessa. Antes de integrar, alguém olha o tamanho do risco com memória do que já quebrou. É por aí que a IA ajuda qualquer time, hoje, a caminhar para uma curva parecida.

## A IA também revisa

A conversa sobre IA em engenharia ainda começa, quase sempre, na geração de código. Escreve mais rápido, abre mais PR, enche a fila. Isso é real, e eu incentivo. O passo que falta, quando o ritmo sobe, é usar a mesma ajuda do outro lado do diff.

Uma primeira camada de revisão por IA lê o pull request antes do humano. Procura padrão de risco, regressão sutil, complexidade que passou do ponto e inconsistência com o resto do código. Não substitui quem entende o sistema. Libera essa pessoa para o que a máquina ainda faz mal: arquitetura, intenção, a pergunta "era isso mesmo que a gente queria mudar?". Quando o volume de PRs cresce, o revisor humano não dá conta de ser a primeira peneira de tudo. Com essa peneira, a segunda conversa fica melhor.

## Rules que sobrevivem ao ritmo

Velocidade sem critério espalha estilo. Cada PR chega com um jeito, um atalho, uma decisão de domínio que ninguém combinou. *Rules* são o combinado escrito no repositório: arquitetura, estilo, segurança, o que aquele produto não aceita. Não um documento esquecido numa pasta. Regras vivas, no lugar em que o código mora, lidas por gente e por agente.

Quando o agente abre um PR, ele encontra as mesmas regras que o time lê. Uma frase curta já orienta: não acesse o banco direto da borda, segredo não entra no código, esse módulo não fala com aquele. A convenção deixa de depender da memória de quem revisa tarde da noite. O código continua parecendo do mesmo sistema, mesmo com mais mãos e mais modelos escrevendo ao mesmo tempo. Sem isso, a boca de jacaré abre do lado errado: muito PR, e cada um puxando o projeto para um canto.

## Guardrails que lembram o incidente

*Guardrail* é o que segura produção quando alguém, ou algo, acelera demais. Teste automatizado. Validação no CI. Contrato claro entre serviços. Limite de escopo, para uma mudança não levar meio sistema junto. Barreira que recusa o merge quando a regra quebra.

O ponto que mais ligo à ferramenta que Lemieux descreveu é este: o incidente passado vira proteção permanente. O que doeu uma vez entra no fluxo. Um teste que reproduz a falha. Uma regra que barra o padrão. Um limite que não deixa o caminho se repetir. Na próxima vez, o CI pega antes da produção. A IA ajuda a propor o teste, a regra e o alerta a partir do que já aconteceu. O time decide o que fica de pé.

## As duas pontas

Os levantamentos recentes contam a mesma história, sem precisar de uma tabela. O [DORA 2025](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf) viu a IA melhorar a vazão de entrega e, ao mesmo tempo, a instabilidade ainda subir, em falha de mudança e em retrabalho. Saber voltar atrás amplifica o ganho do time. Não faz o papel do cuidado que evita a falha.

O [Faros AI, em 2026](https://pages.faros.ai/hubfs/AI_Engineering_Report_2026_The_Acceleration_Whiplash_Faros.pdf), comparou, no mesmo time, períodos de mais e de menos uso de IA. Saiu mais código. A revisão engasgou e os incidentes acompanharam. O [DX, no terceiro trimestre de 2026](https://getdx.com/uploads/state-of-ai-impact-in-engineering-q3-report.pdf), mostra o outro desenho: entrega maior, taxa de falha praticamente estável, recuperação rápida. Quando o time acelera só a geração, a estabilidade sente. Quando investe nas duas pontas, produzir e proteger, a curva abre no sentido certo. É a boca de jacaré que o gráfico da Shopify desenha.

## A curva do próprio time

Eu continuo do lado de quem usa IA no dia a dia e quer que ela preste. A Shopify deu um exemplo expressivo do que a gente persegue: mais PRs e menos incidentes graves. O caminho que eu indicaria para um time não começa pedindo o gráfico. Começa montando as três peças que deixam a curva possível.

IA na revisão, não só na escrita. *Rules* no repositório, claras o bastante para um agente seguir. *Guardrails* que transformam cada incidente em uma barreira que permanece no fluxo. Juntas, elas deixam o ritmo subir sem entregar a produção ao acaso.

A boca de jacaré positiva não é privilégio de quem já tem uma ferramenta interna madura. É o desenho de um time que gera mais e, ao mesmo tempo, revisa melhor, combina as regras e segura o que não pode quebrar. É isso que eu quero ajudar a construir.
