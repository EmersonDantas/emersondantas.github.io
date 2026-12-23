---
title: "O PostgreSQL 18 corrige um índice na ordem \"errada\"? Só em parte"
date: 2026-12-23
description: "O skip scan do PostgreSQL 18 deixa uma consulta lenta em milissegundos, mas só quando a primeira coluna tem poucos valores diferentes e o filtro ajuda. A ordem das colunas no índice composto continua decidindo o plano."
tags: [tecnologia]
---

Você pede ao banco só os pedidos de um dia. Sem filtrar status. O índice da tabela está em `(status, created_at)`, com o status na frente. Parece um detalhe de ordem.

No PostgreSQL 17.7, essa consulta leu a tabela inteira e levou 393 ms. No 18.7, o mesmo índice respondeu em 2,4 ms. Eu parei nesse salto. A pergunta que ficou foi simples: o índice na ordem "errada" passou a servir?

As [notas de lançamento do PostgreSQL 18.0](https://www.postgresql.org/docs/release/18.0/), de 25 de setembro de 2025, registram o *skip scan* em índices B-tree de várias colunas. A implementação é de Peter Geoghegan. Dá para usar o índice mesmo quando a consulta não restringe as primeiras colunas.

Neste mês, Anatolii Zhadan mediu isso de ponta a ponta em [Postgres 18 Skip Scan Turns 393 Ms Into 2.4 Ms for One Column Order Only](https://hackernoon.com/postgres-18-skip-scan-turns-393-ms-into-24-ms-for-one-column-order-only), publicado em 1º de dezembro de 2026. O SQL e os números estão no [repositório da pesquisa](https://github.com/ImmuneFOMO/research/tree/main/postgres/slow-postgres/04-composite-index-order).

O 18 corrige um caso importante. A ordem das colunas continua decidindo o plano.

## O teste, com o pé no chão

O laboratório tem 10 milhões de pedidos. Rodou no PostgreSQL 17.7 e no 18.7, com os dados em memória. Cada tempo é a mediana de 35 execuções.

É um benchmark sintético, feito num laptop. O próprio autor avisa que os planos de execução e a contagem de páginas lidas dizem mais do que os milissegundos absolutos num disco de produção. Eu leio os números assim: o tempo mostra o tamanho do salto, e o plano mostra por que ele aconteceu.

Os dois índices do teste são `(status, created_at)` e `(created_at, status)`. Um índice B-tree de duas colunas fica ordenado pela primeira. A segunda só organiza o que empatou na primeira. Por isso a ordem decide onde a busca começa.

## Cinco consultas, duas ordens

![Gráfico com cinco consultas e duas ordens de coluna no PostgreSQL 18: (status, created_at) e (created_at, status), com o tempo em milissegundos e o plano de cada célula](images/postgresql-18-skip-scan.png)

*Comparação de cinco consultas nas duas ordens de coluna no PostgreSQL 18. Gráfico: Anatolii Zhadan / HackerNoon.*

Veja o gráfico. Três consultas ficam rápidas nas duas ordens. Duas células pretas marcam o plano que leu todas as páginas da tabela. E cada ordem de coluna deixa uma consulta diferente nesse estado.

## Quando o 18 salva o dia

Volte à consulta de um dia, sem filtro na primeira coluna de `(status, created_at)`. No 17.7, o planejador ignorou o índice e leu a tabela inteira: 393 ms. No 18.7, o mesmo índice respondeu em 2,4 ms, com *skip scan* e 7 buscas no índice.

O que o banco faz aí? Sem restrição em `status`, o 18 entra no índice uma vez para cada valor dessa coluna. É como se a consulta dissesse primeiro um status, depois o seguinte, e aplicasse o filtro de data dentro de cada fatia.

A tabela do teste tem quatro status. O plano mostrou 7 buscas.

O `EXPLAIN` avisa que essa conta nem sempre bate um a um com os valores distintos. O sinal útil é ver `Index Searches` acima de 1. Antes do 18, a saída comum era criar um segundo índice só para as consultas que começam pela data. O *skip scan* reduz essa necessidade quando a primeira coluna tem poucos valores diferentes.

## A outra ordem ficou lenta

Agora inverta o problema. Conte os pedidos pendentes usando só `(created_at, status)`. No 18, o banco continua lendo a tabela inteira: 295 ms. Com as colunas trocadas, a mesma conta cai para 6,6 ms.

Por que o *skip scan* não entra aqui? A primeira coluna, `created_at`, tem um valor diferente por pedido. São dez milhões. Pular de timestamp em timestamp sai mais caro do que ler a tabela.

O 18 amplia o uso do índice composto. Ainda assim, a ordem das colunas segue no centro do desenho.

## Igualdade na frente

Mesmo quando as duas ordens usam o índice, o trabalho muda. Pegue os pedidos com falha nos últimos 7 dias: 4.031 linhas. Com `(status, created_at)`, o banco leu 19 páginas de índice. Com `(created_at, status)`, leu 787.

A regra prática vale no 17 e no 18. Coluna filtrada por igualdade vem primeiro. Coluna de intervalo, como a data, vem depois.

A igualdade junta as entradas que interessam. O intervalo espalha a leitura por tudo o que está entre as duas pontas.

Colocar `created_at` na frente parece tentador, porque cada pedido tem uma data única. Só que as duas condições retêm pouco. E só a igualdade define um bloco contínuo no índice. Afinal, o tipo de filtro pesa mais do que a seletividade aparente da coluna.

## Quando pular deixa de compensar

O *skip scan* só entra quando a primeira coluna tem poucos valores diferentes. Se ela tem valores demais, pular de um para outro sai mais caro, e o banco volta a ler a tabela inteira.

No teste, o índice tinha 38.506 páginas. Com 20.000 valores distintos, houve *skip scan*, em 33 ms. Com 50.000, o planejador voltou para a leitura sequencial da tabela.

Cada valor distinto custa mais uma descida da raiz até a folha. Quando essa conta passa do tamanho do índice, o planejador deixa de contar com o salto. Sem estatística na coluna, ele nem tenta.

Na prática, eu olharia `n_distinct` em `pg_stats` e `relpages` em `pg_class` antes de decidir se o 18 dispensa um índice extra. O primeiro número estima quantos valores diferentes a coluna tem. O segundo diz quantas páginas o índice ocupa.

Se a coluna tem bem menos valores do que o índice tem páginas, o *skip scan* pode cobrir a consulta que omite essa coluna. Se tem mais, a ordem antiga volta a mandar.

## Os 50 mais recentes

Uma lista `IN` na primeira coluna ainda atrapalha `ORDER BY ... LIMIT`. Os 50 pedidos mais recentes com falha ou pendentes levaram 357 ms em `(status, created_at)` no 18. Em `(created_at, status)`, a mesma consulta levou 0,8 ms.

O índice por status guarda dois grupos, cada um ordenado por data por conta própria. O PostgreSQL deixa esses grupos separados. No teste, ele coletou os pedidos com um *bitmap scan* sobre a tabela e depois ordenou para ficar com 50. O índice por data caminhou o tempo de trás para frente e parou cedo.

Para essa consulta, a coluna de ordenação precisa vir logo depois das igualdades. E um `IN` na coluna da frente quebra a ordem do mesmo jeito que um intervalo. Aliás, é o mesmo tipo de armadilha: a gente pede as linhas já ordenadas, e o índice deixa de entregar essa ordem.

## O próximo índice

Volto à pergunta da abertura. O PostgreSQL 18 corrige um índice na ordem "errada"? Só quando a primeira coluna tem poucos valores diferentes e a consulta filtra uma coluna seguinte.

Nesse recorte, 393 ms viram 2,4 ms. Fora dele, a ordem das colunas continua decidindo se o plano lê 19 páginas ou a tabela inteira.

No próximo índice, eu continuo partindo da consulta: igualdade primeiro, intervalo ou ordenação em seguida. No 18, antes de criar um segundo índice para consultas que omitem a primeira coluna, eu confiro quantos valores diferentes essa coluna tem e olho o plano. O *skip scan* ajuda de verdade, desde que esse recorte esteja no lugar.
