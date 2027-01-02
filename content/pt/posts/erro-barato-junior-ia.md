---
title: O júnior nunca foi contratado para escrever código rápido
date: 2026-12-10
description: O papel formativo do erro barato na engenharia de software não desapareceu com a IA, mas mudou de lugar — e isso altera onde se aprende e como se demonstra valor.
tags:
  - tecnologia
linkedin: https://pt.linkedin.com/posts/dantasemerson_o-j%C3%BAnior-nunca-foi-contratado-pra-escrever-activity-7536754178409517056-WhpI
translation: posts/juniors-were-never-hired-to-write-code-fast
sources: []
---

O desenvolvedor júnior nunca foi contratado para escrever código rápido. A afirmação soa estranha num mercado acostumado a medir entregas em tarefas fechadas e pull requests, mas descreve com precisão o contrato implícito da engenharia de software nas últimas décadas.

Quem está começando custa tempo de revisão, faz perguntas básicas, introduz defeitos previsíveis e demora mais do que alguém experiente para resolver problemas simples. Se o único critério fosse velocidade imediata de implementação, contratar juniores raramente fecharia a conta no curto prazo. O júnior era contratado para outra coisa: errar barato, perto de alguém que já errou muito.

O erro barato — contido em tarefas de baixo risco, revisado em blocos pequenos e corrigido antes de chegar à produção — sempre foi o principal mecanismo pelo qual um iniciante deixa de escrever código que apenas compila e passa a construir julgamento técnico. Com a adoção cotidiana de ferramentas de inteligência artificial, esse mecanismo não desapareceu, mas mudou de lugar. E essa mudança altera tanto a forma de aprender quanto a maneira de demonstrar valor.

## A função formativa do erro barato

Em engenharia de software, aprender a sintaxe de uma linguagem ou o uso básico de um framework é a parte mais fácil de ensinar. O que leva tempo para formar é modelo mental: antecipar efeitos colaterais, perceber quando uma abstração vai dificultar mudanças futuras, desconfiar de uma consulta lenta antes que o banco sature, reconhecer que um teste passou sem proteger o comportamento crítico do sistema.

Esse tipo de critério raramente nasce da leitura passiva de documentação ou de cursos fechados. Ele se constrói no atrito controlado. O iniciante escreve uma solução imperfeita, esbarra numa exceção inesperada ou num comportamento sutil, formula uma hipótese, depura e submete o código para revisão. No code review, alguém mais experiente não aponta apenas o que corrigir, mas explica por que aquela escolha quebra em certas condições de carga, concorrência ou manutenção.

O valor pedagógico desse ciclo estava no equilíbrio entre custo e retenção. O dano era pequeno e reversível; a lição ficava porque exigia esforço real de diagnóstico. A proximidade com engenheiros mais experientes funcionava ao mesmo tempo como rede de segurança e como tradutor de contexto, transformando um tropeço isolado num princípio aplicável a problemas futuros.

## Quando o erro migra para a conversa com a IA

Hoje, boa parte desse ciclo de tentativa e erro não espera mais a revisão de um colega nem consome uma tarde inteira de investigação. Ela acontece numa conversa com a IA.

A ferramenta sugere uma implementação, interpreta um stack trace, escreve testes unitários, corrige erros de tipagem e propõe refatorações em segundos. O ciclo que antes levava horas agora leva minutos. Tratar isso como desvio ou tentar barrar essas ferramentas ignora a realidade prática do trabalho: esse já é o modo contemporâneo de desenvolver software em grande parte das equipes.

O ponto relevante não é se a IA acelera a produção de código — ela acelera. O ponto é que, quando o atrito mecânico diminui drasticamente, o aprendizado que antes pegava carona nesse atrito deixa de ser automático. Fazer um erro desaparecer rápido não equivale a entender por que ele ocorreu.

## Copiar a resposta ou investigar a causa

Diante da mesma ferramenta, duas posturas produzem trajetórias opostas.

Na primeira, a IA serve para apagar o sintoma. Surge uma falha, copia-se a mensagem de erro para o chat, aplica-se o patch sugerido, observa-se o teste ficar verde e segue-se para a próxima tarefa. O código funciona, a entrega entra no repositório, mas o erro passou pela tela sem deixar rastro no modelo mental de quem o gerou. O custo dessa omissão não aparece no dia da entrega; aparece depois, quando o problema envolve múltiplos serviços, estado inconsistente ou requisitos ambíguos — cenários em que aceitar correções isoladas não resolve a causa raiz.

Na segunda postura, o tempo economizado na parte mecânica é investido na investigação. Em vez de encerrar a conversa assim que o código compila, o desenvolvedor pergunta por que a primeira abordagem falhou, pede contraexemplos, compara alternativas com trade-offs distintos e confere a documentação oficial para confirmar se a explicação se sustenta. Nesse uso, a IA deixa de ser um atalho para pular o erro e atua como um interlocutor técnico disponível o tempo todo, capaz de responder perguntas básicas sem o custo de interromper o time.

No diff de uma tarefa simples, os dois caminhos podem parecer idênticos. A diferença aparece fora do editor: na capacidade de defender uma decisão técnica numa revisão, explicar os limites da própria implementação ou diagnosticar um incidente sem depender de tentativa aleatória.

## O que a ferramenta não substitui

Convém evitar tanto o entusiasmo acrítico quanto o pessimismo absoluto. Mesmo bem utilizada como ferramenta de estudo, a conversa com um modelo de linguagem não substitui integralmente o que a convivência com engenheiros experientes oferecia.

Um modelo não carrega o histórico informal das decisões de arquitetura de uma organização, não conhece os acordos implícitos entre áreas, nem mede o custo operacional de manter uma solução complexa demais para a maturidade do time. Também não compartilha a responsabilidade concreta de sustentar um sistema em produção quando uma escolha técnica falha.

Há ainda um risco estrutural para as equipes. Se organizações reduzem o espaço de revisão formativa ou eliminam tarefas de entrada sob o argumento de que a IA já resolve o básico, a formação fica terceirizada quase por inteiro para a disciplina individual de quem começa. Alguns vão usar a ferramenta para acelerar o próprio amadurecimento técnico; outros podem acumular entregas funcionais sem construir base sólida para problemas mais complexos.

## Como muda a demonstração de valor

Quando produzir código funcional fica mais rápido, muda também o que evidencia evolução no início da carreira. O valor de um desenvolvedor júnior aparece menos no volume de linhas escritas e mais na qualidade do raciocínio em torno do que entrega.

Na prática, isso se traduz em sinais objetivos: clareza ao descrever o problema antes de propor código, capacidade de explicar o que foi testado e o que ainda traz incerteza, revisão crítica da saída gerada pela IA antes de pedir o tempo de um colega, e honestidade intelectual para admitir o que ainda não entendeu em vez de mascarar lacunas com código pronto.

O erro barato continua indispensável para formar bons engenheiros. O que mudou é que ele saiu da mesa ao lado e das tardes de depuração manual, e migrou para uma interface que responde em segundos. Se a IA absorve o erro barato, aprender a errar com método deixa de ser um subproduto inevitável da rotina e passa a exigir intenção deliberada — de quem está começando e dos times que precisam formar a próxima geração.
