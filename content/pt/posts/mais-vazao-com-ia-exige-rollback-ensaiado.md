---
title: Mais vazão com IA exige um rollback realmente ensaiado
date: 2026-12-15
description: "Quando a IA aumenta o volume de código e o tamanho dos lotes, reverter rápido deixa de ser detalhe. O que o DORA 2025 mostra sobre reversibilidade operacional e por que só funciona o rollback que o time já ensaiou."
tags:
  - tecnologia
linkedin: https://www.linkedin.com/feed/update/urn:li:share:7538626915088400384
translation: posts/more-ai-throughput-requires-a-rehearsed-rollback
sources:
  - title: "State of AI-assisted Software Development 2025"
    by: "DORA, 2025"
    url: https://dora.dev/dora-report-2025
  - title: "Capabilities: Version control"
    by: "DORA"
    url: https://dora.dev/capabilities/version-control/
  - title: "Moral letters to Lucilius, Letter 91"
    by: "Sêneca, Wikisource"
    url: https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_91
---

Mais vazão de código com inteligência artificial pede um botão de desfazer bem afiado. Quando o ritmo de geração sobe, a pergunta operacional mais relevante não é apenas o quanto o time consegue colocar em produção por semana, mas em quanto tempo — e com que segurança — consegue voltar atrás quando uma mudança se comporta mal.

O relatório [DORA 2025 (*State of AI-assisted Software Development*)](https://dora.dev/dora-report-2025) e o guia de capacidades do programa sobre [controle de versão](https://dora.dev/capabilities/version-control/) apontam um achado direto: em times que recorrem a *rollback* com frequência, o efeito positivo da IA sobre o desempenho da equipe é maior. A hipótese por trás desse resultado é prática. Como assistentes e agentes de código tendem a ampliar o volume de alterações e empurrar entregas para lotes maiores, o risco de instabilidade cresce junto — e a capacidade de reverter com rapidez deixa de ser um plano B eventual para virar rede de segurança do dia a dia.

## Por que lotes maiores tornam a reversibilidade mais cara

Ferramentas de IA reduzem o atrito para produzir código novo, mas raramente reduzem, sozinhas, a disciplina necessária para fatiar entregas. É por isso que o próprio modelo de capacidades do DORA combina duas práticas complementares: controle de versão rigoroso com proficiência em reversão e trabalho em lotes pequenos.

Quando um deploy carrega poucas linhas e escopo estreito, diagnosticar uma anomalia e decidir pela reversão costuma ser simples. Quando o mesmo deploy mistura dezenas de arquivos gerados ou refatorados em sequência, o custo de entender o que deu errado sobe — e a tentação de aplicar um *hotfix* apressado por cima de um estado já degradado também cresce.

Em produção, tentar consertar para frente sem ter certeza da causa raiz costuma empilhar mais incerteza sobre um incidente aberto. Um *rollback* confiável compra tempo: restaura o comportamento conhecido, estanca o impacto sobre usuários e permite investigar a falha com calma, fora da pressão do relógio.

## Onde o botão de rollback costuma falhar na prática

A maioria das equipes afirma que possui *rollback* porque a ferramenta de deploy oferece um botão para subir a imagem anterior ou reverter um commit na branch principal. O problema é que reverter o binário da aplicação raramente reverte o estado que a versão nova já alterou. Na hora do incidente, o botão trava em pontos previsíveis:

- **Migrações de banco destrutivas:** se o deploy removeu uma coluna, alterou um tipo de dado ou reescreveu registros de forma irreversível, voltar o código antigo apenas faz a versão anterior quebrar ao consultar o esquema novo.
- **Contratos incompatíveis entre serviços e clientes:** quando uma mudança altera o formato de uma API, de uma fila de mensagens ou de um payload em cache sem compatibilidade retroativa, o *rollback* de um único serviço deixa consumidores e produtores falando idiomas diferentes.
- **Efeitos colaterais externos e dados já gravados:** eventos publicados em filas, cobranças disparadas ou estados gravados no banco no formato novo continuam existindo depois que a versão antiga volta ao ar.
- **Segredos, variáveis de ambiente e infraestrutura fora do mesmo fluxo:** se o código volta para a revisão anterior, mas uma configuração ou permissão alterada manualmente permanece no ambiente, o sistema fica num estado híbrido que ninguém testou.

Reversibilidade operacional, portanto, não é um recurso do pipeline de CI/CD. É uma propriedade de desenho que precisa existir antes de a mudança ir para produção.

## Como projetar mudanças para serem reversíveis

Manter o *rollback* utilizável sob maior vazão exige hábitos concretos de entrega que funcionam independentemente da pilha tecnológica:

- **Migrações em etapas (*expand and contract*):** primeiro adicionar a nova coluna ou tabela mantendo compatibilidade com a versão atual em produção; só depois migrar leitura e escrita; e remover a estrutura antiga apenas em um ciclo posterior, quando não houver mais chance de precisar voltar para o código anterior.
- **Contratos retrocompatíveis por padrão:** tratar versões de APIs, schemas de eventos e formatos de cache assumindo que duas versões consecutivas da aplicação podem coexistir durante um deploy ou uma reversão.
- **Separação entre deploy e liberação com *feature flags*:** colocar o código em produção desligado e ativar o comportamento progressivamente permite desarmar uma mudança problemática em segundos, sem depender de rebuild ou redeploy completo — desde que o time mantenha higiene para remover *flags* antigas depois que o recurso estabiliza.
- **Commits e lotes realmente pequenos:** mesmo quando um agente produz uma solução extensa, quebrar a integração em etapas independentes e verificáveis garante que uma reversão atinja apenas o trecho problemático, sem desfazer trabalho saudável de outras frentes.

## Ter o botão não basta: o papel do ensaio real

Existe uma analogia útil na Carta 91 das [*Cartas a Lucílio*](https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_91), em que Sêneca comenta o choque causado pelo incêndio inesperado de Lyon. A sugestão dele não é pessimista, mas prática: imaginar de antemão "não o tamanho do mal que costuma acontecer, mas o maior que possa acontecer", justamente para que a surpresa não multiplique o dano quando o problema surgir.

Como analogia de engenharia — sem qualquer verniz de autoajuda —, é exatamente isso que um ensaio real de *rollback* faz. Ele força a equipe a descobrir antes da crise como o pior cenário se comporta: quanto tempo o pipeline leva de fato para restaurar a versão anterior, quem tem permissão para disparar o procedimento, se os alertas confirmam a recuperação e se os dados produzidos no intervalo sobrevivem à volta.

Um botão de *rollback* que só existe no diagrama de arquitetura ou numa página antiga da wiki é apenas uma hipótese. Em um ambiente acelerado por IA, a única reversão com a qual o time pode contar em produção é aquela que já foi executada de verdade em condições controladas. Antes de celebrar o próximo salto de velocidade nas entregas, vale uma pergunta direta para a equipe: quando foi a última vez que vocês ensaiaram um *rollback* de ponta a ponta?
