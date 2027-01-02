---
title: AI pays off more as a practiced skill than as a switched-on license
date: 2026-12-16
description: "A longitudinal study from CMU and Stanford shows that announcing a goal of doubling PRs with AI barely moved the number; the gain grew with accumulated use over ten months — and exposed the limit of measuring productivity by volume."
tags:
  - technology
translation: posts/ia-como-habilidade-praticada-e-nao-licenca
sources:
  - title: "AI Writes Faster Than Humans Can Review: A Longitudinal Study of an Enterprise 2x Mandate"
    by: "Hao He et al., 2026"
    url: https://arxiv.org/abs/2607.01904
---

A software company set an explicit goal: double the number of *pull requests* merged per engineer using artificial intelligence within twelve months. The goal was hit — but only in the tenth month, and through a mechanism quite different from what the initial announcement made it seem.

The case was analyzed in a [longitudinal study conducted by researchers at Carnegie Mellon University (CMU) and Stanford](https://arxiv.org/abs/2607.01904), published in 2026. The team followed 802 developers and 196,212 *pull requests* between January 2024 and April 2026, comparing each engineer's output before and after they started using AI tools in real work.

The most revealing result is in the chronology. When the CTO announced the objective in June 2025, the PR rate barely moved. The initial jump — about 12% — appeared only at the moment each person actually started using the tool. From there, the gain did not come from an instant turnaround or a model swap: it grew month by month as use accumulated, until it approached the 2× mark in April 2026.

## Turning the tool on is not the same as knowing how to use it

Many organizations treat AI adoption in engineering as an infrastructure project: they negotiate corporate licenses, send an internal announcement, set an aggressive goal, and expect to see the chart rise the following quarter. The study's data point to a different dynamic.

Coding tools and agents pay off more as a practiced skill than as a resource that is simply switched on. At the beginning, the developer is still discovering which kinds of tasks the assistant saves time on, what context needs to be provided to avoid rework, how to break problems into verifiable steps, and in which situations insisting on the prompt costs more than programming directly.

A relevant detail of the research reinforces that reading: the throughput gain was statistically similar across different seniority levels. The people who gained more were not only one specific engineer profile, but those who kept continuous use over time — especially in more recent repositories (created from 2022 onward), while legacy codebases responded much less. The increase was also not explained only by longer hours or by artificial slicing of tasks: extra working days accounted for at most one fifth of the advance, and the additional PRs were larger and more concentrated on features and bug fixes.

That is also why distributing licenses without creating room for practice generates so much early frustration. When a team receives access to the tools under the same delivery pressure as always, without time to experiment with flows, adjust repository instructions, or exchange lessons among colleagues, many people try two or three commands, get mediocre answers, and conclude that "it doesn't work here." The gain curve never happens because use never gets past the initial friction phase.

## Two methodological caveats that cannot drop out of the conversation

Before turning any of these numbers into a managerial promise, two caveats need to stay in the foreground — and the study's own authors are explicit about them.

The first is about scope: this is a single mid-sized company already favorable to AI adoption, with no random assignment of who used the tool or not. The study offers a rare empirical portrait in a real environment, but the exact size of the effect cannot be copied as a universal forecast for any organization, architecture, or engineering culture.

The second caveat is conceptual: **the number of *pull requests* is only an imperfect approximation of productivity**. Turning PR counts into a formal goal opens room for Goodhart's Law — when a metric becomes a target, it tends to lose value as a reliable measure. In many companies, demanding PR volume encourages artificial fragmentation, cosmetic changes, or pressure to approve code without enough scrutiny.

Even in this specific company, where the data indicated a real volume gain without trivial slicing, a clear side effect appeared: the load per reviewer nearly doubled, and within a few months automated reviews surpassed the coverage of human review. Producing more code without adjusting review and verification capacity merely shifts the bottleneck to the next stage of the flow.

## What to watch on the adoption curve besides licenses

If buying seats does not guarantee impact, and chasing isolated volume goals distorts incentives, what can a technical leader observe to know whether AI adoption is actually maturing?

- **Recurring use and a shared repertoire, not only active licenses:** track whether engineers are incorporating the tool into the weekly flow in a sustainable way and creating spaces to exchange patterns that work — instead of celebrating the access-distribution rate in the first month.
- **Review capacity and queue time:** monitor whether the increase in opened PRs is overloading experienced reviewers, reducing the depth of comments, or stretching time to merge.
- **The difference between new codebases and legacy systems:** recognize that the return varies a great deal with repository health; in older code, investing first in automated tests and documentation tends to unlock more value than pushing for larger goals.
- **Outcome signals after merge:** cross throughput with production stability, rework, reversions, and full cycle time, making sure that speeding up writing is in fact shortening the delivery of reliable value.

The practical message of the case studied by CMU and Stanford is less flashy than an announcement of "2× in a year," but much more useful for people who build software: an available tool does not replace a learning curve. In the end, it is worth looking at your own dashboard and answering honestly: is your team measuring adoption by distributed licenses, or by accumulated practice and real results?
