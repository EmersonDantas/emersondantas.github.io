---
title: "Sua própria biblioteca com IA offline: o que o Project NOMAD torna real"
date: 2026-12-18
description: "Quando a nuvem cai, quanto da nossa memória cai junto? O Project NOMAD junta Wikipedia, manuais, mapas e seus documentos com IA local e RAG — um retrato concreto do que já cabe na sua máquina."
tags:
  - tecnologia
translation: posts/your-own-offline-ai-library-project-nomad
sources:
  - title: "Se prepare para ficar offline"
    by: "Atila Iamarino, YouTube, 2026"
    url: https://youtu.be/roBT2QJt7eY
  - title: "Project NOMAD"
    by: "Crosstalk Solutions"
    url: https://www.projectnomad.us
  - title: "Why I Built Project NOMAD"
    by: "Crosstalk Solutions"
    url: https://www.projectnomad.us/story
  - title: "project-nomad"
    by: "Crosstalk Solutions, GitHub"
    url: https://github.com/Crosstalk-Solutions/project-nomad
  - title: "project-nomad: release notes"
    by: "Crosstalk Solutions, GitHub"
    url: https://github.com/Crosstalk-Solutions/project-nomad/blob/main/admin/docs/release-notes.md
  - title: "llama.cpp"
    by: "ggml-org, GitHub"
    url: https://github.com/ggml-org/llama.cpp
  - title: "GGUF"
    by: "ggml-org, GitHub"
    url: https://github.com/ggml-org/ggml/blob/master/docs/gguf.md
  - title: "Which Quantization Should I Use? A Unified Evaluation of llama.cpp Quantization on Llama-3.1-8B-Instruct"
    by: "Uygar Kurt, 2026"
    url: https://arxiv.org/abs/2601.14277
  - title: "Contextual retrieval in AI systems"
    by: "Anthropic, 2024"
    url: https://www.anthropic.com/news/contextual-retrieval
  - title: "Lost in the Middle: How Language Models Use Long Contexts"
    by: "Nelson F. Liu et al., 2023"
    url: https://arxiv.org/abs/2307.03172
---

Em 11 de dezembro de 2026, Atila Iamarino publicou o vídeo [Se prepare para ficar offline](https://youtu.be/roBT2QJt7eY). Ele fala das panes de serviços de novembro, e de uma dependência que a gente carrega sem perceber: o quanto a rotina está pendurada em infraestrutura crítica, muitas vezes cuidada por equipes pequenas. Quando esse pedaço sai do ar, leva muita coisa junto.

O vídeo não fala do Project NOMAD, nem de IA local, nem de RAG. A ponte é minha. O que ele acendeu foi uma pergunta bem humana: quanto da nossa memória, e do jeito de raciocinar com ela, hoje depende de a nuvem estar de pé? A receita, o mapa, o manual, o verbete que a gente ia abrir daqui a pouco. Não é só um aplicativo que some. É o acesso ao que as pessoas já escreveram.

## Uma biblioteca que mora em casa

A resposta mais concreta que eu conheço para essa pergunta tem nome, história e código. O [Project NOMAD](https://www.projectnomad.us), *Node for Offline Maps, Archives, and Data*, é aberto sob a licença Apache 2.0 no [GitHub](https://github.com/Crosstalk-Solutions/project-nomad). Chris Sherwood, da Crosstalk Solutions, começou o projeto em 2025. O repositório já passou de 45 mil estrelas. Para mim, o número diz que muita gente reconheceu a mesma falta.

Na página [Why I Built Project NOMAD](https://www.projectnomad.us/story), ele conta de onde a ideia veio. Parte nasceu do trabalho com o Information Technology Disaster Resource Center, o ITDRC, em situações em que a rede tinha acabado de falhar. Parte nasceu de uma confissão honesta: ele próprio tinha ficado dependente da internet e, cada vez mais, dos grandes modelos de linguagem. Queria um jeito de amortecer essa perda, qualquer que fosse o motivo.

O que o frustrava nas soluções antigas era simples. Depois que você comprava uma biblioteca offline, ela ficava congelada no tempo. Um retrato, e acabou. Ele quis o contrário: um acervo que se mantém atualizado até o exato instante em que a conexão cai, para a cópia que fica com você ser a mais recente que deu para guardar.

O que me emociona, lendo o projeto, é como isso vira uma coisa de usar. Uma interface web simples, em contêineres Docker, no seu próprio computador. Sem telemetria. Sem sair da rede da casa. Aí dentro entra a Wikipedia em inglês, das edições menores, só com o texto, até a completa com imagens, de cerca de 125 GB. Entram mapas offline, com dados do OpenStreetMap servidos pelo ProtoMaps. Entram cursos da Khan Academy, pelo Kolibri. Entram referências médicas e manuais práticos, como os arquivos do iFixit, que o projeto chega a indexar. E entram os seus PDFs, os documentos que só existem na sua mesa.

A frase dele, na mesma página, descreve o salto com uma clareza que eu não trocaria por uma ficha. Ter uma cópia da Wikipedia é uma coisa. Ter um assistente que raciocina sobre esse conteúdo e puxa o que importa para a sua situação é outro patamar. No NOMAD, esse assistente é opcional, e é local. Pode ser o Ollama, ou um servidor compatível, como o `llama.cpp`. A busca é RAG, via Qdrant, e o índice cobre tanto os seus documentos quanto as bibliotecas offline. A resposta cita a fonte. Você abre a página e confere. A biblioteca continua sendo a biblioteca.

## Conversar com o que já está no disco

Durante muito tempo, guardar a Wikipedia em casa era sinônimo de um arquivo enorme e mudo. O que tornou a outra cena possível foi poder conversar com esse arquivo sem mandar a pergunta para fora.

Os modelos de pesos abertos ficaram mais enxutos. O [llama.cpp](https://github.com/ggml-org/llama.cpp) tornou a inferência viável com pouca cerimônia, e o formato [GGUF](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md) junta o modelo quantizado num arquivo só. A quantização intermediária, na faixa de 4 a 5 bits, encolhe o modelo em cerca de 65% a 70% e preserva quase toda a capacidade de raciocínio. O preprint de Uygar Kurt, [Which Quantization Should I Use?](https://arxiv.org/abs/2601.14277), de janeiro de 2026, mede isso num único modelo, num servidor grande. O que eu levo para a mesa de casa cabe numa frase: comprimir demais, até os 3 bits mais agressivos, já cobra o preço quando o modelo precisa pensar em passos.

A parte que eu acho bonita vem em seguida. Jogar milhões de páginas num disco cria um arquivo morto. O RAG é o que transforma esse disco numa biblioteca viva, com a qual dá para conversar. Se o acervo cabe inteiro no contexto, menos de 200 mil tokens, cerca de 500 páginas, nem precisa de busca: ele vai direto no prompt. Quando cresce, o cuidado é de quem organiza uma estante de verdade. O trecho não pode chegar órfão, sem o assunto e sem a época. Buscar por sentido e buscar pela palavra exata se completam, como mostrou a [nota da Anthropic sobre Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval), de 2024, escrita pela própria fornecedora do modelo que gera esse contexto. E o trecho mais útil precisa ficar onde o modelo presta atenção, no começo ou no fim, não perdido no meio, que é o desenho de [Lost in the Middle](https://arxiv.org/abs/2307.03172), de 2023, com os modelos daquele ano.

O NOMAD trata esse cuidado como rotina, não como tese. Nas [notas de versão](https://github.com/Crosstalk-Solutions/project-nomad/blob/main/admin/docs/release-notes.md) aparece um piso de relevância, para a busca poder recusar um trecho frouxo; a citação do documento e da data debaixo da resposta; e uma correção para o assistente parar de dizer que não achou contexto quando o contexto já estava ali.

## O que fica na sua mesa

Tem um preço de preparação, e o projeto fica mais honesto por causa dele. É preciso baixar e arrumar tudo antes da queda, e é preciso energia: o computador e a rede da casa continuam precisando de luz. A biblioteca em si abre num PC modesto. O assistente local pede hardware à altura do modelo. Um modelo pequeno já conversa. Um modelo na casa dos 8 bilhões de parâmetros, mais ágil, pede mais memória e anda melhor com uma GPU. A interface, e a maior parte do que vem pronto, ainda está em inglês. E não há login. O NOMAD foi feito para viver protegido na sua rede local, não aberto na internet.

Quando eu junto o vídeo do Atila e a história do Chris, o que resta não é um plano de emergência. É uma direção. Sair de um serviço distante e opaco, e chegar a uma ferramenta pessoal, transparente, sob o nosso controle. Uma cópia da memória comum, atualizada até o último instante em que a rede existia, com um assistente que aponta a página de onde tirou a frase. Isso já cabe na máquina que está na sua mesa.
