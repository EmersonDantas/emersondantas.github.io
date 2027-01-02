---
title: IA rende mais como habilidade praticada do que como licença ligada
date: 2026-12-16
description: "Um estudo longitudinal da CMU e de Stanford mostra que anunciar meta de dobrar PRs com IA quase não mexeu no número; o ganho cresceu com o uso acumulado ao longo de dez meses — e expôs o limite de medir produtividade por volume."
tags:
  - tecnologia
linkedin: https://www.linkedin.com/feed/update/urn:li:share:7538989591287209984
translation: posts/ai-pays-off-as-a-practiced-skill
sources:
  - title: "AI Writes Faster Than Humans Can Review: A Longitudinal Study of an Enterprise 2x Mandate"
    by: "Hao He et al., 2026"
    url: https://arxiv.org/abs/2607.01904
---

Uma empresa de software definiu uma meta explícita: dobrar o número de *pull requests* mergeados por engenheiro usando inteligência artificial no prazo de doze meses. A meta foi batida — mas só no décimo mês, e por um mecanismo bem diferente do que o anúncio inicial fazia supor.

O caso foi analisado em um [estudo longitudinal conduzido por pesquisadores da Carnegie Mellon University (CMU) e de Stanford](https://arxiv.org/abs/2607.01904), publicado em 2026. A equipe acompanhou 802 desenvolvedores e 196.212 *pull requests* entre janeiro de 2024 e abril de 2026, comparando a produção de cada engenheiro antes e depois de começar a usar ferramentas de IA no trabalho real.

O resultado mais revelador está na cronologia. Quando o CTO anunciou o objetivo em junho de 2025, a taxa de PRs quase não se mexeu. O salto inicial — cerca de 12% — só apareceu no momento em que cada pessoa passou a usar a ferramenta de fato. A partir daí, o ganho não veio de uma virada instantânea nem de uma troca de modelo: foi crescendo mês a mês à medida que o uso se acumulava, até encostar na marca de 2× em abril de 2026.

## Ligar a ferramenta não é o mesmo que saber usá-la

Muita organização trata a adoção de IA em engenharia como um projeto de infraestrutura: negocia licenças corporativas, envia um comunicado interno, estabelece uma meta agressiva e espera ver o gráfico subir no trimestre seguinte. Os dados do estudo apontam para outra dinâmica.

Ferramentas e agentes de codificação rendem mais como habilidade praticada do que como recurso que simplesmente se liga. No começo, o desenvolvedor ainda está descobrindo em que tipo de tarefa o assistente economiza tempo, que contexto precisa ser fornecido para evitar retrabalho, como quebrar problemas em passos verificáveis e em que situações insistir no prompt custa mais caro do que programar diretamente.

Um detalhe relevante da pesquisa reforça essa leitura: o ganho de vazão foi estatisticamente semelhante entre diferentes níveis de senioridade. Quem ganhou mais não foi apenas um perfil específico de engenheiro, mas quem manteve uso contínuo ao longo do tempo — especialmente em repositórios mais recentes (criados a partir de 2022), enquanto bases legadas responderam bem menos. Além disso, o aumento não foi explicado apenas por jornadas mais longas nem por fatiamento artificial de tarefas: dias extras de trabalho responderam por no máximo um quinto do avanço, e os PRs adicionais ficaram maiores e mais concentrados em funcionalidades e correções de bugs.

É também por isso que distribuir licenças sem criar espaço para prática gera tanta frustração precoce. Quando uma equipe recebe acesso às ferramentas sob a mesma pressão de entrega de sempre, sem tempo para experimentar fluxos, ajustar instruções do repositório ou trocar aprendizados entre colegas, muita gente testa dois ou três comandos, obtém respostas medianas e conclui que "aqui não funciona". A curva de ganho simplesmente não chega a acontecer porque o uso nunca passa da fase inicial de atrito.

## Duas ressalvas metodológicas que não podem sumir da conversa

Antes de transformar qualquer número desses em promessa gerencial, duas ressalvas precisam ficar em primeiro plano — e os próprios autores do estudo são explícitos sobre elas.

A primeira é de escopo: trata-se de uma única empresa, de médio porte e já favorável à adoção de IA, sem alocação aleatória de quem usava ou não a ferramenta. O estudo oferece um retrato empírico raro em ambiente real, mas o tamanho exato do efeito não pode ser copiado como previsão universal para qualquer organização, arquitetura ou cultura de engenharia.

A segunda ressalva é conceitual: **número de *pull requests* é apenas uma aproximação imperfeita de produtividade**. Transformar contagem de PRs em meta formal abre espaço para a Lei de Goodhart — quando uma métrica vira alvo, ela tende a perder valor como medida confiável. Em muitas empresas, cobrar volume de PRs incentiva fragmentação artificial, alterações cosméticas ou pressão para aprovar código sem escrutínio suficiente.

Mesmo nessa empresa específica, onde os dados indicaram ganho real de volume sem fatiamento trivial, apareceu um efeito colateral claro: a carga por revisor praticamente dobrou, e em poucos meses revisões automatizadas ultrapassaram a cobertura de revisão humana. Produzir mais código sem ajustar a capacidade de revisão e verificação apenas desloca o gargalo para a etapa seguinte do fluxo.

## O que acompanhar na curva de adoção além de licenças

Se comprar assentos não garante impacto e perseguir metas isoladas de volume distorce incentivos, o que uma liderança técnica pode observar para saber se a adoção de IA está realmente amadurecendo?

- **Uso recorrente e repertório compartilhado, não apenas licenças ativas:** acompanhar se os engenheiros estão incorporando a ferramenta ao fluxo semanal de forma sustentável e criando espaços para trocar padrões que funcionam — em vez de comemorar a taxa de distribuição de acessos no primeiro mês.
- **Capacidade de revisão e tempo de fila:** monitorar se o aumento na abertura de PRs está sobrecarregando revisores experientes, reduzindo a profundidade dos comentários ou alongando o tempo até o merge.
- **Diferença entre bases novas e sistemas legados:** reconhecer que o retorno varia muito conforme a saúde do repositório; em código antigo, investir antes em testes automatizados e documentação costuma destravar mais valor do que pressionar por metas maiores.
- **Sinais de resultado após o merge:** cruzar vazão com estabilidade em produção, retrabalho, reversões e tempo de ciclo completo, garantindo que acelerar a escrita esteja de fato encurtando a entrega de valor confiável.

O recado prático do caso estudado pela CMU e por Stanford é menos chamativo do que um anúncio de "2× em um ano", mas muito mais útil para quem constrói software: ferramenta disponível não substitui curva de aprendizado. No fim das contas, vale olhar para o próprio painel e responder com honestidade: seu time está medindo adoção por licença distribuída ou por prática acumulada e resultado real?
