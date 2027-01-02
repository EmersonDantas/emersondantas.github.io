---
title: Quem vai revisar o código dos agentes daqui a alguns anos?
date: 2026-12-16
description: "Com agentes no fluxo, entregar mais rápido virou rotina. O experimento da Anthropic mostra que a diferença na formação técnica não está na ferramenta, mas no hábito — e define quem saberá revisar código no futuro."
tags:
  - tecnologia
linkedin: https://www.linkedin.com/feed/update/urn:li:share:7538928830430949377
translation: posts/who-will-review-the-agents-code
sources:
  - title: "How AI assistance impacts the formation of coding skills"
    by: "Anthropic, 2026"
    url: https://www.anthropic.com/research/AI-assistance-coding-skills
  - title: "Moral letters to Lucilius, Letter 33"
    by: "Sêneca, Wikisource"
    url: https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_33
---

Com agentes de codificação no fluxo de trabalho, já é comum entregar em horas o que antes consumia dias inteiros. Esse ganho de velocidade é concreto e não tem volta. O problema não está em usar a ferramenta — está numa pergunta menos barulhenta, mas decisiva para qualquer equipe de engenharia: quem vai revisar o código dos agentes daqui a alguns anos?

A capacidade de revisar bem não nasce do nada. Ela exige repertório para enxergar o que um *diff* não deixa explícito: suposições ocultas, casos de borda que os testes ainda não cobrem, efeitos colaterais em outros módulos e decisões de desenho que cobram preço meses depois. Se o cotidiano de quem está em formação se resumir a pedir código pronto e aprovar o que compila, o time acelera no curto prazo enquanto esvazia a próxima geração de revisores.

## A mesma ferramenta, dois resultados opostos

Em janeiro de 2026, a Anthropic publicou um experimento controlado sobre [como a assistência de IA impacta a formação de habilidades de programação](https://www.anthropic.com/research/AI-assistance-coding-skills). Os pesquisadores recrutaram 52 engenheiros de software — em sua maioria juniores — que já programavam em Python semanalmente há mais de um ano, mas não conheciam a biblioteca *Trio*. Metade resolveu duas tarefas com um assistente de IA; a outra metade trabalhou à mão, consultando apenas documentação e busca comum.

Na média geral, o grupo com IA terminou cerca de dois minutos mais rápido — diferença pequena e sem significância estatística —, mas teve desempenho significativamente inferior no teste de compreensão aplicado logo depois: **50% de acerto contra 67%** do grupo que programou sem assistência, uma queda de 17 pontos percentuais.

O dado mais instrutivo do estudo, porém, não está na média geral, mas na análise qualitativa de *como* cada pessoa interagiu com o assistente:

- **Padrões de delegação pesada (abaixo de 40% no teste):** participantes que entregaram a escrita ou a depuração quase inteira à IA terminaram mais rápido e encontraram poucos erros durante a tarefa, mas retiveram muito pouco dos conceitos que acabaram de aplicar. No grupo de delegação total, a nota média ficou em torno de 39%, e o padrão que recorreu repetidamente à IA para corrigir falhas sem entender os erros foi ainda pior.
- **Padrões de uso inquisitivo (65% ou mais no teste):** participantes que usaram a mesma ferramenta para pedir explicações, fazer perguntas conceituais e verificar o próprio entendimento após gerar o código mantiveram alto nível de domínio na avaliação — aproximando-se ou superando o desempenho de quem codou à mão.

O experimento tem limites claros — mede compreensão imediata em uma biblioteca específica, não uma carreira inteira —, mas ilumina um mecanismo que aparece todos os dias nos repositórios: a ferramenta é a mesma; o que muda radicalmente o aprendizado é o hábito de interação.

## Por que delegação cega não forma revisores

Quando um profissional apenas delega a implementação e cola mensagens de erro no chat até os testes passarem, ele elimina justamente o atrito cognitivo que constrói modelos mentais sólidos. O código fica pronto, a tarefa fecha no quadro, e nada no fluxo avisa que o aprendizado não aconteceu.

Para tarefas triviais, esse atalho parece inofensivo. O custo aparece quando a mesma pessoa precisa assumir papel de revisora sobre o trabalho de um agente. Revisar não é conferir sintaxe nem checar se o linter aprovou. É julgar se a solução resolve o problema certo, se respeita contratos existentes, se trata falhas parciais e se o custo de manutenção faz sentido. Quem nunca passou pelo esforço de construir e desmontar hipóteses tende a confundir código plausível com código correto.

## Hábitos práticos para formar revisores no dia a dia

Times que querem aproveitar a velocidade dos agentes sem comprometer a formação técnica precisam transformar compreensão em parte explícita do processo, não em expectativa informal. Quatro hábitos simples costumam mudar o padrão rapidamente:

- **Explicar o *diff* antes do merge:** tratar a explicação como critério de entrega. Quem abre o pull request — tenha escrito o código à mão ou com apoio de um agente — precisa conseguir explicar com clareza por que a alteração funciona, quais alternativas foram descartadas e que riscos existem. Se a resposta for apenas "foi o que o agente sugeriu e os testes passaram", o PR ainda não está pronto.
- **Depurar sem assistente periodicamente:** reservar momentos deliberados para investigar falhas lendo logs, inspecionando estado e formulando hipóteses antes de consultar a IA. Depurar manualmente treina exatamente o raciocínio de causa e efeito que falta quando se terceiriza cada mensagem de erro.
- **Usar a IA como interlocutora conceitual, não só como geradora:** incentivar quem está aprendendo a perguntar "por que esta abordagem evita condição de corrida?" ou "quais casos de borda quebram esta implementação?" antes de aceitar a solução final.
- **Incluir profissionais em formação na revisão de código de agentes:** em vez de deixá-los apenas no papel de quem dispara prompts, colocá-los para revisar PRs gerados por IA ao lado de colegas mais experientes, tornando visíveis os critérios usados para rejeitar soluções aparentemente corretas.

## Lembrar ficou de graça; saber continua sendo o diferencial

Na [Carta 33 das *Cartas a Lucílio*](https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_33), Sêneca faz uma distinção que continua precisa quase dois mil anos depois: "Uma coisa é lembrar, outra é saber." Para ele, lembrar é apenas guardar algo confiado à memória; saber é tornar o conhecimento próprio, sem precisar olhar o tempo todo para a cópia ou depender do mestre para cada passo.

Com inteligência artificial no editor e no terminal, lembrar sintaxe, padrões e receitas prontas ficou praticamente de graça. Qualquer agente recupera isso em segundos. Saber — julgar contexto, diagnosticar falhas inéditas e assumir responsabilidade pelo que vai para produção — continua sendo o que separa quem opera a ferramenta de quem consegue governá-la.

A velocidade dos agentes já está posta. A escolha que resta para cada liderança técnica é de formação: seu time já está preparando quem chega para revisar o trabalho do agente, ou apenas para apertar o botão e aceitar o resultado?
