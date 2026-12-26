---
title: O agente de código ainda precisa de ferramentas para editar arquivo?
date: 2026-12-26
description: Um teste com 240 execuções mostrou agentes acertando igual e gastando menos tokens só com o terminal. O que isso ensina sobre enxugar ferramentas.
tags:
  - tecnologia
---

Imagina a cena. Você configura um agente de código e entrega na mão dele quatro ferramentas para mexer nos arquivos do projeto: uma para ler, uma para criar, uma para editar e o terminal. Parece o básico bem feito. Afinal, quase todo agente hoje vem montado assim.

Aí eu esbarrei num teste publicado em 25 de dezembro pelo pessoal do [ytimesy](https://ytimesy.com/blog/bash-only) e fiquei com uma pulga atrás da orelha. A pergunta do autor era direta: será que os modelos atuais ainda precisam dessas ferramentas separadas de ler, criar e editar arquivo, ou só o `bash` já dá conta?

![Gráfico comparando o uso de bash versus ferramentas de edição em quatro modelos, mostrando redução de 20% a 38% nos tokens de entrada quando só o bash está disponível](./images/agente-so-bash-banner.jpg)

*Gráfico publicado por [ytimesy](https://ytimesy.com/blog/bash-only) em 25/12/2026: com todas as ferramentas disponíveis, os modelos preferiram o bash; só com bash, passaram em todas as 240 execuções gastando menos tokens de entrada.*

Antes de olhar os números, vale lembrar por que aquelas três ferramentas entraram no jogo. Modelos mais antigos se enrolavam feio no terminal. Eles erravam aspas, quebravam comandos de substituição e, para mudar uma única linha, reescreviam o arquivo inteiro. Dar ferramentas dedicadas de leitura e edição foi uma muleta necessária para evitar esses tropeços.

O problema é que os modelos mudaram muito rápido, e a gente quase nunca volta atrás para ver se a muleta ainda precisa estar lá.

## O que o teste mostrou na prática

O autor montou dez tarefas pequenas mirando exatamente nos pontos em que o terminal costumava falhar: aspas aninhadas, crases em documentação, tabulação em `Makefile`, fim de linha do Windows e edição de dois blocos no meio de quarenta blocos quase iguais. Cada tarefa tinha um teste escondido que rodava o código e ainda falhava se qualquer outro arquivo fosse tocado.

Quatro modelos rodaram as dez tarefas três vezes com as quatro ferramentas e três vezes só com o `bash`: GPT-6 Astra, GPT-6.3 Astra, Opus 5.5 e Opus 5.6. Ao todo, foram 240 execuções.

O resultado chamou atenção. Todas as 240 execuções passaram, nos dois modos. Nenhuma falha a mais por tirar as ferramentas de arquivo.

Mais curioso ainda foi o custo em tokens de entrada. Para simplificar: token de entrada é tudo o que o modelo precisa reler antes de dar o próximo passo, incluindo as instruções, a descrição de cada ferramenta disponível e o histórico do que já foi feito. Quando o autor deixou só o `bash`, os tokens de entrada caíram entre 20% e 38%, dependendo do modelo: 38% menos no GPT-6 Astra, 33% menos no GPT-6.3 Astra, 21% menos no Opus 5.5 e 20% menos no Opus 5.6. E caiu em todas as dez tarefas, sem exceção.

Tem um detalhe que me fez rir de tão direto: nas 120 execuções em que a ferramenta `read` estava disponível, nenhum dos quatro modelos usou ela uma única vez. Zero. Todos preferiram ler pelo terminal.

Quando o autor repetiu o teste dentro da configuração real do agente dele, que também tem modo de código e ferramenta de planejamento, a diferença ficou ainda maior com o GPT-6.3 Astra. Passou nas dez tarefas dos dois jeitos, mas só com `bash` gastou 59% menos tokens de entrada, deu quase metade dos passos e saiu 46% mais barato. E ele testou também três modelos menores da família GPT: juntos, acertaram 26 de 30 com as ferramentas e 26 de 30 só com `bash`, economizando em torno de 30% de tokens.

## O histórico de trabalho real

Teste sintético sempre deixa aquela dúvida: e num repositório de verdade?

Para não ficar só nas dez tarefas, o autor abriu oito semanas do próprio histórico de uso no Claude Code, entre 2 de novembro e 24 de dezembro de 2026, com funcionalidades e bugs reais. Ali, os modelos tinham todas as ferramentas na mesa e escolhiam livremente.

No caso do Opus 5.6, apenas 0,3% das alterações de arquivo usaram a ferramenta `edit`. Foram cinco chamadas, e todas elas em notas de memória internas do próprio Claude Code. Em arquivo de código mesmo, nenhuma. No mesmo período, foram 1.540 edições feitas direto via `bash`. Diante disso, o autor simplesmente removeu `read`, `write` e `edit` do agente dele.

## Calma antes de apagar tudo

Agora, vamos olhar isso com os pés no chão. Esse é um experimento pessoal, pequeno, feito por um autor só, com dez tarefas escolhidas por ele e sem revisão independente. Não dá para pegar um teste de 240 execuções e transformar em regra universal para todo agente de código.

Na prática, existem bons motivos para manter ferramentas dedicadas em vários contextos. Se você quer dar permissão para um agente ler arquivos sem liberar execução livre de comandos no terminal, ter uma ferramenta de leitura separada facilita muito o controle de segurança. E, para quem revisa o trabalho do agente numa interface visual, chamadas de edição estruturadas costumam gerar diffs mais limpos e fáceis de aprovar do que um comando solto de shell.

Mesmo assim, o experimento acerta num ponto que eu vejo acontecer direto quando monto fluxos com IA. A gente vai empilhando ferramentas, instruções e camadas de proteção para contornar limitações dos modelos de seis meses atrás. O modelo evolui, passa a resolver sozinho, e a pilha velha continua ali no prompt, cobrando tokens a cada passo e atrapalhando o caminho mais curto.

## Menos peso no caminho do agente

Para mim, o ganho de ler um relato assim está bem longe de entrar na briga "bash versus edit". Eu incentivo usar agentes no dia a dia justamente porque eles tiram trabalho braçal da frente, e faz diferença saber onde a configuração ajuda e onde ela só engorda a conta.

Quando você estiver afinando um agente ou um fluxo de trabalho seu, vale fazer um teste parecido no pequeno. Olhe os logs da última semana. Quais ferramentas o modelo realmente chama? Quais ficam paradas só ocupando espaço na definição do prompt? Se você tirar uma delas numa tarefa controlada, o resultado piora ou melhora?

Às vezes, deixar o agente mais rápido e barato não exige trocar de modelo nem inventar uma arquitetura nova. Exige só abrir a caixa de ferramentas dele e tirar o que ele já nem pega mais na mão.
