---
title: "Quando o agente continua trabalhando enquanto o dev dorme, o que um commit ainda mede?"
date: 2026-12-24
description: "Um estudo de 146 mil commits de desenvolvedores intensivos com agentes mostra que horário, marcação de ferramenta e volume de linhas deixaram de medir esforço humano — e aponta o que vale medir agora."
tags:
  - tecnologia
---

Nesta semana eu li um preprint que coloca número no que muitos times já sentem. Quando o agente continua trabalhando enquanto o desenvolvedor dorme, o histórico de commits segue enchendo. O relógio marca madrugada, o volume sobe, e a tentação é tratar isso como hora extra, adoção da ferramenta ou produtividade. Meerkötter e colegas mostram, em [*What Are They Doing?! A Commit-Level Study of Hyperactive AI-Augmented Developers on GitHub*](https://arxiv.org/abs/2612.34896), por que essas três leituras deixaram de servir. O texto foi enviado ao arXiv em 21 de dezembro de 2026, tem 39 páginas, e os dados e os scripts estão públicos.

Eu incentivo o uso de agentes no dia a dia. O que este estudo pede, para gestor e para engenheiro, é medir melhor o que o Git ainda consegue dizer.

## Nove desenvolvedores no extremo, 146 mil commits

A amostra é deliberadamente extrema: nove desenvolvedores escolhidos no ponto alto de uso de agentes, 146.587 commits em 443 repositórios, entre setembro de 2025 e abril de 2026. O recorte descreve o extremo que já aparece em alguns times.

O desenvolvedor mediano faz 38% dos commits entre 10h e 17h59, 28% à noite (22h–6h59) e 30,1% no fim de semana. Na base anterior aos agentes citada pelos autores, 55,6% dos commits caíam em horário comercial e 17,2% à noite. Nenhum dia da semana passa de 15,5% dos commits da coorte. A figura abaixo mostra o desenho: a semana fica quase plana, de segunda a domingo.

![Mapa de calor com a proporção de commits de cada um dos nove desenvolvedores em cada dia da semana, de segunda a domingo, em UTC.](images/hyperactive-devs-fig1-commits-dia-semana.png)

*Proporção de commits por dia da semana (UTC) dos nove desenvolvedores analisados. Fig. 1 de Meerkötter et al., arXiv:2612.34896.*

Os autores observam uma desaceleração de algumas horas e leem o restante como compatível com agentes que seguem enquanto a pessoa descansa. A ressalva deles é a que importa para qualquer painel: o timestamp sozinho não distingue commit de agente de desenvolvedor trabalhando tarde. Horário do commit, portanto, deixou de medir tempo de trabalho humano.

## A marcação da ferramenta mede divulgação

O segundo instrumento quebrado é o rastro da ferramenta no commit. Trailers de coautoria, prefixos de mensagem e arquivos de configuração do agente parecem um censo de adoção. No estudo, 60,1% dos commits do desenvolvedor mediano não carregam sinal detectável de harness. Dois desenvolvedores com volume difícil de imaginar sem agentes quase não deixam rastro. Sete dos nove responderam ao contato dos autores e confirmaram uso intenso; um deles disse ter desligado de propósito a atribuição da ferramenta.

Claude Code aparece como o sinal mais frequente para sete dos nove, em parte porque se declara por padrão. O ranking de ferramentas no Git vira, então, um ranking de quem deixa o carimbo ligado. Marcação de ferramenta mede divulgação. Um time que conta "commits com IA" só pelo trailer subconta o trabalho do agente.

## Volume alterado deixou de medir esforço

O terceiro instrumento é o tamanho da mudança. O commit mediano do desenvolvedor mediano altera 63 linhas, três a quatro vezes a mediana anterior aos agentes. Por dia ativo, o mediano altera 12.283 linhas. O projeto mediano dobra de tamanho a cada 33 dias, contra 42 meses em sistemas maduros anteriores aos agentes. Os próprios autores tratam essa comparação como ordem de grandeza: os projetos do estudo são em boa parte novos, e a seleção favorece crescimento.

Menos de um terço desse volume é código. No conjunto, código responde por 30,7% das linhas alteradas; o restante se espalha por testes, documentação, configuração, dados e arquivos de estado do próprio agente. Contar linhas, ou commits, passa a medir a política de commit do agente e o tipo de arquivo que o fluxo gera.

O commit típico continua focado: para cada desenvolvedor, pelo menos 76% dos commits ficam em até cinco arquivos. O volume explode porque há mais commits. Isso ajuda quem revisa o recorte e ajuda pouco o painel que só soma linhas.

## Qualidade: o que os números autorizam dizer

Aqui eu evito o atalho. Os autores não observam piora forte nas métricas estáticas gerais. Densidade de *code smells*, dívida técnica e complexidade cognitiva, medidas por linha, não mostram tendência de piora no critério que eles adotam. *Code smells* até melhoram à medida que o código se acumula.

A duplicação pede outro olhar. A mediana sobe de 2,50% para 4,00% das linhas, e piorou em 75% dos projetos entre a primeira e a última medição. Na análise de tendência, 58% dos projetos pioraram, com intervalo que ainda encosta no zero; por isso os autores classificam o resultado como "sem tendência observada". Duplicação é a única métrica que pende para degradação. Ela e o crescimento dos maiores arquivos descrevem o repositório como um todo, coisa que métrica local de arquivo ou função deixa de fora.

Eu leio o estudo assim: nestes projetos, as densidades estáticas locais não pioraram de forma clara, e a duplicação merece vigilância. Arquitetura, fronteira de módulo e custo de mudança continuam fora do que a análise mediu.

## O recorte tem limite, e o limite não salva a métrica antiga

São nove desenvolvedores escolhidos no extremo, um preprint ainda sem revisão por pares, e métricas locais de arquivo e função que não medem arquitetura. O valor está em mostrar onde o instrumento antigo quebra.

Para quem já trabalha com agentes, a consequência prática é migrar a medição para o resultado entregue, revisado e mantido. A mudança chegou em produção com revisão de verdade. O tempo de ciclo inclui espera e retrabalho. O que foi integrado continua compreensível semanas depois. Duplicação e arquivos que incham entram no acompanhamento. Incidente e reversão acompanham o ritmo, em vez de ficarem para depois do gráfico de commits.

Painel de Git continua útil para auditoria e para a conversa sobre o que mudou. Quando o agente trabalha enquanto o desenvolvedor dorme, o commit registra a saída da máquina. O trabalho humano aparece no que o time escolhe entregar, revisar e sustentar. Medir melhor, neste momento, é exatamente isso.
