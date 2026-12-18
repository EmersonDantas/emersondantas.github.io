---
title: Quando a rede cai, a IA local segura o acesso — e a base faz a resposta
date: 2026-12-18
description: "Trazer modelo e conhecimento para a própria máquina é um caminho real. Ele funciona melhor quando a compressão preserva o raciocínio e a base chega inteira até o modelo."
tags:
  - tecnologia
---

Em 11 de dezembro de 2026, Atila Iamarino publicou o vídeo [Se prepare para ficar offline](https://youtu.be/roBT2QJt7eY). O assunto são as panes de serviços de novembro de 2026 e uma dependência que já faz parte do dia a dia: infraestrutura crítica mantida por equipes pequenas, às vezes por uma empresa só. Quando esse pedaço sai do ar, leva muita coisa junto.

O vídeo não fala de IA local, de quantização nem de RAG, a geração de resposta apoiada em trechos buscados numa base. A ponte é minha. Preparar-se para ficar offline, para mim, é trazer o modelo e a base de conhecimento para a própria máquina: o acesso continua quando a rede cai, e fica claro onde os dados moram. A resposta em que dá para confiar pede o passo seguinte, e esse passo tem caminho.

## Comprimir sem perder o fio do raciocínio

Rodar um modelo fora de um serviço remoto já é prático. O [llama.cpp](https://github.com/ggml-org/llama.cpp), construído sobre o `ggml`, tem o objetivo declarado de viabilizar inferência de modelos de linguagem com configuração mínima, numa ampla gama de hardware, localmente e na nuvem. O formato [GGUF](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md) sucede os formatos anteriores: um arquivo só, autocontido, compatível com `mmap`, com tudo o que é preciso para carregar um modelo quantizado. Quantizar é guardar os pesos com menos precisão. O arquivo encolhe, e o modelo cabe na máquina.

Para escolher até onde comprimir, o preprint de Uygar Kurt, [Which Quantization Should I Use?](https://arxiv.org/abs/2601.14277) (arXiv:2601.14277, janeiro de 2026), ajuda a escolher, desde que eu lembre o recorte. É de um autor só e de escopo restrito: um único modelo, o `Llama-3.1-8B-Instruct`, em 13 configurações de 3 a 8 bits mais o FP16, no `llama.cpp`, num servidor com dois Intel Xeon Platinum 8488C. Não levo o tempo de resposta desse Xeon para um notebook. Levo o que ele compara de tamanho e de qualidade, que é o que ajuda a decidir.

Em relação ao FP16, de cerca de 14,96 GiB, os formatos intermediários de 4 e 5 bits reduziram o arquivo em torno de 65% a 71%: `Q4_K_M` em 69,41%, `Q4_K_S` em 70,83% e `Q5_0` em 65,19%. A média dos cinco testes ficou perto da linha de base: 69,47 no FP16, 69,15 no `Q4_K_M` e 69,92 no `Q5_0`. Quase a mesma qualidade, num arquivo bem mais leve. É um bom lugar para ficar.

O 3 bits mais agressivo já muda o quadro. O `Q3_K_S` reduziu 77,23% e a média caiu para 65,49. No GSM8K, que pede raciocínio em vários passos, foi de 77,63 no FP16 para 68,31, enquanto o `Q4_K_M` segurou 77,41. O rótulo de "3 bits" ou "4 bits" não decide sozinho. O formato, o jeito de agrupar os pesos e de guardar a escala, pesa tanto quanto a largura. Comprimir demais cobra a conta justamente quando o modelo precisa encadear um raciocínio.

Guardo também um limite que esse preprint não mede. Um modelo do porte que uma máquina local comporta tende a ter capacidade diferente da de um modelo grande na nuvem. Não há aqui um número para essa distância. A média de um modelo de 8 bilhões de parâmetros, em 4 bits, descreve esse modelo. Na tarefa que importa, o teste bom é o da própria tarefa.

## Uma base que o modelo consegue usar

O modelo na máquina é metade do caminho. A outra é o conhecimento que se quer consultar, também local, e fácil de achar. A nota da Anthropic, [Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval), de setembro de 2024, é publicação da fornecedora: a empresa vende o modelo usado para gerar o contexto de cada trecho. Leio os números como relato de quem propõe o método. O caminho descrito é o que faz uma base local funcionar melhor.

O primeiro critério é o mais simples, e muitas vezes o melhor. Se a base inteira tem menos de 200 mil tokens, cerca de 500 páginas, ela pode ir direto no prompt. Nesse tamanho, RAG nem é necessário.

Quando a base cresce, o pipeline clássico divide os documentos em trechos, os *chunks*, de poucas centenas de tokens. O corte, se for seco, apaga o contexto. "A receita cresceu 3%", sem dizer a empresa nem o período, não é um fato recuperável. É um fragmento, e a busca pode devolvê-lo para a pergunta errada. O que funciona é o trecho sair com o sujeito e o tempo ainda visíveis.

Busca só por significado, os embeddings, também perde o que é literal: código de erro, identificador, número de norma. No relato, embeddings contextuais reduziram a falha de recuperação entre os 20 primeiros trechos em 35%, de 5,7% para 3,7%. Com o BM25 contextual, a busca por palavras exatas, a redução chegou a 49%, de 5,7% para 2,9%. Com *reranking*, a 67%, de 5,7% para 1,9%. O *reranking* acrescenta uma espera na consulta, então entra quando a resposta precisa ser mais certeira do que imediata. E o índice precisa acompanhar a base. Se ele atrasa, a máquina responde com o acervo que ainda tem, não com o que acabou de mudar.

Achar o trecho certo ainda depende de onde ele senta no prompt. Liu e colegas, em [Lost in the Middle](https://arxiv.org/abs/2307.03172) (arXiv:2307.03172, 2023), descreveram uma curva em U: o desempenho é mais alto quando a informação está no começo ou no fim do contexto, e mais baixo quando fica no meio. O estudo olhou modelos de 2023, não os modelos locais de agora, e a lição segue útil. Com 20 documentos no GPT-3.5-Turbo, o acerto foi de 75,8% com a resposta no primeiro documento, 53,8% no meio e 63,2% no último. Aumentar de 20 para 50 documentos, num cenário aberto, ganhou pouco, da ordem de 1% a 1,5%. Empilhar trechos não resolve sozinho. O que ajuda é pôr o melhor onde o modelo olha.

## Como a base local passa a responder bem

O que a máquina local garante de saída é o acesso: o modelo abre sem a rede, e a base fica com quem a guarda. No tipo de dependência que o vídeo descreve, isso muda o dia. O serviço concentrado sai do ar, e o trabalho não precisa sair junto.

A resposta em que eu confiaria nasce dessas escolhas. Na quantização, um formato intermediário, conferido na tarefa real. Na base, o texto inteiro no prompt quando cabe; o corte que guarda empresa, período e identificador quando não cabe; busca por significado e por palavra exata; *reranking* quando a espera compensar; índice em dia; trecho certo no começo ou no fim.

Acesso e qualidade caminham juntos, cada um com a sua medida. O offline sustenta a continuidade. A confiança vem de olhar esses pontos na própria base, antes de tratá-la como fonte. É um trabalho pequeno de arquitetura, e é ele que põe a resposta à altura do acesso.
