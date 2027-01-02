---
title: Medir ganho com IA quando ninguém trabalha sem ela
date: 2026-12-14
description: "A METR precisou redesenhar seu estudo de produtividade com IA porque desenvolvedores não aceitavam trabalhar sem a ferramenta. Quando comparar com e sem sofre viés de seleção, é preciso outro tipo de evidência."
tags:
  - tecnologia
linkedin: https://www.linkedin.com/feed/update/urn:li:share:7538264581996105728
translation: posts/measuring-ai-gains-when-nobody-works-without-it
sources:
  - title: "We are Changing our Developer Productivity Experiment Design"
    by: "METR, 2026"
    url: https://metr.org/blog/2026-02-24-uplift-update
  - title: "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity"
    by: "METR, 2025"
    url: https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
---

Em fevereiro de 2026, a organização de pesquisa METR publicou uma nota explicando por que precisou redesenhar seu experimento de produtividade de desenvolvedores com inteligência artificial ([We are Changing our Developer Productivity Experiment Design](https://metr.org/blog/2026-02-24-uplift-update)). O motivo não foi falta de infraestrutura nem defeito na instrumentação: os desenvolvedores simplesmente não queriam mais trabalhar sem IA.

O episódio merece atenção porque vai além da curiosidade acadêmica. Ele expõe um problema metodológico concreto que também aparece dentro das empresas: quando uma ferramenta se torna parte padrão do fluxo de trabalho, o jeito tradicional de tentar medir seu efeito começa a falhar.

## Do resultado surpreendente de 2025 ao colapso da amostra

Para entender o redesenho, vale lembrar o ponto de partida. Em julho de 2025, a METR publicou o estudo [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), baseado em dados coletados entre fevereiro e junho daquele ano. Dezesseis desenvolvedores experientes, atuando em repositórios open source maduros que já conheciam há anos, submeteram 246 tarefas reais. Cada tarefa era sorteada para uma de duas condições: IA permitida ou IA proibida.

Naquela fotografia do início de 2025, o resultado contrariou tanto as previsões dos especialistas quanto a intuição dos próprios participantes: com IA permitida, as tarefas levaram 19% mais tempo para serem concluídas (com intervalo de confiança entre +2% e +39%).

Para acompanhar como esse efeito evoluía com ferramentas mais recentes, a METR iniciou uma nova rodada a partir de agosto de 2025, ampliando o grupo de participantes. Foi aí que o desenho experimental — o mesmo sorteio entre trabalhar com e sem IA — passou a quebrar por dentro.

## Viés de seleção em duas camadas

A atualização publicada pela METR descreve dois mecanismos que comprometeram a confiabilidade dos dados na nova rodada.

O primeiro apareceu no recrutamento e na retenção: aumentou a parcela de desenvolvedores que se recusaram a participar do estudo por não quererem fazer metade de suas tarefas sem IA, mesmo recebendo 50 dólares por hora para trabalhar em demandas escolhidas por eles mesmos. Em termos estatísticos, os profissionais mais convencidos do valor da ferramenta passaram a ficar de fora da amostra.

O segundo mecanismo aconteceu entre quem aceitou participar. Em pesquisa interna conduzida pela própria METR, entre 30% e 50% dos desenvolvedores afirmaram que deixavam de submeter certas tarefas ao experimento porque não queriam correr o risco de ter de executá-las sem IA. Ou seja, exatamente os problemas em que a ferramenta traz maior ganho tendiam a ser filtrados antes mesmo do sorteio.

Os números brutos da nova rodada até sugeriram alguma aceleração — redução estimada de 18% no tempo entre participantes que voltaram do estudo original e de 4% entre novos recrutados, ambos com intervalos de confiança amplos que cruzam o zero. Ainda assim, a própria METR foi direta ao concluir que os dados ficaram fracos demais para quantificar o tamanho real do ganho, mesmo avaliando que ele provavelmente é maior hoje do que o observado no início de 2025.

## Por que a percepção individual também não resolve

Quando um experimento controlado entre "com" e "sem" perde validade prática, a reação mais comum dentro das organizações é abrir mão da medição formal e se apoiar na percepção dos próprios times: perguntar se as pessoas sentem que estão mais produtivas.

O problema é que o primeiro estudo da METR já havia deixado claro o quanto esse autorrelato engana. Antes de iniciar as tarefas em 2025, os desenvolvedores previram que a IA reduziria seu tempo de execução em 24%. Depois de terminar o trabalho — quando o cronômetro mostrou que tinham sido 19% mais lentos —, eles ainda acreditavam que a IA os havia acelerado em 20%.

A sensação de fluidez é legítima: sair mais rápido da página em branco, digitar menos código repetitivo e receber sugestões imediatas reduz o atrito percebido durante a tarefa. Mas redução de atrito local não garante redução no tempo total até uma mudança correta chegar em produção.

## Que evidência exigir antes de prometer aceleração

Se comparar artificialmente um grupo "com IA" contra um grupo "sem IA" gera atrito e viés de seleção, e confiar apenas em questionários de percepção produz distorções óbvias, que evidência um time de engenharia deveria exigir antes de prometer ganho de produtividade?

O caminho mais sólido costuma sair do experimento isolado por tarefa e ir para a observação longitudinal do próprio fluxo de entrega — avaliando métricas em conjunto, nunca um número solto:

- **Tempo de ciclo de ponta a ponta:** medir o intervalo completo entre o início de uma demanda e a entrada em produção, incluindo revisão, testes e ajustes, em vez de olhar apenas para o tempo de escrita inicial ou o volume de linhas geradas.
- **Retrabalho e estabilidade após a entrega:** acompanhar se o ritmo maior de pull requests vem acompanhado de mais reversões, bugs reabertos ou incidentes em produção. Volume mais alto com mais retrabalho não representa ganho líquido.
- **Custo de revisão e filas internas:** observar se a aceleração na criação de código está apenas transferindo esforço para revisores mais experientes e aumentando o tempo de espera em pull requests abertos.
- **Manutenibilidade ao longo das semanas:** verificar se as alterações entregues continuam fáceis de estender e testar quando o time volta ao mesmo módulo meses depois.

O recuo metodológico da METR é um bom exemplo de honestidade científica: reconhecer que um instrumento de medição deixou de capturar bem o fenômeno em vez de defender um número frágil. Quando ninguém mais aceita trabalhar sem a ferramenta, comparar "com" e "sem" deixa de ser a pergunta útil. Antes de prometer uma aceleração ao time ou à empresa, o passo mais responsável é definir de antemão qual evidência operacional — medida no fluxo real de entrega e qualidade — será suficiente para sustentar essa promessa.
