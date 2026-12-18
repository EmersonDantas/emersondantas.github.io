---
title: Quando a conexão cai, IA local resolve o acesso — não a resposta
date: 2026-12-18
description: "O alerta para ficar offline convida a trazer modelo e base de conhecimento para a própria máquina. Só que acesso offline e resposta confiável são problemas diferentes."
tags:
  - tecnologia
---

Em 11 de dezembro de 2026, Atila Iamarino publicou o vídeo [Se prepare para ficar offline](https://youtu.be/roBT2QJt7eY). O tema são panes de serviços em novembro de 2026 e a dependência de infraestrutura crítica mantida por equipes pequenas ou por uma única empresa. Quando esses serviços saem do ar, levam muita coisa junto.

O vídeo não trata de IA local, de quantização nem de RAG — a geração de resposta apoiada em trechos recuperados de uma base. Não atribuo ao Atila nenhuma posição sobre rodar modelo na própria máquina. A ligação é a minha leitura: o alerta para ficar offline me leva a separar dois problemas que a conversa recente cola um no outro. O primeiro é o acesso — modelo e base de conhecimento disponíveis quando a rede cai, com controle sobre onde os dados ficam. O segundo é a qualidade da resposta. Resolver o primeiro não responde o segundo.

## O formato pesa tanto quanto o número de bits

O [llama.cpp](https://github.com/ggml-org/llama.cpp), construído sobre o `ggml`, declara o objetivo de viabilizar inferência de modelos de linguagem com configuração mínima, numa ampla gama de hardware, localmente e na nuvem. O formato [GGUF](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md) sucede formatos anteriores. Foi pensado como arquivo único, autocontido e compatível com `mmap`, reunindo o que é preciso para carregar um modelo quantizado. Quantizar reduz a precisão dos pesos. O arquivo encolhe. A pergunta é onde a compressão deixa de ser neutra.

O preprint de Uygar Kurt, [Which Quantization Should I Use?](https://arxiv.org/abs/2601.14277) (arXiv:2601.14277, janeiro de 2026), mede esse *trade-off* num recorte que precisa ser dito antes dos números. É um preprint de autor único e de escopo restrito. Avalia um único checkpoint, o `Llama-3.1-8B-Instruct`, em 13 configurações de 3 a 8 bits mais FP16, no `llama.cpp`, num servidor com dois Intel Xeon Platinum 8488C. Não projeto os tempos de inferência desse servidor Xeon para um notebook comum. Uso o estudo pelo que ele de fato compara: tamanho do arquivo e desempenho nas tarefas.

Em relação ao FP16, de cerca de 14,96 GiB, formatos intermediários de 4 e 5 bits reduziram o arquivo em torno de 65% a 71%. `Q4_K_M` caiu 69,41%, `Q4_K_S` 70,83% e `Q5_0` 65,19%. A média dos cinco benchmarks ficou perto da linha de base: FP16 em 69,47, `Q4_K_M` em 69,15 e `Q5_0` em 69,92.

O 3 bits mais agressivo não é um degrau da mesma curva. `Q3_K_S`, com redução de 77,23%, derrubou a média para 65,49. No GSM8K, que exige raciocínio em vários passos, a queda é clara: de 77,63 em FP16 para 68,31, contra 77,41 em `Q4_K_M`. O formato — como os pesos são agrupados e como a escala é guardada — pesa tanto quanto a largura nominal em bits. Comprimir demais cobra a conta justamente no raciocínio.

Registro ainda uma ressalva que o preprint, por desenho, não mede. Modelos menores, do porte que uma máquina local costuma comportar, tendem a ter capacidade diferente da dos modelos grandes servidos na nuvem. Essa distância não está quantificada aqui. Uma média estável num modelo de 8 bilhões de parâmetros, em 4 bits, descreve esse modelo, e não um modelo grande na nuvem.

## O corte do documento apaga o fato

Ter o modelo na máquina não traz a base. O conhecimento que se quer consultar também precisa estar local, e precisa ser encontrado. A nota da Anthropic, [Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval), de setembro de 2024, é publicação de fornecedor: a empresa vende o modelo usado para gerar o contexto de cada trecho. Leio os percentuais como resultado de quem tem interesse no método, não como avaliação independente.

O primeiro critério prático dispensa índice. Se a base inteira tem menos de 200 mil tokens, cerca de 500 páginas, ela pode ir direto no prompt. Nesse tamanho, RAG nem é necessário.

Quando a base cresce, o pipeline clássico divide os documentos em trechos (*chunks*) de poucas centenas de tokens. O próprio *chunking* frequentemente destrói contexto. Um trecho que diz que a receita cresceu 3%, sem dizer qual empresa nem qual período, não é um fato recuperável. É um fragmento.

Busca apenas por embeddings tende a perder correspondências exatas, como códigos de erro ou identificadores. No relato, embeddings contextuais reduziram a taxa de falha de recuperação no top-20 em 35%, de 5,7% para 3,7%. Com BM25 contextual, a redução chegou a 49%, de 5,7% para 2,9%. Com *reranking*, chegou a 67%, de 5,7% para 1,9%. O *reranking* acrescenta latência, porque entra como passo extra na consulta. E a arquitetura precisa manter o índice atualizado conforme a base muda. Um índice atrasado devolve o acervo que a máquina ainda tem, não o que a pessoa acredita estar consultando.

Mesmo quando o recuperador traz o trecho certo, a posição importa. Liu e colegas, em [Lost in the Middle](https://arxiv.org/abs/2307.03172) (arXiv:2307.03172, 2023), descreveram uma curva em U: o desempenho é mais alto no início e no fim do contexto e mais baixo no meio. O estudo avaliou modelos de 2023, não os modelos locais atuais. No teste com 20 documentos no GPT-3.5-Turbo, a acurácia foi de 75,8% quando a resposta estava no primeiro documento, de 53,8% no meio e de 63,2% no último. Aumentar de 20 para 50 documentos recuperados, no cenário aberto em que o modelo responde a partir deles, trouxe ganho marginal da ordem de 1% a 1,5%. Empilhar mais trechos no prompt não resolve sozinho.

## O que medir antes de confiar na base local

O que a execução local pode garantir é acesso: disponibilidade offline e controle sobre onde os dados ficam. Isso vale para o tipo de dependência que o vídeo descreve: serviços que somem porque a infraestrutura crítica de que dependem é estreita. Acesso, aqui, ainda não é qualidade de resposta.

Condensar e explorar conhecimento localmente é um problema de arquitetura de recuperação e de *trade-off* de quantização. A conta continua aberta depois que o hardware existe e o modelo já foi baixado. Antes de tratar uma base local como fonte, eu mediria quatro coisas na tarefa real, não numa demonstração curta.

A primeira é o efeito da quantização nessa tarefa, e não só a média de testes alheios. A segunda é se a base ainda cabe no prompt ou se o corte está apagando o sujeito e o período de cada fato. A terceira é se a busca devolve identificadores literais, e não apenas vizinhança semântica. A quarta é se o trecho certo, uma vez recuperado, permanece numa posição em que o modelo o usa, ou some no meio de um contexto longo.

Sem essas medidas, o offline sustenta a continuidade do acesso. A qualidade da resposta continua sendo outra conta.
