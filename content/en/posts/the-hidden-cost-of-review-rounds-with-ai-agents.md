---
title: The hidden cost of review rounds with AI agents
date: 2026-12-17
description: "In a 13-day experiment with AI agents, PRs with one review took 51 minutes to merge; with two or more, 9h07. Why verifiable criteria beforehand matter."
tags:
  - technology
translation: posts/rodadas-de-revisao-com-agentes-e-criterios-antes-do-codigo
sources:
  - title: "Internal report on 56 pull requests, December 2 to 14, 2026"
    by: "aurum.rocks"
  - title: "The Influence of Non-technical Factors on Code Review"
    by: "Olga Baysal et al., WCRE 2013"
    url: https://cs.uwaterloo.ca/~rtholmes/papers/wcre_2013_baysal.pdf
  - title: "Wait For It: Determinants of Pull Request Evaluation Latency on GitHub"
    by: "Yue Yu et al., MSR 2015"
    url: https://yuyue.github.io/res/paper/msr2015.pdf
  - title: "Do Small Code Changes Merge Faster? A Multi-Language Empirical Investigation"
    by: "Gunnar Kudrjavets et al., MSR 2022"
    url: https://arxiv.org/abs/2203.05045
---

A pull request that comes back for a second review round costs more than one extra comment. In a 13-day internal experiment with AI agents, from December 2 to 14, 2026, the median time to merge was 51 minutes with a single round and 9h07 with two or more — 10.7 times longer. The cut is descriptive and does not isolate cause. Even so, it makes visible a cost that the speed of generating code tends to hide: each return concentrates waiting, failure, and rereading.

The experiment took place on aurum.rocks, a personal project I maintain with a team of AI agents. The report was written by an agent and measured 56 product pull requests that were merged with a review record.

## One round versus two or more

The 56 pull requests split by the number of review rounds.

With one round (N = 30), the median time to merge was 51 minutes, the median size was 392 lines, and there were 2 failures. The median token count in the review steps was 2.91 million.

With two or more rounds (N = 26), the median time to merge was 9h07 and the median size was 1,003 lines. The group recorded 103 runs and 18 failures. The median token count in the review steps reached 13.58 million, 4.7 times that of the one-round group.

## Size and time to merge

The same sample was cut by size, at the median of 578.5 lines. Below it, one review (21 cases) took 50 minutes to merge, and two or more (7 cases) took 8h51. Above it, one review (9 cases) took 58 minutes, and two or more (19 cases) took 9h32.

Within each band, the distance between one round and two or more remains on the order of hours. In this sample, size alone did not separate time to merge.

Size is still present in the sample. Work that comes back tends to bring larger diffs, and an extra round can be a symptom of risk, of a dependency, or of a poorly bounded contract. The cells of 7 and 9 cases are too small for a fine reading.

## Passing on the first try is another cut

One review (N = 30) is not the same as passing on the first try. They are distinct cuts.

On QA's first opinion, across the 56 pull requests, 40 passed and 16 came back. Among those merged, the 39 that passed on the first try had a median of 58 minutes and 484 lines. The 14 that came back had a median of 13h28 and 1,162 lines. Risk, repository, and dependencies vary together, so the time difference cannot be attributed entirely to the process.

## What the sample does not support

This is a single team, over 13 days, in a descriptive reading, without a controlled experiment and without isolated cause. The report was produced by an agent. The cells of the size split are small. The entire difference cannot be attributed to the process, nor can lower token use be treated as guaranteed savings: the measured tokens cover only the review steps.

The proposal to adopt verifiable acceptance criteria before the agent starts, without increasing reopens, is a pilot proposed by the report. It still has no result.

## What the literature before agents already measured

Three studies from before agents situate the finding without turning it into a rule. None of them analyzed AI agents. None proves that rounds weigh more than size in general. In practice, the two travel together.

[Baysal et al. (WCRE 2013)](https://cs.uwaterloo.ca/~rtholmes/papers/wcre_2013_baysal.pdf), in *The Influence of Non-technical Factors on Code Review*, observed the open WebKit project. Patch size correlated weakly with review time (r = 0.09 on accepted patches and r = 0.05 on rejected ones), with a strong and statistically significant impact on the number of rounds. The median was 1, 1, 2, and 3, from the smallest to the largest size group.

[Yu et al. (MSR 2015)](https://yuyue.github.io/res/paper/msr2015.pdf), in *Wait For It: Determinants of Pull Request Evaluation Latency on GitHub*, ran a preliminary study on GitHub with Travis-CI. The number of comments was the best single predictor of latency, and pull request size — lines added and commits — entered as a positive and strong predictor. Latency depended on several variables at once.

[Kudrjavets et al. (MSR 2022)](https://arxiv.org/abs/2203.05045), in *Do Small Code Changes Merge Faster?*, examined more than 845 thousand pull requests in 100 popular GitHub projects, in the pre-agent period. They found a weak relationship between size or composition and time to merge, without measuring rounds.

In the aurum.rocks sample, round and size appear associated, and time to merge separates more clearly by the number of returns than by the median of lines. These are 56 pull requests from my personal project, not a law.

## The cost accumulates on the return

When the agent delivers the draft in minutes, the bottleneck leaves code writing and moves to each review return: reread the diff, understand the failure, adjust the request, wait for the new run, and decide again. Defining verifiable acceptance criteria before triggering the agent — the expected tests, the contracts that cannot break, the scope limits, and a possible proof of completion — is the report's operational hypothesis for reducing those returns. Discovering in review what was missing tends to cost more than making acceptance explicit beforehand. It is a bet, not a result: the pilot has not been measured yet, and the condition is not to increase reopens.

The observed price of one extra return, in this sample and with these caveats, goes from a median of 51 minutes to a median of 9h07, with 4.7 times more tokens in the review steps. Specifying acceptance before the draft is a discipline compatible with that price. Confirming it asks for a cut designed to test the hypothesis, not a generalization of these 13 days.
