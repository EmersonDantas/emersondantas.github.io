---
title: "Shopify's alligator jaws — and how AI, rules, and guardrails help a team get there"
date: 2026-12-18
description: "A Shopify chart on X shows PRs soaring while incidents plunge. The picture is encouraging for people who work with software — and it points to how AI code review, rules, and guardrails help any team open that curve."
tags:
  - technology
translation: posts/mais-prs-e-menos-incidentes-por-pr-o-que-esse-grafico-prova
sources:
  - title: "Chart of PRs and serious incidents at Shopify"
    by: "Jean-Michel Lemieux, X"
    url: https://x.com/jmwind/status/2133007274528379291
  - title: "Reply on the same post"
    by: "Jean-Michel Lemieux, X"
    url: https://x.com/jmwind/status/2133013412556738569
  - title: "State of AI-assisted Software Development 2025"
    by: "DORA, 2025"
    url: https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf
  - title: "AI Engineering Report 2026: The Acceleration Whiplash"
    by: "Faros AI, 2026"
    url: https://pages.faros.ai/hubfs/AI_Engineering_Report_2026_The_Acceleration_Whiplash_Faros.pdf
  - title: "State of AI Impact in Engineering: Q3 Report"
    by: "DX, 2026"
    url: https://getdx.com/uploads/state-of-ai-impact-in-engineering-q3-report.pdf
---

I found on X a [chart from `@ShopifyEng`](https://x.com/jmwind/status/2133007274528379291) posted by Jean-Michel Lemieux (`@jmwind`) and stopped on it immediately. The curve is a wide alligator-jaw spread — two lines opening apart, the shape Brazilian readers often call a *boca de jacaré* — in the direction we like to see: pull request volume shoots up while the rate of serious incidents plunges. For anyone who works in IT and software engineering, having a real example like that is very good. Shipping faster does not have to mean making the system more fragile. The two things can move together, and this figure shows the shape of that.

![Shopify chart showing weekly merged pull request volume rising (orange dotted line) while the rate of serious incidents per 10,000 PRs plunges (blue line), between May 2025 and December 2026.](../../posts/images/shopify-boca-de-jacare-prs-incidentes.jpg)

*Chart published by Jean-Michel Lemieux (@jmwind) on [X](https://x.com/jmwind/status/2133007274528379291), comparing weekly merged PR volume (orange) and serious incidents per 10,000 PRs at Shopify (blue).*

Lemieux wrote that he spent 35 years in software dreaming of that chart. I understand the dream. It is the picture I want on a team: more changes going in, less serious pain coming out the other side.

In the [replies on the post itself](https://x.com/jmwind/status/2133013412556738569), he says Shopify developed an internal code review tool that is still evolving. The first version evaluates risk and complexity, trained on incident history, before merge. The gesture is what interests me. Before integrating, someone looks at the size of the risk with a memory of what has already broken. That is how AI helps any team, today, walk toward a similar curve.

## AI also reviews

The conversation about AI in engineering still starts, almost always, with code generation. It writes faster, opens more PRs, fills the queue. That is real, and I encourage it. The missing step, when the pace rises, is using the same help on the other side of the diff.

A first layer of AI review reads the pull request before the human. It looks for risk patterns, subtle regressions, complexity that has gone too far, and inconsistency with the rest of the code. It does not replace the person who understands the system. It frees that person for what the machine still does poorly: architecture, intent, the question "was this really what we wanted to change?" When PR volume grows, the human reviewer cannot be the first sieve for everything. With that sieve, the second conversation gets better.

## Rules that survive the pace

Speed without criteria spreads style. Each PR arrives with a manner, a shortcut, a domain decision nobody agreed on. *Rules* are the agreement written in the repository: architecture, style, security, what that product will not accept. Not a document forgotten in a folder. Living rules, in the place where the code lives, read by people and by agents.

When the agent opens a PR, it finds the same rules the team reads. A short sentence already orients: do not access the database directly from the edge, secrets do not go in the code, this module does not talk to that one. The convention stops depending on the memory of whoever reviews late at night. The code keeps looking like the same system, even with more hands and more models writing at the same time. Without that, the alligator jaws open on the wrong side: lots of PRs, and each one pulling the project in a different direction.

## Guardrails that remember the incident

A *guardrail* is what holds production when someone, or something, accelerates too much. Automated tests. Validation in CI. A clear contract between services. A scope limit, so a change does not take half the system with it. A barrier that refuses the merge when the rule breaks.

The point I most connect to the tool Lemieux described is this: the past incident becomes permanent protection. What hurt once enters the flow. A test that reproduces the failure. A rule that blocks the pattern. A limit that does not let the path repeat. Next time, CI catches it before production. AI helps propose the test, the rule, and the alert from what has already happened. The team decides what stays standing.

## Both ends

Recent surveys tell the same story, without needing a table. [DORA 2025](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf) saw AI improve delivery throughput and, at the same time, instability still rise, in change failure and in rework. Knowing how to go back amplifies the team's gain. It does not play the role of the care that avoids the failure.

[Faros AI, in 2026](https://pages.faros.ai/hubfs/AI_Engineering_Report_2026_The_Acceleration_Whiplash_Faros.pdf), compared, on the same team, periods of more and less AI use. More code came out. Review choked and incidents followed. [DX, in the third quarter of 2026](https://getdx.com/uploads/state-of-ai-impact-in-engineering-q3-report.pdf), shows the other picture: higher delivery, failure rate practically stable, fast recovery. When the team accelerates only generation, stability feels it. When it invests at both ends, producing and protecting, the curve opens in the right direction. That is the alligator-jaw spread the Shopify chart draws.

## The team's own curve

I remain on the side of people who use AI day to day and want it to earn its keep. Shopify gave an expressive example of what we pursue: more PRs and fewer serious incidents. The path I would point a team toward does not start by asking for the chart. It starts by assembling the three pieces that make the curve possible.

AI in review, not only in writing. *Rules* in the repository, clear enough for an agent to follow. *Guardrails* that turn each incident into a barrier that remains in the flow. Together, they let the pace rise without handing production over to chance.

The positive alligator jaws are not a privilege of teams that already have a mature internal tool. They are the shape of a team that generates more and, at the same time, reviews better, agrees on the rules, and holds what cannot break. That is what I want to help build.
