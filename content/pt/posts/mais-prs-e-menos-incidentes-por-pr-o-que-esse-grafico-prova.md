---
title: O gráfico da Shopify e o que faz a IA funcionar de verdade
date: 2026-12-18
description: "Jean-Michel Lemieux publicou o gráfico com que sonhou por 35 anos: mais entregas e menos incidentes na Shopify. O contraste com estudos recentes mostra o que faz a IA funcionar de verdade no time."
tags:
  - tecnologia
---

Na noite de 15 de dezembro de 2026, no horário de Brasília — já 16 de dezembro em UTC —, Jean-Michel Lemieux (`@jmwind`) publicou um [post no X](https://x.com/jmwind/status/2133007274528379291) que é o tipo de figura que eu mostraria para um time. Ex-CTO da Shopify, ele voltou à empresa em dezembro de 2026 como engenheiro individual. O gráfico da `@ShopifyEng` se chama *"Bad + worst incidents per 10,000 merged PRs, 4-week rolling"*. O recorte é *"Shopify + shop orgs, GitHub/Gitstream/Delta; incidents by created week"*, de maio de 2025 a novembro de 2026. Ele escreveu que passou 35 anos em software sonhando com esse gráfico.

Eu entendo o sonho. Aposto no uso prático de IA, e a imagem que quero ajudar a construir é simples: o time entrega mais sem deixar o sistema mais frágil. Na figura, as duas coisas aparecem juntas. A taxa de incidentes graves ("Bad + worst") por 10 mil pull requests, em janela de quatro semanas, começa perto de 2,1, passa de 3,0 nos picos de agosto e de outubro–novembro de 2025, sobe de novo perto de 1,4–1,5 em abril–maio de 2026 e cai, nos últimos cinco pontos, para **0,05, 0,05, 0,05, 0,08 e 0,08**. O volume semanal de PRs sai de 10–20 mil em 2025, passa de 70 mil no pico de novembro de 2026 e termina perto de 60 mil. Não há post oficial da Shopify Engineering nem dados brutos. A figura é parcial, e mesmo assim me anima: mais velocidade com menos incidentes graves por PR, numa curva de verdade.

## A taxa melhora. O quadro inteiro também importa

[José Valim (`@josevalim`)](https://x.com/josevalim/status/2133075314771218900) gostou de olhar incidentes, em vez de PRs revertidos, e fez a pergunta útil. Se cada PR for partido em dois, a taxa cai pela metade sem o sistema ficar mais estável. Mudanças menores e mais frequentes aumentam o denominador sozinhas. A conta melhora mesmo com o mesmo número de incidentes.

Isso não desmonta o gráfico. Lembra de olhar o total, a gravidade e a velocidade de recuperação. O próprio Lemieux não disse que o ganho veio só da IA. Numa [resposta na conversa](https://x.com/jmwind/status/2133013412556738569), ele contou uma ferramenta interna de revisão, ainda em evolução, com uma primeira versão de risco e complexidade treinada no último ano de incidentes. Nem o gráfico nem essa resposta atribuem a queda à inteligência artificial.

No X, [@iamnafets](https://x.com/iamnafets/status/2133102014032990433) estimou 19 incidentes na janela de quatro semanas no pico de outubro de 2025, 15 em abril de 2026 e 2 em novembro de 2026. [@sxlijin](https://x.com/sxlijin/status/2133395585394737185) chegou a 2 no fim, com 63 mil PRs por semana. Se a leitura visual estiver perto do real, o total também caiu. São estimativas arredondadas, de olho na figura, não número oficial da Shopify.

## Uns times voam. Outros tropeçam no mesmo acelerador

O gráfico da Shopify não é um estudo de IA, e eu não vou fingir que é. A IA amplia o sistema de engenharia em volta dela. Com revisão, teste e mudança no tamanho certo, a velocidade ajuda.

O [DORA 2025 (*State of AI-assisted Software Development*)](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf) ouviu quase 5.000 profissionais. A adoção de IA passou a melhorar a vazão e segue aumentando a instabilidade, em falha de mudança e retrabalho. *Rollback* bom amplifica o ganho do time, mas não reduz a instabilidade sozinho.

O [Faros AI — AI Engineering Report 2026 (*The Acceleration Whiplash*)](https://pages.faros.ai/hubfs/AI_Engineering_Report_2026_The_Acceleration_Whiplash_Faros.pdf) comparou, em cada time, os dois trimestres de maior uso de IA com os dois de menor uso, na telemetria de 22.000 desenvolvedores e mais de 4.000 times. Merge de PRs por pessoa: **+16,2%**. Incidentes por PR: **+242,7%**. Incidentes no mês: **+57,9%**. Revisão 5× mais longa. Mais código, revisão engasgada, bug indo junto. Os autores pedem a taxa por PR ao lado dos incidentes do mês, normalizados por linhas alteradas.

O [DX — State of AI Impact in Engineering, Q3 2026](https://getdx.com/uploads/state-of-ai-impact-in-engineering-q3-report.pdf), com mais de 500 organizações, chega mais perto da imagem que me anima. PRs semanais ponderados por complexidade (*TrueThroughput*) sobem **+75,5%**, de 1,43 para 2,51 por pessoa em quatro trimestres, e os PRs ficam 122% maiores em um ano. A taxa de falha quase não se mexe — variação trimestral mediana de 0% para cerca de +0,5% — e a recuperação fica perto de **30 minutos**. Taxa estável com volume 47% maior ainda pode conviver com mais incidentes no total. Dá para crescer a entrega sem a taxa de falha disparar, se a recuperação acompanha.

Em [He et al. (CMU/Stanford, arXiv:2607.01904)](https://arxiv.org/abs/2607.01904), a mediana dos PRs foi de 35 para 61 linhas, e a fração de reversões caiu um pouco. A taxa por PR se dilui quando o volume sobe e não substitui a contagem de incidentes.

Nenhum desses recortes explica a Shopify. Eles mostram a diferença entre ampliar o sistema e só aumentar o volume.

## O que eu faria para a IA funcionar de verdade

A IA funciona quando o resto do ofício cresce com ela.

Eu começaria por entregas menores, fáceis de revisar. Se a ferramenta escreve rápido, o ganho se segura fatiando o que entra na branch principal, não num diff que ninguém lê numa sentada. Revisão e teste precisam acompanhar a geração de código. A ferramenta que Lemieux descreveu, ainda incompleta, aponta para isso: risco e complexidade visíveis antes do merge, calibrados no que já doeu em produção.

Contexto claro pesa tanto quanto o modelo. Quem abre o PR, pessoa ou agente, precisa saber o que não pode quebrar, qual teste prova a mudança e onde ela para. Sem esse contorno, a pressa vira o retrabalho que o DORA continua vendo.

As métricas andam melhor juntas: taxa por PR, total de incidentes, gravidade e tempo de recuperação. Uma curva bonita, sozinha, não diz se a aposta deu certo.

Eu sigo incentivando o uso prático de IA. O sonho dos 35 anos vale perseguir, e a Shopify mostrou que a imagem existe. No time, ela depende de PRs menores, revisão que acompanha, teste que segura e um olhar honesto depois do merge.
