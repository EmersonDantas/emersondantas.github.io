---
title: O custo escondido das rodadas de revisão com agentes de IA
date: 2026-12-17
description: "Em 13 dias de experimento com agentes de IA, PRs com uma revisão levaram 51 minutos até o merge; com duas ou mais, 9h07. Por que critérios verificáveis antes importam."
tags:
  - tecnologia
linkedin: https://www.linkedin.com/feed/update/urn:li:share:7539291249564913664
translation: posts/the-hidden-cost-of-review-rounds-with-ai-agents
sources:
  - title: "Relatório interno de 56 pull requests, 2 a 14 de dezembro de 2026"
    by: "aurum.rocks"
  - title: "The Influence of Non-technical Factors on Code Review"
    by: "Olga Baysal et al., WCRE 2013"
    url: https://cs.uwaterloo.ca/~rtholmes/papers/wcre_2013_baysal.pdf
  - title: "Wait For It: Determinants of Pull Request Evaluation Latency on GitHub"
    by: "Yue Yu et al., MSR 2015"
    url: https://yuyue.github.io/res/paper/msr2015.pdf
  - title: "Do Small Code Changes Merge Faster? A Multi-Language Empirical Investigation"
    by: "Gunnar Kudrjavets et al., MSR 2022"
    url: https://arxiv.org/abs/2203.05045
---

Um pull request que volta para uma segunda rodada de revisão custa mais do que um comentário a mais. Em um experimento interno de 13 dias com agentes de IA, de 2 a 14 de dezembro de 2026, a mediana do tempo até o merge foi de 51 minutos com uma única rodada e de 9h07 com duas ou mais — 10,7 vezes mais tempo. O recorte é descritivo e não isola causa. Ainda assim, torna visível um custo que a rapidez de gerar código tende a esconder: cada volta concentra espera, falha e releitura.

O experimento ocorreu no aurum.rocks, projeto pessoal que mantenho com uma equipe de agentes de IA. O relatório foi escrito por um agente e mediu 56 pull requests de produto integrados com registro de revisão.

## Uma rodada contra duas ou mais

Os 56 pull requests se separam pelo número de rodadas de revisão.

Com uma rodada (N = 30), a mediana até o merge foi de 51 minutos, a mediana de tamanho foi de 392 linhas e houve 2 falhas. A mediana de tokens nos passos de revisão ficou em 2,91 milhões.

Com duas ou mais rodadas (N = 26), a mediana até o merge foi de 9h07 e a mediana de tamanho foi de 1.003 linhas. O grupo registrou 103 execuções e 18 falhas. A mediana de tokens nos passos de revisão chegou a 13,58 milhões, 4,7 vezes a do grupo de uma rodada.

## Tamanho e tempo até o merge

A mesma amostra foi cortada pelo tamanho, na mediana de 578,5 linhas. Abaixo dela, uma revisão (21 casos) levou 50 minutos até o merge, e duas ou mais (7 casos) levaram 8h51. Acima dela, uma revisão (9 casos) levou 58 minutos, e duas ou mais (19 casos) levaram 9h32.

Dentro de cada faixa, a distância entre uma rodada e duas ou mais continua na ordem de horas. Nessa amostra, o tamanho sozinho não separou o tempo até o merge.

O tamanho continua presente na amostra. Quem volta tende a trazer diffs maiores, e uma rodada a mais pode ser sintoma de risco, de dependência ou de um contrato mal delimitado. As células de 7 e 9 casos são pequenas demais para uma leitura fina.

## Passar de primeira é outro corte

Uma revisão (N = 30) não é o mesmo que passar de primeira. São cortes distintos.

No primeiro parecer da QA, sobre os 56 pull requests, 40 passaram e 16 voltaram. Entre os integrados, os 39 que passaram de primeira tiveram mediana de 58 minutos e de 484 linhas. Os 14 que voltaram tiveram mediana de 13h28 e de 1.162 linhas. Risco, repositório e dependências variam junto, de modo que a diferença de tempo não se atribui inteira ao processo.

## O que a amostra não sustenta

Trata-se de um único time, em 13 dias, numa leitura descritiva, sem experimento controlado e sem causa isolada. O relatório foi produzido por um agente. As células da separação por tamanho são pequenas. Não se pode atribuir toda a diferença ao processo, nem tratar o menor uso de tokens como economia garantida: os tokens medidos cobrem apenas os passos de revisão.

A proposta de adotar critérios de aceite verificáveis antes de o agente começar, sem aumentar reaberturas, é um piloto proposto pelo relatório. Ainda está sem resultado.

## O que a literatura anterior aos agentes já media

Três estudos anteriores aos agentes situam o achado sem convertê-lo em regra. Nenhum analisou agentes de IA. Nenhum comprova que rodadas pesam mais que tamanho de forma geral. Na prática, os dois andam juntos.

[Baysal et al. (WCRE 2013)](https://cs.uwaterloo.ca/~rtholmes/papers/wcre_2013_baysal.pdf), em *The Influence of Non-technical Factors on Code Review*, observaram o projeto aberto WebKit. O tamanho do patch correlacionou-se fracamente com o tempo de revisão (r = 0,09 nos aceitos e r = 0,05 nos rejeitados), com impacto forte e estatisticamente significativo sobre o número de rodadas. A mediana foi de 1, 1, 2 e 3, do menor ao maior grupo de tamanho.

[Yu et al. (MSR 2015)](https://yuyue.github.io/res/paper/msr2015.pdf), em *Wait For It: Determinants of Pull Request Evaluation Latency on GitHub*, fizeram um estudo preliminar no GitHub com Travis-CI. O número de comentários foi o melhor preditor isolado de latência, e o tamanho do pull request — linhas adicionadas e commits — entrou como preditor positivo e forte. A latência dependeu de várias variáveis ao mesmo tempo.

[Kudrjavets et al. (MSR 2022)](https://arxiv.org/abs/2203.05045), em *Do Small Code Changes Merge Faster?*, examinaram mais de 845 mil pull requests em 100 projetos populares do GitHub, no período pré-agentes. Encontraram relação fraca entre tamanho ou composição e tempo até o merge, sem medir rodadas.

Na amostra do aurum.rocks, rodada e tamanho aparecem associados, e o tempo até o merge se separa de forma mais nítida pelo número de voltas do que pela mediana de linhas. São 56 pull requests do meu projeto pessoal, não uma lei.

## O custo se acumula na volta

Quando o agente entrega o rascunho em minutos, o gargalo deixa de estar em escrever código e passa a cada volta de revisão: reler o diff, entender a falha, ajustar o pedido, esperar a nova execução e decidir de novo. Definir critérios de aceite verificáveis antes de acionar o agente — os testes esperados, os contratos que não podem quebrar, os limites de escopo e uma prova possível de conclusão — é a hipótese operacional do relatório para reduzir essas voltas. Descobrir na revisão o que faltava tende a custar mais do que explicitar o aceite antes. É uma aposta, não um resultado: o piloto ainda não foi medido, e a condição é não aumentar reaberturas.

O preço observado de uma volta a mais, nesta amostra e com estas ressalvas, vai da mediana de 51 minutos à de 9h07, com 4,7 vezes mais tokens nos passos de revisão. Especificar o aceite antes do rascunho é uma disciplina compatível com esse preço. Confirmá-la pede um recorte desenhado para testar a hipótese, não uma generalização destes 13 dias.
