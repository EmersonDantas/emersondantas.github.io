---
title: Quando o agente faz o primeiro rascunho, o valor sai do digitar
date: 2026-12-10
description: Com mais de 40% dos PRs no GitHub começando por agentes, segundo o Octoverse 2026, o centro do trabalho de engenharia migra para especificar antes e validar depois.
tags:
  - tecnologia
linkedin: https://www.linkedin.com/feed/update/urn:li:share:7536814893124063234
translation: posts/when-the-agent-writes-the-first-draft
sources:
  - title: "Octoverse: Commits, pushes, reach new highs in 2026 as developers build with agents"
    by: "GitHub Blog, 2026"
    url: https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/
---

Segundo o relatório [Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/), publicado pelo GitHub em outubro de 2026, mais de 40% dos pull requests na plataforma já começavam com um primeiro rascunho feito por agente em setembro — frente a 17% em março. Em volume absoluto, foram 110 milhões de pull requests iniciados por agentes apenas naquele mês, cerca de seis vezes o patamar de seis meses antes.

O dado chama atenção menos pela velocidade de adoção da ferramenta e mais pelo que revela sobre a rotina de desenvolvimento: produzir a primeira versão funcional de uma mudança deixou de ser a etapa que concentra o esforço de engenharia.

Quando o primeiro rascunho deixa de ser escasso, o trabalho não desaparece. Ele se desloca para as duas pontas do processo: o antes e o depois.

## O antes: especificar com limites e critérios

Durante décadas, grande parte da especificação acontecia enquanto o desenvolvedor digitava. A pessoa abria o editor com uma ideia razoável do objetivo, descobria casos de borda no caminho, ajustava nomes, decidia onde cortar escopo e ia refinando o desenho na própria escrita do código.

Com um agente assumindo o primeiro rascunho, essa ambiguidade cobra preço imediato. Um pedido vago não produz uma pausa para reflexão; produz dezenas ou centenas de linhas de código plausível que podem resolver o problema errado, contornar regras de negócio ou mexer em partes do repositório que não deveriam ser tocadas.

O trabalho do antes passa a ser definir com precisão o que precisa acontecer — e, igualmente importante, o que não deve acontecer. Isso significa explicitar contexto, restrições de interface, contratos existentes, comportamento esperado em casos de erro e critérios objetivos de aceite. Quanto mais clara a fronteira do problema, menos retrabalho surge na volta.

Nesse cenário, especificar bem deixa de ser burocracia de documentação ou tarefa reservada a papéis distantes do código. Escrever uma especificação curta, verificável e sem ambiguidade passa a ser parte direta do ato de programar.

## O depois: ler, testar e decidir

A segunda metade do deslocamento acontece quando o pull request retorna pronto para avaliação.

O próprio Octoverse 2026 traz dois sinais que ajudam a dimensionar essa etapa: cerca de 87% dos pull requests iniciados por agentes alteram múltiplos arquivos (contra 79% nos pull requests sem envolvimento detectado de agentes), e 90% dos pull requests com participação de agentes foram mergeados em até duas semanas em setembro, acima dos cerca de 86% do grupo de comparação.

Olhar esses dois números juntos exige cautela. Velocidade de merge indica fluxo alto, não qualidade garantida. Mudanças distribuídas por vários arquivos aumentam o peso da revisão justamente porque o código gerado por um agente costuma parecer limpo, bem formatado e convincente à primeira vista — mesmo quando carrega uma suposição incorreta, um tratamento de erro frouxo ou um teste que apenas espelha a implementação em vez de validar o comportamento esperado.

No depois, o papel central do engenheiro é exercer julgamento: ler o diff com olhar crítico, verificar se os testes cobrem de fato os cenários relevantes, checar efeitos colaterais fora do caminho feliz e decidir, com responsabilidade, se a mudança está pronta para produção. O agente pode produzir o rascunho e até executar verificações iniciais, mas a decisão de colocar algo no ar continua sendo humana.

## Onde o processo falha quando o hábito não acompanha

Essa transição costuma dar errado quando a equipe tenta encaixar agentes dentro dos mesmos hábitos da época em que digitar era o gargalo.

Se o pedido inicial sai genérico demais e a revisão final vira uma aprovação rápida porque os testes ficaram verdes, o fluxo ganha aparência de velocidade enquanto perde rigor. O código entra mais depressa no repositório, mas com menos clareza sobre os limites da solução e os motivos de cada escolha ali dentro. Em vez de reduzir esforço, o processo apenas adia o custo para o momento em que o sistema precisa mudar ou falha em produção.

Também convém evitar a ideia de que toda tarefa deve passar por um agente. Em investigações exploratórias, cenários de alta incerteza ou ajustes cirúrgicos em trechos sensíveis, escrever o código diretamente ainda pode ser mais rápido, mais preciso e mais econômico do que redigir uma especificação detalhada para depois revisar uma saída extensa. Saber quando delegar e quando escrever faz parte do mesmo critério técnico.

## Digitar continua útil, mas o valor mudou de lugar

Dizer que o valor saiu do digitar não significa que escrever código à mão virou uma habilidade secundária. Conhecer bem a linguagem, ler código com fluência e saber implementar diretamente continua sendo a base que permite especificar sem ingenuidade e revisar sem depender de confiança cega. Quem não sabe construir dificilmente consegue avaliar com rigor o que um agente devolveu.

O que muda é onde está a principal alavanca do trabalho diário. Quando gerar a primeira versão de um pull request leva minutos, o diferencial de um profissional não está mais na rapidez com que preenche um arquivo em branco. Está na clareza com que enquadra um problema antes da execução, nos limites que estabelece para evitar mudanças indesejadas e na disciplina com que testa e decide depois que o código volta.

Os números do GitHub mostram que delegar o primeiro rascunho já deixou de ser exceção e entrou na rotina padrão de desenvolvimento. A partir desse ponto, a diferença prática está na forma de trabalhar: o que hoje já é tratado com o rigor de especificar e revisar, e o que ainda continua sendo tratado apenas como tarefa de digitar.
