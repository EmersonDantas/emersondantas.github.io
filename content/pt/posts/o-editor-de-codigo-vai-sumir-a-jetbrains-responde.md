---
title: O editor de código vai sumir? A JetBrains responde
date: 2026-12-30
description: Depois de 26 anos fazendo IDEs, a JetBrains diz que o editor está saindo do centro. Mas o motor que entende o código ficou ainda mais útil para os agentes.
tags:
  - tecnologia
translation: posts/will-the-code-editor-disappear-jetbrains-answers
sources:
  - title: "Redefining the IDE: Intelligence, Delivered Everywhere"
    by: "The JetBrains Blog, 2026"
    url: https://blog.jetbrains.com/blog/2026/12/15/redefining-the-ide-intelligence-delivered-everywhere/
---

Se você programa com agentes de IA no dia a dia, já deve ter passado por um dia assim: você abre o computador, descreve a tarefa para o agente, acompanha o resultado, revisa o diff e só abre o editor de código para conferir um arquivo ou acertar três linhas. Tem gente que já passa dias inteiros sem nem abrir a IDE.

A pergunta que aparece na hora é simples: o editor de código vai sumir?

Em 15 de dezembro, a própria [JetBrains](https://blog.jetbrains.com/blog/2026/12/15/redefining-the-ide-intelligence-delivered-everywhere/) resolveu responder isso em público, num texto assinado por Anastasia Kazakova e Dmitry Jemerov. Depois de 26 anos construindo IDEs, eles admitem sem rodeio que a IDE, do jeito que a maioria das pessoas conhece, está saindo de cena. Mas dizem que a parte mais valiosa dela acabou de ficar ainda mais importante.

![Diagrama da estratégia da JetBrains mostrando agentes em máquina local, workspace remoto, nuvem e CI conectados ao motor Headless Code Intelligence para várias linguagens](./images/jetbrains-ides-agentes.png)

*Diagrama publicado pela [JetBrains](https://blog.jetbrains.com/blog/2026/12/15/redefining-the-ide-intelligence-delivered-everywhere/) em 15/12/2026: o motor de inteligência de código sai de dentro da janela da IDE e passa a atender agentes em qualquer ambiente.*

## O que a IDE sabe que o agente ainda adivinha

Antes de tudo, vale ser transparente: a JetBrains vende ferramentas de desenvolvimento. É claro que ela tem interesse comercial em mostrar que o produto dela continua necessário num mundo em que agentes escrevem boa parte do código. Ler o texto com isso em mente ajuda a separar marketing de engenharia.

Mesmo com esse filtro, o argumento técnico deles bate muito com o que a gente vê na prática.

Pensa num projeto grande, com centenas de arquivos e várias bibliotecas. Quando você pede para um agente renomear um método usado em cem lugares diferentes, o que ele costuma fazer se só tem busca de texto no terminal? Ele roda um `grep`, lê arquivo atrás de arquivo, tenta deduzir onde aquele nome é o mesmo método e onde é só uma palavra parecida, faz cem edições e torce para o build passar. Cada tentativa custa tokens e tempo.

Uma IDE madura não adivinha. Ela mantém um mapa exato do projeto: sabe qual método realmente roda, onde cada tipo é usado e o que vai quebrar antes mesmo de você salvar. A JetBrains chama isso de inteligência de código. Até pouco tempo atrás, esse motor vivia preso dentro de uma janela pesada no seu notebook.

A aposta deles agora é tirar esse motor de dentro da janela e entregar direto para os agentes, seja no terminal, num servidor remoto ou no pipeline de CI. Eles estão chamando essa peça de IDE CLI, um comando sem interface gráfica nenhuma que o agente pode consultar para resolver símbolos, achar usos e refatorar com resposta exata.

## O número da Netflix

Para mostrar que isso funciona fora do papel, a JetBrains cita um teste feito pela Netflix. A equipe de lá conectou uma versão sem interface do motor do IntelliJ IDEA ao Claude Code e ao Codex, sem nenhuma janela de IDE aberta. E testou em código real em Java e Kotlin, num serviço interno e no DGS Framework, em tarefas comuns como achar usos de uma interface, implementar uma funcionalidade ou refatorar uma classe.

Segundo o relato, os agentes ficaram tipicamente 20% a 30% mais eficientes, gastando menos tokens e menos tempo, mantendo ou melhorando a correção do resultado. Como a JetBrains ainda não tinha lançado o IDE CLI pronto, a própria Netflix montou uma interface de linha de comando em volta do motor para rodar o teste.

É um dado relatado pela própria fornecedora, não um estudo independente, então eu leio com calma. Ainda assim, a lógica faz todo sentido. Dar um mapa confiável para o agente evita que ele perca dez passos tateando no escuro.

## O que muda nas três letras

No texto, a JetBrains propõe reler a sigla IDE para o jeito que o trabalho está ficando. "Integrated" deixa de ser editor, compilador e depurador na mesma janela e passa a ser você, seus agentes e a inteligência de código trabalhando juntos. "Development" vira passar tarefas, revisar, verificar e botar a mão quando precisa. E "Environment" deixa de ser uma janela no seu computador para ser qualquer lugar onde os agentes rodam.

Na linha de produtos deles, isso aparece em duas frentes: o Air dentro das IDEs atuais para coordenar vários agentes ao lado do código, e o futuro JetBrains Focus, um ambiente único para várias linguagens e repositórios com acesso antecipado previsto para o começo de 2027, além de extensões levando o motor deles para VS Code e outros editores.

## Onde o olho humano continua fazendo diferença

A parte que mais me segurou no texto deles, aliás, nem foi o anúncio de produto. Foi a observação sobre manutenção.

Hoje um agente consegue provar com facilidade que o código dele funciona agora. Ele roda os testes, grava a tela, mostra o benchmark. O que ele ainda não consegue garantir é que aquele código vai continuar fácil de entender e mexer daqui a um ano.

E esse desgaste é traiçoeiro. Quando só humanos escrevem código, um sistema bagunçado logo gera reclamação da equipe. Quando agentes fazem o trabalho pesado, ninguém reclama no almoço. O custo aparece quieto: cada tarefa futura começa a pedir mais contexto, mais tentativas e mais tokens para entregar a mesma coisa.

Para pegar isso a tempo, ainda precisa de gente experiente olhando arquitetura, APIs, estruturas de dados e os caminhos críticos do sistema. E tem um detalhe bem humano que eles lembram no meio do texto e que eu assino embaixo: para uma mudança pequena, às vezes é muito mais rápido abrir o arquivo e editar você mesmo do que explicar para um agente. E dá até mais gosto.

O editor de código, como o lugar onde você passa oito horas digitando linha por linha, está mesmo perdendo o centro do palco. Mas entender o código de verdade não saiu de moda. Pelo contrário: quanto mais rápido os agentes produzem, mais valor tem a ferramenta e a pessoa que sabem exatamente como as peças se encaixam.
