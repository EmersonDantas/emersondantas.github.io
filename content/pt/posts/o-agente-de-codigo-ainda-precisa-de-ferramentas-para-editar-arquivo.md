---
title: O agente de código ainda precisa de ferramentas para editar arquivo?
date: 2026-12-26
description: Um teste com 240 execuções mostrou agentes acertando igual e gastando menos tokens só com o terminal. O que isso ensina sobre enxugar ferramentas.
tags:
  - tecnologia
---

Quase todo agente de código hoje vem montado do mesmo jeito. Ele recebe quatro ferramentas para mexer nos arquivos do projeto: uma para ler, uma para criar, uma para editar e o terminal. Parece o básico bem feito.

Em 25 de dezembro, o autor do [ytimesy](https://ytimesy.com/blog/bash-only) publicou um teste que questiona esse básico. A pergunta dele era direta: os modelos atuais ainda precisam das ferramentas separadas de ler, criar e editar arquivo, ou só o `bash` já dá conta?

![Gráfico comparando o uso de bash versus ferramentas de edição em quatro modelos, mostrando redução de 20% a 38% nos tokens de entrada quando só o bash está disponível](./images/agente-so-bash-banner.jpg)

*Gráfico publicado por [ytimesy](https://ytimesy.com/blog/bash-only) em 25/12/2026: com todas as ferramentas disponíveis, os modelos preferiram o bash; só com bash, passaram em todas as 240 execuções gastando menos tokens de entrada.*

Antes dos números, vale lembrar por que essas três ferramentas entraram nos agentes. Os modelos mais antigos se enrolavam no terminal. Erravam aspas, quebravam comandos de substituição e, para mudar uma linha, reescreviam o arquivo inteiro. As ferramentas dedicadas de leitura e edição resolviam esses tropeços.

Só que os modelos mudaram rápido. E quase ninguém volta para conferir se aquela solução ainda faz falta.

## O que o teste mostrou

O autor montou dez tarefas pequenas, mirando justamente onde o terminal costumava falhar: aspas aninhadas, crases em documentação, tabulação em `Makefile`, fim de linha do Windows e a edição de dois blocos no meio de quarenta blocos quase iguais. Cada tarefa tinha uma checagem escondida, que rodava o código e reprovava a execução se qualquer outro arquivo fosse alterado.

Quatro modelos fizeram as dez tarefas três vezes com as quatro ferramentas e três vezes só com o `bash`: GPT-6 Astra, GPT-6.3 Astra, Opus 5.5 e Opus 5.6. Foram 240 execuções no total.

Todas passaram, nos dois modos. Tirar as ferramentas de arquivo não causou nenhuma falha a mais. O agente, os prompts e a máquina eram os mesmos nas duas rodadas. Mudava só a lista de ferramentas e a linha que explicava o que cada uma fazia.

A diferença apareceu nos tokens de entrada. Na prática, token de entrada é tudo o que o modelo relê antes de cada passo: as instruções, a descrição de cada ferramenta disponível e o histórico do que já foi feito. Só com o `bash`, esse volume caiu entre 20% e 38%, dependendo do modelo. Foram 38% a menos no GPT-6 Astra, 33% no GPT-6.3 Astra, 21% no Opus 5.5 e 20% no Opus 5.6. E a queda apareceu em todas as dez tarefas.

Outro dado ajuda a entender o resultado. Nas 120 execuções em que a ferramenta `read` estava disponível, nenhum modelo usou ela. Todos leram os arquivos pelo terminal.

O autor também repetiu o teste dentro da configuração real do agente dele, que tem modo de código e ferramenta de planejamento. Com o GPT-6.3 Astra, a diferença aumentou: as dez tarefas passaram dos dois jeitos, mas só com `bash` o agente gastou 59% menos tokens de entrada, deu quase metade dos passos e saiu 46% mais barato. Três modelos menores da família GPT também foram testados. Juntos, acertaram 26 de 30 com as ferramentas e 26 de 30 só com `bash`, economizando em torno de 30% dos tokens.

## E no trabalho de verdade?

Teste montado pelo próprio autor sempre deixa a dúvida sobre o que acontece num projeto real.

Para responder isso, ele olhou oito semanas do próprio histórico no Claude Code, de 2 de novembro a 24 de dezembro de 2026, com funcionalidades e bugs reais. Ali os modelos tinham todas as ferramentas e escolhiam livremente qual usar.

No caso do Opus 5.6, só 0,3% das alterações de arquivo passaram pela ferramenta `edit`. Foram cinco chamadas, todas em notas de memória do próprio Claude Code. Em código, nenhuma. No mesmo período, o modelo fez 1.540 edições pelo `bash`. Com isso, o autor tirou `read`, `write` e `edit` do agente dele.

## Antes de apagar tudo

Esse é um experimento pessoal e pequeno, de um autor só, com tarefas escolhidas por ele e sem revisão independente. Não dá para transformar 240 execuções em regra para todo agente de código.

E existem bons motivos para manter ferramentas dedicadas em alguns casos. Se você quer que o agente leia arquivos sem liberar comandos livres no terminal, uma ferramenta de leitura separada facilita o controle de permissões. Para quem revisa o trabalho do agente numa interface visual, uma edição estruturada costuma gerar um diff mais limpo do que um comando de shell solto.

Mesmo assim, o teste aponta um cuidado prático. A gente vai juntando ferramentas, instruções e camadas de proteção para contornar limites de modelos de alguns meses atrás. O modelo melhora, passa a resolver sozinho, e aquela pilha continua no prompt, ocupando espaço e cobrando tokens a cada passo.

## Revisar a caixa de ferramentas

Eu incentivo usar agentes no dia a dia justamente porque eles tiram trabalho repetitivo da frente. E, para esse ganho render, ajuda saber onde a configuração ajuda e onde só pesa na conta.

Se você mantém um agente ou um fluxo com IA, dá para fazer uma versão pequena desse teste. Olhe os registros da última semana. Quais ferramentas o modelo realmente chama? Quais ficam paradas, só ocupando espaço no prompt? E se você tirar uma delas numa tarefa controlada, o resultado piora?

Às vezes, deixar o agente mais rápido e mais barato não exige trocar de modelo. Exige só tirar da caixa de ferramentas o que ele já não usa.
