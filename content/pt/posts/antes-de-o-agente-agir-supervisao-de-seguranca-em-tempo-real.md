---
title: "Antes de o agente agir: o que muda quando a segurança confere cada ação"
date: 2026-12-23
description: "Quando agentes rodam comandos e leem conteúdo externo, segurança deixa de ser só filtro de entrada. O modelo híbrido do DeepMind mostra como checar cada ação sem travar o fluxo."
tags:
  - tecnologia
---

Você pede para o agente olhar um README, instalar o que falta e seguir o trabalho. Ele lê. No meio do texto, alguém escondeu uma ordem. O próximo passo já saiu do seu pedido: mandar um arquivo para um site que você nunca abriu.

Foi essa cena que me veio à cabeça quando li o anúncio. Eu uso agente no dia a dia e gosto do ganho. O que me chama atenção aqui é o ponto da conferência. A segurança olha a ação antes de ela sair.

![Ilustração do anúncio do Google DeepMind: o título “Bringing real-time security oversight to AI agents” ao lado de cubos translúcidos empilhados em prateleiras de vidro.](images/deepmind-supervisao-agentes.webp)

*Ilustração do anúncio de supervisão de segurança em tempo real para agentes. Crédito: Google DeepMind.*

Em 21 de dezembro de 2026, Pushmeet Kohli e Raluca Ada Popa publicaram [Bringing real-time security oversight to AI agents](https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/), no site do Google DeepMind. No dia 22, o [blog do Google](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/security-oversight-ai-agents/) resumiu o mesmo anúncio. A proposta é um supervisor que inspeciona cada ação antes da execução.

O problema é que o agente lê o mundo e age no mundo. Uma página, um documento ou um repositório pode carregar instrução maliciosa escondida. Essa instrução tenta induzir o modelo a usar as próprias permissões para vazar dado ou rodar código que ninguém pediu. Em linguagem comum, isso se chama *prompt injection*: um recado disfarçado de conteúdo, feito para desviar a ferramenta.

Há poucas semanas, escrevi aqui sobre [agente no repositório com permissão mínima](./agente-no-repositorio-com-permissao-minima). Ali o assunto era o alcance de saída, o que o agente recebe autorização para fazer. A supervisão em tempo real completa esse cuidado.

Permissão mínima limita o que cabe no crachá. A conferência na hora da ação olha a intenção e o risco daquele passo específico, no momento em que ele vai rodar.

## Antes de o comando sair

Pense no fluxo de um dia comum. O agente abre arquivo, consulta link, roda comando e segue. O DeepMind descreve uma defesa ativa que governa o que ele faz antes de agir. Ela inspeciona ações reais em fluxos de vários passos, ao lado das checagens de prompt e de saída.

Na prática, o trabalho rotineiro passa em silêncio. Ameaça detectada é desenhada para ser bloqueada automaticamente. Ação de alto risco, como enviar dado a um site desconhecido ou apagar trabalho não salvo, pausa para aprovação humana ou para de vez.

Eu prefiro esse recorte. A maior parte do dia continua fluindo. O atrito aparece onde o estrago seria caro. E eu gosto quando o sistema me chama no instante certo.

O supervisor também entra numa pilha que o Google já tinha. Isolamento, prevenção de vazamento e controles de identidade continuam no lugar. Ele avança uma camada específica: a hora da ação.

## Código primeiro, IA quando precisa

E se o risco já estiver escrito numa regra clara? Aí o código resolve. Regra fixa vai bem no risco bem definido e sofre quando a tarefa é aberta.

Monitor só de IA raciocina com mais flexibilidade. Ainda assim, pode errar, perder contexto numa tarefa longa ou ser enganado por instrução escondida.

O avanço que o DeepMind destaca é acionar a IA de forma seletiva. A maior parte das decisões fica em código. O raciocínio do modelo entra quando o caso pede.

Quando necessário, o supervisor consulta ferramentas de segurança do Google atualizadas com frequência, como o Open Source Insights. A ideia é ajudar a barrar código malicioso conhecido antes de ele rodar. O sistema também acompanha de onde vêm arquivos e dados dentro da sessão. Isso ajuda a pegar ataque que se espalha em vários passos.

E cobre erro cotidiano: apagar arquivo de projeto sem querer, ou disparar um comando difícil de reverter. Esse tipo de deslize também entra na conferência, mesmo sem ataque nenhum.

Para mim, o arranjo faz sentido porque cada peça tem um papel. O código decide o que já está claro, a ferramenta especializada confere o que já se sabe ser perigoso, e o modelo entra quando a intenção do pedido e o contexto da sessão fazem diferença.

## O que os testes mostraram

Nas avaliações da Gray Swan AI, com um agente usando Gemini 3.8 Flash, somar o supervisor às proteções que já existiam reduziu os ataques de *prompt injection* bem-sucedidos em quase três vezes. A comparação é com essas proteções sozinhas. Contra um agente adversário usando um framework aberto de ataque, os ataques passaram quatro vezes menos do que com um monitor baseado só em IA.

No uso interno ao vivo, o Google relata que quase 99% das ações nos fluxos internos passam sem interrupção. O sistema já protege dezenas de milhões de ações de desenvolvedores. A chegada começou no modo Auto do Google Antigravity, a começar por ações-chave como rodar comando e acessar link, e na execução de código no app Gemini.

Esses números vêm de avaliações do próprio Google e de parceiros citados por ele. O próprio texto afirma que nenhuma salvaguarda barra 100% dos ataques. Fortalecer essas defesas continua sendo pesquisa ativa.

Eu leio isso como honestidade útil. Ainda assim, o desenho híbrido na fronteira da ação é um avanço muito prático. Ele reduz ataque bem-sucedido e deixa o fluxo andar.

## Como eu levo isso para o uso

Eu continuo estreitando permissão. Agente com acesso amplo demais transforma qualquer desvio em problema grande. O crachá curto reduz o estrago possível enquanto a conferência da ação ainda amadurece nas ferramentas que a gente usa.

Também trato conteúdo externo como entrada que o agente vai ler com as permissões que eu dei. Página, issue, README e comentário de pull request podem carregar instrução disfarçada de contexto. Pedir ao agente para resumir uma fonte externa é útil. Deixar essa fonte mandar no próximo comando é outro assunto.

E tem a pausa no passo certo. Quando o sistema pede confirmação para enviar dado a um destino novo ou apagar trabalho não salvo, essa pausa é o momento em que eu volto a ser o responsável pela ação. Uma interrupção rara e bem colocada protege o fluxo.

Às vezes a conversa sobre segurança de agente trava no medo de delegar. Dá para delegar mais quando o passo perigoso encontra uma conferência antes de sair.

## Aquele README de novo

Volta a cena do começo. O agente leu o README. A ordem escondida pedia um envio para fora.

Sem conferência, ele pode seguir essa instrução com as permissões que você deu. Com o supervisor na hora da ação, o envio para um site desconhecido para ou pede a sua aprovação.

Eu continuo incentivando o uso de agentes. O ganho de delegar tarefa repetitiva é real. Permissão mínima define o alcance, e a supervisão olha cada passo. Com as duas no lugar, fica mais fácil colocar o agente para trabalhar com confiança.
