---
title: "O PostgreSQL 18 corrige um índice na ordem \"errada\"? Só em parte"
date: 2026-12-23
description: "O skip scan do PostgreSQL 18 transforma consultas lentas em milissegundos, mas só quando a cardinalidade e o filtro cooperam. A ordem das colunas no índice composto continua decidindo o plano."
tags: [tecnologia]
---

Quem já desenhou um índice composto no PostgreSQL conhece a regra antiga: se a consulta não restringe a primeira coluna, o planejador costuma ignorar o índice. O PostgreSQL 18, lançado em 25 de setembro de 2025, mudou essa regra em parte. As [notas de lançamento da versão 18.0](https://www.postgresql.org/docs/release/18.0/) registram o suporte a *skip scan* em índices B-tree multicoluna, implementação de Peter Geoghegan, para os casos em que não há restrição nas primeiras colunas indexadas.

Eu li isso e fiquei com a pergunta prática: um índice na ordem "errada" passou a servir? Um texto publicado neste mês ajuda a responder com medição. Em [Postgres 18 Skip Scan Turns 393 Ms Into 2.4 Ms for One Column Order Only](https://hackernoon.com/postgres-18-skip-scan-turns-393-ms-into-24-ms-for-one-column-order-only), Anatolii Zhadan, em 1º de dezembro de 2026, compara cinco consultas nas duas ordens de um índice de duas colunas. O SQL e os números estão no [repositório da pesquisa](https://github.com/ImmuneFOMO/research/tree/main/postgres/slow-postgres/04-composite-index-order). A resposta curta: o 18 corrige um caso importante. A ordem das colunas continua decidindo o plano.

## O laboratório, com a ressalva na frente

O teste usa 10 milhões de pedidos, PostgreSQL 17.7 e 18.7, dados em memória e mediana de 35 execuções. É um benchmark sintético, rodado num laptop. O próprio autor aponta que os planos de execução e a contagem de páginas lidas são o sinal mais confiável do que os milissegundos absolutos em disco de produção. Eu trato os números assim: o tempo mostra a ordem de grandeza; o plano mostra o mecanismo.

Os dois índices comparados são `(status, created_at)` e `(created_at, status)`. Um B-tree composto fica ordenado pela primeira coluna e, só dentro de cada valor dela, pela segunda. A ordem decide onde a busca começa.

## Cinco consultas, duas ordens

![Gráfico com cinco consultas e duas ordens de coluna no PostgreSQL 18: (status, created_at) e (created_at, status), com o tempo em milissegundos e o plano de cada célula](images/postgresql-18-skip-scan.png)

*Comparação de cinco consultas nas duas ordens de coluna no PostgreSQL 18. Gráfico: Anatolii Zhadan / HackerNoon.*

O gráfico resume o ponto. Três consultas ficam rápidas nas duas ordens. Duas células pretas marcam o plano que leu todas as páginas da tabela, e cada ordem de coluna deixa uma consulta diferente nesse estado.

## O caso em que o 18 realmente salva

A consulta de um dia, sem filtro na primeira coluna do índice `(status, created_at)`, é o exemplo que dá nome ao artigo do HackerNoon. No 17.7 o planejador ignorou o índice e leu a tabela inteira, em 393 ms. No 18.7 o mesmo índice respondeu em 2,4 ms com *skip scan*, em 7 buscas no índice.

Sem restrição em `status`, o 18 percorre o índice uma vez para cada valor da primeira coluna, aplicando o filtro de data dentro de cada fatia. Com quatro status, o plano mostrou 7 buscas. O `EXPLAIN` avisa que essa contagem nem sempre bate um a um com o número de valores distintos; o sinal útil é ver `Index Searches` acima de 1.

Antes do 18, a saída comum era criar um segundo índice só para as consultas que começam pela data. O *skip scan* reduz essa necessidade quando a primeira coluna tem poucos valores distintos.

## A outra ordem ficou de fora

Contar pedidos pendentes com o índice `(created_at, status)` continua lendo a tabela inteira no 18: 295 ms, contra 6,6 ms com as colunas trocadas. A primeira coluna, `created_at`, tem um valor distinto por pedido, dez milhões no total. Pular de timestamp em timestamp custa mais do que ler a tabela.

O 18 amplia o uso do índice composto. A ordem das colunas segue sendo uma decisão de desenho.

## Igualdade primeiro, intervalo depois

Mesmo quando as duas ordens usam o índice, o trabalho muda. Pedidos com falha nos últimos 7 dias, 4.031 linhas: `(status, created_at)` leu 19 páginas de índice; `(created_at, status)` leu 787 páginas.

A regra prática vale no 17 e no 18. Coluna filtrada por igualdade vem primeiro. Coluna de intervalo, como a data, vem depois. A igualdade agrupa as entradas que interessam. O intervalo espalha a leitura por tudo o que está entre as duas pontas. Colocar na frente a coluna mais seletiva, neste caso `created_at`, parece intuitivo e sai caro: as duas condições retêm pouco, e só a igualdade define um bloco contínuo no índice.

## O planejador tem um teto

O planejador só escolhe *skip scan* enquanto a estimativa de valores distintos da primeira coluna fica abaixo do número de páginas do índice. No teste, o índice tinha 38.506 páginas. Com 20.000 valores distintos houve *skip scan*, em 33 ms. Com 50.000, o planejador voltou para a leitura sequencial da tabela.

O corte vem do modelo de custo. Cada valor distinto custa mais uma descida da raiz até a folha. Quando essa conta passa do tamanho do índice, o planejador deixa de contar com o salto e precifica uma varredura do índice inteiro, que neste laboratório perde para a leitura sequencial. Sem estatística na coluna, ele nem tenta o salto.

Na prática, eu olharia `n_distinct` em `pg_stats` e `relpages` em `pg_class` antes de decidir se o 18 dispensa um índice extra. Cardinalidade bem abaixo do número de páginas indica que o *skip scan* pode cobrir a consulta que omite a primeira coluna. Cardinalidade acima disso devolve o mando à ordem antiga.

## ORDER BY com LIMIT ainda cobra a ordem

Uma lista `IN` na primeira coluna ainda atrapalha `ORDER BY ... LIMIT`. Os 50 pedidos mais recentes com falha ou pendentes levaram 357 ms em `(status, created_at)` no 18, contra 0,8 ms em `(created_at, status)`.

O índice por status guarda dois grupos, cada um ordenado por data por conta própria. O PostgreSQL deixa esses grupos separados. No teste, ele coletou os pedidos com um *bitmap scan* sobre a tabela e depois ordenou para ficar com 50. O índice por data caminhou o tempo de trás para frente e parou cedo. Para essa consulta, a coluna de ordenação precisa vir logo depois das igualdades, e um `IN` na coluna líder quebra a ordem do mesmo jeito que um intervalo.

## O que eu levo para o próximo índice

O PostgreSQL 18 corrige um índice na ordem "errada" quando a primeira coluna tem poucos valores distintos e a consulta filtra uma coluna posterior. Nesse recorte, 393 ms viram 2,4 ms. Fora dele, a ordem das colunas continua decidindo se o plano lê 19 páginas ou a tabela inteira.

Eu continuo desenhando o índice a partir da consulta: igualdade primeiro, intervalo ou ordenação em seguida. No 18, antes de criar um segundo índice para consultas que omitem a primeira coluna, eu confiro a cardinalidade e o plano. O *skip scan* é um ganho real, com um recorte claro: cardinalidade baixa na primeira coluna e filtro útil nas seguintes.
