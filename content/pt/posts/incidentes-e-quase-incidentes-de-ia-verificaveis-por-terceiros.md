---
title: O que a engenharia pode tirar da disputa judicial sobre incidentes de IA
date: 2026-12-17
description: "Na ação de quatro estados americanos contra empresas de IA, o pedido de pausa usa um critério vago, mas divulgar incidentes e quase-incidentes toca um problema concreto de engenharia."
tags:
  - tecnologia
linkedin: https://www.linkedin.com/feed/update/urn:li:share:7539441911317594113
translation: posts/what-engineering-can-take-from-the-ai-incident-lawsuit
sources:
  - title: "Comunicado oficial sobre a ação"
    by: "Procurador-Geral de Rhode Island, 2026"
    url: https://riag.ri.gov/press-releases/attorney-general-neronha-bipartisan-coalition-sue-ai-companies-seeking-independent
  - title: "New Mexico AG sues major AI companies over rogue agent risks"
    by: "Albuquerque Journal, 2026"
    url: https://www.abqjournal.com/business/new-mexico-sues-leading-ai-companies-over-catastrophic-risks-posed-by-rogue-agents/3181916
---

Em 16 de dezembro de 2026, procuradores-gerais de quatro estados americanos — Rhode Island, Kentucky, Novo México e New Hampshire — entraram com uma ação federal na Corte Distrital dos EUA para o Distrito de Rhode Island. A petição nomeia entidades ligadas a Alphabet, Anthropic, Google, OpenAI, Meta e SpaceX, além de empresas chinesas como Alibaba, DeepSeek, Moonshot AI e Z.ai. É uma ação em andamento, num tema politizado nos Estados Unidos. As alegações ainda serão julgadas. Não as trato como fatos decididos, nem tomo partido sobre o acerto jurídico do pedido.

Segundo o [comunicado oficial do Procurador-Geral de Rhode Island](https://riag.ri.gov/press-releases/attorney-general-neronha-bipartisan-coalition-sue-ai-companies-seeking-independent), os estados pedem, entre outras medidas, que o treino e o lançamento de novas IAs de alto risco sejam interrompidos até que as empresas demonstrem, com verificação independente, que os modelos são "razoavelmente seguros" (*reasonably safe*). Pedem também a divulgação de incidentes de segurança e de quase-incidentes (*near misses*) a auditores independentes e ao público. O comunicado informa que a ação não busca multas financeiras nem restrição à IA comercial de uso comum.

Os dois pedidos não têm a mesma concretude. A pausa depende de um critério que o comunicado não define: o que conta como "razoavelmente seguro". Sem limiar de capacidades, cenários, evidência e verificador, a expressão permanece aberta. Registrar incidentes e quase-incidentes é mais concreto: anotar o que falhou, o que quase falhou e qual barreira segurou o impacto, antes que o desvio vire rotina silenciosa.

Em resposta ao [Albuquerque Journal](https://www.abqjournal.com/business/new-mexico-sues-leading-ai-companies-over-catastrophic-risks-posed-by-rogue-agents/3181916), um porta-voz da Anthropic afirmou concordar que a IA precisa de supervisão, mas discordar de parte das alegações da ação. Disse que a empresa testa modelos quanto a capacidades perigosas antes do lançamento, publica o que encontra e conta com avaliadores independentes. Nenhuma das outras rés respondeu aos contatos do jornal naquele dia. Registro a fala como posição da empresa naquele momento, não como conclusão sobre o mérito do caso.

## Por que o registro funciona dentro de casa

Um *postmortem* sem caça às bruxas (*blameless postmortem*) descreve o sistema em vez de escolher um culpado. Punir a franqueza esvazia o relato seguinte. Quando o erro entra como dado, o time nomeia o sinal que faltou, a suposição que não se sustentou e a barreira que segurou o efeito, ou a que deveria ter segurado.

O quase-incidente ensina pelo mesmo caminho. Num *near miss*, o dano não chega porque uma barreira interrompe a cadeia: um teste, um limite de ferramenta, um alarme ou uma revisão humana. Fora do registro, a barreira parece dispensável, o desvio vira exceção aceita e a exceção vira rotina.

## O que muda quando o registro sai da empresa

O pedido desloca esse hábito para auditores independentes e, em alguma medida, para o público. Sem taxonomia estável, "incidente" e "quase-incidente" viram rótulos que cada organização preenche à sua maneira.

O primeiro corte é o limiar. Avaliação pré-lançamento produz falhas de propósito. Achar comportamento indesejado num teste de capacidades perigosas ainda não é incidente de um sistema exposto a usuários ou a ferramentas com efeito fora do laboratório. O contexto é o que separa os casos: uso real, ação com consequência, barreira acionada ou ausente, e desvio fora do limite que o time declarou aceitável.

O segundo corte é a reprodutibilidade. Dizer que o modelo "se comportou de forma insegura" não torna o caso verificável. Para um auditor ou outro time, o mínimo é a versão do modelo, as ferramentas e permissões daquele momento, os rastros da execução e o ambiente de teste ou de produção. Sem isso, sobra texto institucional, completo na forma e vazio de evidência. Leio o requisito como o de um defeito reproduzível: se ninguém refaz o caminho, o relato não sustenta uma conclusão.

O terceiro corte junta transparência, risco de abuso, segredo industrial e o efeito inibidor do risco jurídico. Publicar uma falha explorável antes da mitigação pode entregar um caminho a quem queira abusar do sistema. Abrir pesos, dados ou a contenção pode expor segredo industrial. Se o texto franco puder virar prova contra quem escreveu, o registro encolhe: menos hipótese, menos incerteza, menos quase-incidente, com o argumento de que ainda não houve dano. Aprendizado interno e exposição externa pedem redação e prazo separados.

## O que um time pode estruturar desde já

O desfecho dessa ação ainda não existe. Independentemente dele, uma equipe que coloca modelos e agentes em produção já pode registrar incidentes e quase-incidentes com disciplina. Na minha leitura, três classes ficam de fora dos chamados formais e são as que mais ensinam.

- **Falhas silenciosas.** A saída vem errada, incompleta ou inventada, sem alarme. Quem usa o resultado, ou o passo seguinte, absorve o erro, e a detecção tardia não entra em contagem nenhuma.
- **Desvios de permissão de ferramentas.** O agente tenta ler, escrever, enviar ou executar além da tarefa, e uma política bloqueia a ação. O bloqueio é a barreira. Sem o quase-incidente anotado, a política parece nunca ter sido pressionada pelo uso real.
- **Intervenções humanas que evitaram dano.** Alguém recusou uma ação ou interrompeu o fluxo antes do efeito. Sem o registro, os sinais que a pessoa usou se perdem.

A ficha é curta: data, versão do modelo, ferramentas habilitadas, contexto sem dado sensível, o que foi observado, a barreira que segurou ou faltou, o impacto real ou evitado e a mudança decidida. Ela pode permanecer interna e ser verificável, se outra pessoa, ou um auditor, reconstruir o caso meses depois. Prestar contas para fora, então, seleciona registros que já nasceram com evidência.

## Aprendizado que um terceiro consegue examinar

A pausa pedida permanece, no comunicado, sem definição operacional do que seria "razoavelmente seguro". A pergunta de engenharia tem contorno: como transformar incidente e quase-incidente em aprendizado que um terceiro consiga examinar, sem texto vago e sem manual de abuso.

Na minha leitura, a resposta está nos artefatos — taxonomia, limiar, evidência mínima — e numa separação entre o que o time escreve para aprender e o que pode mostrar a um terceiro, sem perder a franqueza interna.
