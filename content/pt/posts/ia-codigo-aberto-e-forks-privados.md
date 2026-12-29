---
title: A IA fez os times usarem mais código aberto. E os forks privados?
date: 2027-01-05
description: Com assistentes de IA, 59% das organizações passaram a usar mais código aberto, mas 53% mantêm forks privados. Esse atalho cobra horas a cada release.
tags:
  - tecnologia
---

Você pede para o agente resolver a leitura de um formato de arquivo meio chato. Em poucos minutos ele volta com a solução pronta, apoiada numa biblioteca de código aberto que você nem conhecia. Funciona, os testes passam e o trabalho anda.

Essa cena ficou tão comum que já aparece nos números. Em dezembro, a Linux Foundation Research publicou o relatório [The State of Open Source 2026](https://www.linuxfoundation.org/research/world-of-open-source-global-2026), assinado por Marco Gerosa (Northern Arizona University) e Adrienn Lawson (Linux Foundation). Um dos dados que mais me interessaram: 59% das organizações dizem usar mais bibliotecas e frameworks de código aberto desde que os assistentes de código com IA chegaram. Só 6% dizem usar menos.

![Capa do relatório The State of Open Source 2026, da Linux Foundation Research, exibida num tablet sobre fundo verde-azulado](./images/linux-foundation-state-of-open-source-2026.png)

*Capa do relatório The State of Open Source 2026, publicada pela [Linux Foundation Research](https://www.linuxfoundation.org/research/world-of-open-source-global-2026) em dezembro de 2026.*

Para mim, essa é uma boa notícia. A IA encurta o caminho até a peça certa, e a peça certa muitas vezes já existe, mantida por uma comunidade. O mesmo relatório diz que 80% das organizações sentem que a IA ajuda a tirar mais valor do código aberto que já usam.

Mas tem outro número na mesma pesquisa que merece atenção.

## O atalho que vira dívida

Segundo o relatório, 53% das organizações mantêm forks privados de projetos de código aberto. Em 2025, eram 46%.

Na prática, um fork privado acontece assim. O time pega uma biblioteca aberta, ajusta alguma coisa para o próprio caso e guarda essa versão alterada dentro de casa, sem mandar a mudança de volta para o projeto original. No dia, parece a saída mais rápida. Ninguém precisa abrir *pull request* em repositório alheio nem esperar revisão de mantenedor.

A conta chega depois. A [FOSS Post](https://fosspost.org/insights/lf-research-recaps-29-studies-75-of-organizations-now-have-oss-governance/), que conferiu os números com o relatório em 19 de dezembro, dá um exemplo bem concreto: o time corrigiu uma biblioteca de leitura de arquivos para aceitar um formato interno e nunca enviou a correção. A cada nova versão da biblioteca, alguém precisa reaplicar aquele ajuste, testar de novo e resolver os conflitos.

## Quanto custa manter a cópia

A Linux Foundation estima que manter esses forks atualizados consome, em média, cerca de 437 horas de desenvolvimento por ciclo de release. É muito tempo gasto só para continuar no mesmo lugar.

Esse número pede uma leitura com calma. A FOSS Post explica que ele sai da multiplicação de duas médias: 11,6 forks por organização e 37,6 horas por fork a cada ciclo. Como a mediana de forks é menor, as 437 horas descrevem melhor uma organização com mais forks do que o normal. E as horas são estimativas dos próprios respondentes, não medições de ferramenta.

Ainda assim, a ordem de grandeza conta uma história clara. Cada fork guardado em casa é um pequeno compromisso que se renova a cada versão nova do projeto original.

Aí entra a parte que me fez pensar no uso de IA. Se o agente facilita adotar uma biblioteca, ele também facilita mexer nela por dentro. Um ajuste rápido gerado em minutos pode virar uma cópia particular que alguém vai carregar por anos.

## Conhecer o que a gente usa

Tem mais um dado do relatório que conversa com isso. Só 18% das organizações dizem conhecer totalmente os componentes de código aberto que estão dentro dos seus produtos. Mesmo assim, 64% mudaram o investimento em gestão de dependências por causa de regras como o Cyber Resilience Act, a lei europeia de segurança para produtos com software.

Ou seja, a gente está usando mais peças de fora, com mais velocidade, e nem sempre sabe direito quais são elas. Com a IA sugerindo bibliotecas o tempo todo, essa lista cresce sem ninguém perceber.

Eu acho que a resposta passa por duas atitudes simples:

- **Contribuir de volta.** Quando o ajuste serve para mais gente, mandar a mudança para o projeto original tira o fork do seu colo. O relatório diz que 59% de quem contribui vê os mantenedores responderem mais rápido a seus problemas de segurança e bugs.
- **Saber o que entra no projeto.** Antes de aceitar a biblioteca que o agente trouxe, vale olhar quem mantém, se o projeto está ativo e como ela vai ser atualizada.

E a própria IA ajuda aqui. Segundo a pesquisa, 65% das organizações dizem que ela facilitou contribuir com projetos abertos. O mesmo agente que sugeriu a biblioteca pode ajudar a preparar o *pull request* com a correção, escrever o teste e explicar a mudança para o mantenedor.

## O tamanho certo da pesquisa

Antes de tratar tudo isso como retrato fiel do mercado, vale colocar a pesquisa no tamanho certo. São 868 respostas, coletadas entre junho e agosto de 2026, numa amostra que não é aleatória. Os próprios autores dizem que ela provavelmente pende para organizações que já se importam com código aberto.

Também tem a questão de quem publica. A Linux Foundation promove o código aberto e a contribuição de volta aos projetos, então tem interesse na conclusão de que contribuir compensa. Isso não invalida os números, mas pede leitura atenta. E o fato de os times usarem mais código aberto depois da chegada da IA não prova, sozinho, que a IA causou esse aumento.

Mesmo com esses limites, o recado me parece útil para qualquer time que programa com agentes.

## Usar melhor o que já é de todos

Eu incentivo usar a IA para achar e adotar boas bibliotecas abertas. É um dos ganhos mais concretos que ela trouxe para o dia a dia de quem constrói software.

Só que o código aberto funciona porque alguém, em algum lugar, cuida dele. Quando a gente pega a peça, ajusta por dentro e guarda a cópia em casa, a economia de hoje vira trabalho repetido a cada release. Quando manda o ajuste de volta, o próximo time, e o nosso próprio time daqui a seis meses, já recebe a correção pronta.
