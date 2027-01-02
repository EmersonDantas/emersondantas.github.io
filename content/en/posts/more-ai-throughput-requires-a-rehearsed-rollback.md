---
title: More throughput with AI requires a truly rehearsed rollback
date: 2026-12-15
description: "When AI increases code volume and batch size, rolling back quickly stops being a detail. What DORA 2025 shows about operational reversibility, and why only a rollback the team has already rehearsed actually works."
tags:
  - technology
translation: posts/mais-vazao-com-ia-exige-rollback-ensaiado
sources:
  - title: "State of AI-assisted Software Development 2025"
    by: "DORA, 2025"
    url: https://dora.dev/dora-report-2025
  - title: "Capabilities: Version control"
    by: "DORA"
    url: https://dora.dev/capabilities/version-control/
  - title: "Moral letters to Lucilius, Letter 91"
    by: "Seneca, Wikisource"
    url: https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_91
---

More code throughput with artificial intelligence asks for a well-sharpened undo button. When the pace of generation rises, the most relevant operational question is not only how much the team can put into production each week, but how quickly — and how safely — it can go back when a change behaves badly.

The [DORA 2025 (*State of AI-assisted Software Development*)](https://dora.dev/dora-report-2025) report and the program's capability guide on [version control](https://dora.dev/capabilities/version-control/) point to a direct finding: on teams that resort to *rollback* frequently, the positive effect of AI on team performance is larger. The hypothesis behind that result is practical. Because coding assistants and agents tend to increase the volume of changes and push deliveries into larger batches, the risk of instability grows with them — and the ability to reverse quickly stops being an occasional plan B and becomes the daily safety net.

## Why larger batches make reversibility more expensive

AI tools reduce the friction of producing new code, but they rarely, on their own, reduce the discipline needed to slice deliveries. That is why DORA's own capability model combines two complementary practices: rigorous version control with proficiency in reversion, and work in small batches.

When a deploy carries few lines and a narrow scope, diagnosing an anomaly and deciding to reverse is usually simple. When the same deploy mixes dozens of files generated or refactored in sequence, the cost of understanding what went wrong rises — and so does the temptation to apply a rushed *hotfix* on top of an already degraded state.

In production, trying to fix forward without certainty about the root cause tends to pile more uncertainty onto an open incident. A reliable *rollback* buys time: it restores known behavior, stops the impact on users, and allows the failure to be investigated calmly, away from the pressure of the clock.

## Where the rollback button usually fails in practice

Most teams say they have *rollback* because the deploy tool offers a button to bring up the previous image or revert a commit on the main branch. The problem is that reverting the application binary rarely reverts the state the new version has already changed. At the moment of the incident, the button gets stuck in predictable places:

- **Destructive database migrations:** if the deploy removed a column, changed a data type, or rewrote records irreversibly, bringing back the old code only makes the previous version break when it queries the new schema.
- **Incompatible contracts between services and clients:** when a change alters the format of an API, a message queue, or a cached payload without backward compatibility, rolling back a single service leaves consumers and producers speaking different languages.
- **External side effects and data already written:** events published to queues, charges that were triggered, or states written to the database in the new format continue to exist after the old version is back online.
- **Secrets, environment variables, and infrastructure outside the same flow:** if the code returns to the previous revision, but a manually changed configuration or permission remains in the environment, the system sits in a hybrid state nobody tested.

Operational reversibility, therefore, is not a feature of the CI/CD pipeline. It is a design property that needs to exist before the change goes to production.

## How to design changes so they can be reversed

Keeping *rollback* usable under higher throughput requires concrete delivery habits that work independently of the technology stack:

- **Staged migrations (*expand and contract*):** first add the new column or table while keeping compatibility with the version currently in production; only then migrate reads and writes; and remove the old structure only in a later cycle, when there is no longer a chance of needing to return to the previous code.
- **Backward-compatible contracts by default:** treat API versions, event schemas, and cache formats on the assumption that two consecutive versions of the application may coexist during a deploy or a reversion.
- **Separating deploy from release with *feature flags*:** putting the code into production switched off and turning the behavior on progressively makes it possible to disarm a problematic change in seconds, without depending on a rebuild or a full redeploy — as long as the team keeps the hygiene of removing old *flags* after the feature stabilizes.
- **Truly small commits and batches:** even when an agent produces an extensive solution, breaking integration into independent, verifiable stages ensures that a reversion hits only the problematic stretch, without undoing healthy work from other fronts.

## Having the button is not enough: the role of a real rehearsal

There is a useful analogy in Letter 91 of the [*Moral Letters to Lucilius*](https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_91), where Seneca comments on the shock caused by the unexpected fire at Lyons. His suggestion is not pessimistic, but practical: imagine in advance "not as great an evil as oftentimes happens, but the very greatest evil that possibly can happen," precisely so that surprise does not multiply the damage when the problem appears.

As an engineering analogy — with no self-help varnish — that is exactly what a real *rollback* rehearsal does. It forces the team to discover, before the crisis, how the worst scenario behaves: how long the pipeline actually takes to restore the previous version, who has permission to trigger the procedure, whether the alerts confirm recovery, and whether the data produced in the interval survive the return.

A *rollback* button that exists only on the architecture diagram or on an old wiki page is merely a hypothesis. In an environment accelerated by AI, the only reversion the team can count on in production is the one that has already been executed for real under controlled conditions. Before celebrating the next jump in delivery speed, a direct question for the team is worth asking: when was the last time you rehearsed a *rollback* from end to end?
