---
title: "Antes de o agente agir: o que muda quando a segurança confere cada ação"
date: 2026-12-23
description: "Quando agentes rodam comandos e leem conteúdo externo, segurança deixa de ser só filtro de entrada. O modelo híbrido do DeepMind mostra como checar cada ação sem travar o fluxo."
tags:
  - tecnologia
---

Um chatbot responde. Um agente age. Ele lê uma página, abre um arquivo, instala um pacote, roda um comando e segue para o passo seguinte. Essa diferença muda o lugar da segurança. Filtrar o pedido de entrada continua útil. O risco novo aparece quando o agente encontra uma instrução escondida numa página, num documento ou num repositório e usa as próprias permissões para fazer algo que ninguém pediu.

![Ilustração do anúncio do Google DeepMind: o título “Bringing real-time security oversight to AI agents” ao lado de cubos translúcidos empilhados em prateleiras de vidro.](images/deepmind-supervisao-agentes.webp)

*Ilustração do anúncio de supervisão de segurança em tempo real para agentes. Crédito: Google DeepMind.*

Em 21 de dezembro de 2026, o Google DeepMind publicou [Bringing real-time security oversight to AI agents](https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/), de Pushmeet Kohli e Raluca Ada Popa. No dia 22, o [blog do Google](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/security-oversight-ai-agents/) resumiu o anúncio. O desenho que me interessa é prático: conferir cada ação na hora de rodar, deixar o trabalho rotineiro seguir e chamar a pessoa quando o risco pede.

O problema é concreto. Um agente autônomo encontra instrução maliciosa escondida no conteúdo do caminho. Essa instrução tenta induzir o modelo a usar as próprias permissões para vazar dado ou executar código sem pedido. É o *prompt injection* aplicado a quem já tem ferramenta na mão.

Há poucas semanas, neste blog, escrevi sobre [agente no repositório com permissão mínima](./agente-no-repositorio-com-permissao-minima). Ali o assunto era o alcance prévio: o que o agente recebe autorização para fazer de saída. A supervisão em tempo real completa esse cuidado. Permissão mínima limita o que cabe no crachá. A conferência na hora da ação olha a intenção e o risco daquele passo específico, no momento em que ele vai rodar.

## O que o supervisor faz antes de cada ação

O DeepMind descreve uma defesa ativa que governa o que o agente faz antes de agir. Ela inspeciona ações reais em fluxos de vários passos, ao lado das checagens de prompt e de saída. O trabalho rotineiro passa em silêncio. Ameaça detectada é desenhada para ser bloqueada automaticamente. Ação de alto risco — enviar dado a um site desconhecido, apagar trabalho não salvo — pausa para aprovação humana ou para de vez.

Esse recorte me parece o ponto mais útil para quem usa agente. A maior parte do dia continua fluindo. O atrito aparece onde o estrago seria caro. Eu prefiro um sistema que me interrompe pouco e me chama no instante certo.

O supervisor também se encaixa numa pilha maior. Ele trabalha junto com salvaguardas que o Google já tinha no modelo e no sistema, como isolamento, prevenção de vazamento e controles de identidade. Avança uma camada específica.

## Um desenho híbrido, com a maior parte das decisões em código

Regra fixa resolve bem o risco bem definido e sofre com tarefa aberta. Monitor só de IA raciocina com mais flexibilidade e ainda pode errar, perder contexto em tarefa longa ou ser enganado por instrução escondida. O avanço que o DeepMind destaca é acionar a IA de forma seletiva. A maior parte das decisões fica em código. O raciocínio do modelo entra quando o caso pede.

Quando necessário, o supervisor consulta ferramentas de segurança do Google atualizadas com frequência, como o Open Source Insights, para ajudar a barrar código malicioso conhecido antes de ele rodar. Também acompanha de onde vêm arquivos e dados dentro da sessão, o que ajuda a pegar ataque em vários passos. E cobre erro cotidiano: apagar arquivo de projeto sem querer, ou disparar um comando difícil de reverter.

Eu gosto desse arranjo porque ele trata a IA como peça de um sistema de segurança, com papel delimitado. Código decide o que já está claro. Ferramenta especializada confere o que já se sabe ser perigoso. O modelo entra na zona cinzenta, onde a intenção do pedido e o contexto da sessão fazem diferença.

## O que as avaliações mostram

Nas avaliações da Gray Swan AI, com um agente usando Gemini 3.8 Flash, somar o supervisor às proteções que já existiam reduziu os ataques de *prompt injection* bem-sucedidos em quase três vezes, em comparação com essas proteções sozinhas. Contra um agente adversário usando um framework aberto de ataque, os ataques passaram quatro vezes menos do que com um monitor baseado só em IA.

No uso interno ao vivo, o Google relata que quase 99% das ações nos fluxos internos passam sem interrupção. O sistema já protege dezenas de milhões de ações de desenvolvedores. A chegada começou no modo Auto do Google Antigravity, a começar por ações-chave como rodar comando e acessar link, e na execução de código no app Gemini.

Esses números vêm de avaliações do próprio Google e de parceiros citados por ele. O próprio texto afirma que nenhuma salvaguarda barra 100% dos ataques, e que fortalecer essas defesas continua sendo pesquisa ativa. Leio isso como honestidade útil. Mesmo assim, o desenho híbrido na fronteira da ação é um avanço muito prático: reduz ataque bem-sucedido e deixa o fluxo andar.

## Como eu uso isso no dia a dia

Para mim, a lição cabe em três hábitos.

Primeiro, continuo estreitando permissão. Agente com acesso amplo demais transforma qualquer desvio em problema grande. O crachá curto reduz o estrago possível enquanto a conferência da ação ainda amadurece nas ferramentas que eu uso.

Segundo, trato conteúdo externo como entrada que o agente vai ler com as permissões que eu dei. Página, issue, README e comentário de pull request podem carregar instrução disfarçada de contexto. Pedir ao agente para resumir uma fonte externa é útil. Deixar essa fonte mandar no próximo comando é outro assunto.

Terceiro, valorizo a pausa no passo certo. Quando o sistema pede confirmação para enviar dado a um destino novo ou apagar trabalho não salvo, essa pausa é o momento em que eu volto a ser o responsável pela ação. Uma interrupção rara e bem colocada protege o fluxo.

Supervisão em tempo real soma ao julgamento humano. Ela devolve esse julgamento para o instante em que ele ainda muda o resultado.

## Usar agentes com mais confiança

Eu continuo incentivando o uso de agentes. O ganho de delegar tarefa repetitiva é real. O que este anúncio mostra é um caminho para usar essa autonomia com mais segurança: conferir a ação antes de ela acontecer, deixar o trabalho comum seguir e reservar a interrupção para o risco alto.

Permissão mínima e supervisão na hora de agir trabalham juntas. Uma define o alcance. A outra olha cada passo. Com as duas no lugar, fica mais fácil colocar o agente para trabalhar com confiança, sabendo que o fluxo rotineiro anda e que o passo perigoso encontra uma conferência antes de sair.
