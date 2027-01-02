---
title: Dívida cognitiva de código na era dos agentes
date: 2026-12-15
description: "Código que ninguém consegue explicar sempre existiu, mas com agentes chega mais rápido. Entenda a dívida cognitiva de código e por que perder o modelo mental do sistema piora inclusive a forma de guiar a IA."
tags:
  - tecnologia
linkedin: https://www.linkedin.com/feed/update/urn:li:share:7538566433199493121
translation: posts/codebase-cognitive-debt-in-the-age-of-agents
sources:
  - title: "Codebase cognitive debt"
    by: "Technology Radar, Thoughtworks"
    url: https://www.thoughtworks.com/radar/techniques/codebase-cognitive-debt
  - title: "The cognitive demands of AI novelty"
    by: "Thoughtworks"
    url: https://www.thoughtworks.com/insights/blog/generative-ai/cognitive-demands-ai-novelty
---

Código que ninguém na equipe consegue explicar é um problema antigo na engenharia de software. Todo sistema que sobrevive tempo suficiente acumula trechos cercados de receio, em que ninguém tem certeza de por que determinada condição existe ou o que pode quebrar se ela for removida. A diferença agora é a velocidade com que esse estado chega quando agentes de codificação passam a alterar o repositório em ritmo contínuo.

No volume 34 do Technology Radar, publicado em abril de 2026, a Thoughtworks deu nome claro a esse risco ao colocar [Codebase cognitive debt](https://www.thoughtworks.com/radar/techniques/codebase-cognitive-debt) (*dívida cognitiva de código*) em alerta (*Caution*). A definição é objetiva: trata-se da distância crescente entre o que o sistema de fato implementa e o entendimento compartilhado do time sobre como — e, principalmente, por que — ele funciona daquele jeito.

## Dívida técnica e dívida cognitiva não são a mesma coisa

Os dois conceitos costumam caminhar juntos, mas apontam para camadas diferentes do problema.

A dívida técnica tradicional mora no artefato: código duplicado, acoplamento excessivo, atalhos de implementação, dependências obsoletas ou testes frágeis. Mesmo em bases com dívida técnica elevada, uma equipe experiente frequentemente sabe onde estão as concessões, quais módulos exigem cautela e que decisões históricas explicam determinadas estranhezas. O problema é visível e, em boa medida, mapeável.

A dívida cognitiva mora no modelo mental do time. Um repositório pode apresentar código bem formatado, aparente organização e suíte de testes verde — e, ainda assim, acumular dívida cognitiva se a intenção do design se perdeu no caminho. Quando o volume de mudanças acelera, especialmente com vários contribuidores ou múltiplos agentes operando em paralelo, decisões locais vão se sobrepondo sem que ninguém preserve uma visão coerente das regras de negócio, das exceções e dos acoplamentos ocultos.

Nos primeiros meses, essa perda costuma passar despercebida. Os indicadores de superfície parecem saudáveis: há mais commits, pull requests menores ou mais frequentes e entregas rápidas. A conta chega mais tarde, quando um incidente em produção, uma mudança de regra crítica ou uma refatoração transversal exige entender o encadeamento entre decisões tomadas em momentos distintos — e ninguém consegue reconstruir o raciocínio original sem gastar horas lendo código de baixo para cima.

Convém fazer também uma distinção prática que a própria discussão da Thoughtworks sobre [as demandas cognitivas da novidade em IA](https://www.thoughtworks.com/insights/blog/generative-ai/cognitive-demands-ai-novelty) ajuda a enquadrar: código descartável — protótipos, scripts pontuais e experimentos de vida curta — tolera compreensão superficial porque será descartado em breve. Já o código durável, que sustenta operações reais e precisa evoluir por anos, cobra juros altos toda vez que o time perde a clareza sobre a própria estrutura.

## O ciclo negativo: entender menos também piora o agente

O ponto mais sensível desse alerta está no efeito de retroalimentação. Existe uma suposição implícita em muitos times de que, se a IA consegue ler o repositório e gerar alterações rapidamente, o entendimento profundo da equipe sobre a arquitetura passa a importar menos. Na prática, ocorre o contrário: entender menos o sistema também piora o desempenho do próprio agente.

Um agente de codificação depende diretamente da qualidade do contexto, das restrições e das fronteiras que recebe. Quando quem conduz a tarefa domina o sistema, sabe quais invariantes nunca podem ser violadas, antecipa casos de borda do domínio e reconhece armadilhas conhecidas da arquitetura, consegue direcionar o agente com precisão e rejeitar soluções plausíveis porém arriscadas.

Quando esse modelo mental se desgasta, a supervisão perde lastro. A equipe passa a aprovar pull requests extensos apenas porque o código compila e os testes existentes passam — mesmo quando esses testes não cobrem suposições implícitas, contratos não documentados nem efeitos colaterais em áreas distantes. A cada ciclo, o agente recebe especificações mais vagas, preenche lacunas com heurísticas genéricas e adiciona novas camadas de código cuja razão de existir fica ainda menos clara para quem revisa.

Como observa o Radar da Thoughtworks, sem contramedidas o time se aproxima de um ponto de inflexão conhecido: mudanças pequenas disparam falhas inesperadas, correções introduzem regressões e tentativas de limpeza passam a aumentar o risco em vez de reduzi-lo.

## Como preservar a intenção do design em ritmo acelerado

Combater dívida cognitiva não significa abrir mão de agentes nem voltar a escrever tudo à mão. Significa tornar explícito e verificável aquilo que antes dependia apenas da memória informal de quem digitava cada linha:

- **Registros de decisão arquitetural (ADRs):** manter notas curtas e versionadas no próprio repositório explicando por que decisões estruturais foram tomadas e quais alternativas foram descartadas. O código mostra o estado atual; o ADR preserva a intenção.
- **Documentação viva de invariantes e contratos:** explicitar regras que não podem ser quebradas, fronteiras entre módulos e dependências críticas em artefatos que tanto pessoas quanto agentes consultem antes de propor alterações.
- **Funções de aptidão arquitetural (*architectural fitness functions*):** transformar restrições centrais de arquitetura — direção de dependências, limites de acoplamento, contratos entre camadas — em verificações automatizadas no pipeline, como recomenda o próprio Radar, reduzindo a dependência de memória humana sob alta velocidade de entrega.
- **Revisão orientada ao modelo mental:** usar a revisão de pull request para além da conferência sintática, mantendo um critério simples de aprovação: quem revisa precisa conseguir explicar o que mudou, por que mudou daquela forma e qual é o impacto no restante do sistema.
- **Fronteiras claras entre código descartável e durável:** dar autonomia ampla ao agente em protótipos e utilitários temporários, mas exigir discussão prévia de desenho sempre que a mudança tocar fluxos centrais, modelos de dados ou integrações críticas.

Agentes de codificação aceleram muito o desenvolvimento, e aceleram melhor quando há alguém no time capaz de explicar por que o sistema é do jeito que é. Velocidade de produção sem preservação de entendimento não encurta o trabalho — apenas antecipa o momento em que o próprio repositório vira uma caixa-preta. E quando ninguém no time consegue mais explicar a intenção por trás da arquitetura, a pergunta prática se impõe: quem, afinal, está guiando o agente?
