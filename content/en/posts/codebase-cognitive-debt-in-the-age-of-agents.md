---
title: Codebase cognitive debt in the age of agents
date: 2026-12-15
description: "Code nobody can explain has always existed, but with agents it arrives faster. Understand codebase cognitive debt and why losing the system's mental model also worsens the way a team guides the AI."
tags:
  - technology
translation: posts/divida-cognitiva-de-codigo-na-era-dos-agentes
sources:
  - title: "Codebase cognitive debt"
    by: "Technology Radar, Thoughtworks"
    url: https://www.thoughtworks.com/radar/techniques/codebase-cognitive-debt
  - title: "The cognitive demands of AI novelty"
    by: "Thoughtworks"
    url: https://www.thoughtworks.com/insights/blog/generative-ai/cognitive-demands-ai-novelty
---

Code that nobody on the team can explain is an old problem in software engineering. Every system that survives long enough accumulates stretches surrounded by caution, where nobody is sure why a given condition exists or what might break if it is removed. The difference now is the speed at which that state arrives when coding agents start changing the repository at a continuous pace.

In volume 34 of the Technology Radar, published in April 2026, Thoughtworks gave that risk a clear name by placing [Codebase cognitive debt](https://www.thoughtworks.com/radar/techniques/codebase-cognitive-debt) on Caution. The definition is objective: it is the growing distance between what the system actually implements and the team's shared understanding of how — and, above all, why — it works that way.

## Technical debt and cognitive debt are not the same thing

The two concepts often travel together, but they point to different layers of the problem.

Traditional technical debt lives in the artifact: duplicated code, excessive coupling, implementation shortcuts, obsolete dependencies, or brittle tests. Even in codebases with high technical debt, an experienced team often knows where the concessions are, which modules require caution, and which historical decisions explain certain oddities. The problem is visible and, to a large extent, mappable.

Cognitive debt lives in the team's mental model. A repository can present well-formatted code, apparent organization, and a green test suite — and still accumulate cognitive debt if the design intent was lost along the way. When the volume of changes accelerates, especially with several contributors or multiple agents operating in parallel, local decisions pile on top of one another without anyone preserving a coherent view of the business rules, the exceptions, and the hidden couplings.

In the first months, that loss often goes unnoticed. Surface indicators look healthy: there are more commits, smaller or more frequent pull requests, and fast deliveries. The bill arrives later, when a production incident, a critical rule change, or a cross-cutting refactor requires understanding the chain of decisions taken at different moments — and nobody can reconstruct the original reasoning without spending hours reading code from the bottom up.

A practical distinction that Thoughtworks' own discussion of [the cognitive demands of AI novelty](https://www.thoughtworks.com/insights/blog/generative-ai/cognitive-demands-ai-novelty) helps frame is also worth making: disposable code — prototypes, one-off scripts, and short-lived experiments — tolerates shallow understanding because it will soon be discarded. Durable code, which sustains real operations and needs to evolve for years, charges high interest every time the team loses clarity about its own structure.

## The negative cycle: understanding less also worsens the agent

The most sensitive point of this alert is the feedback effect. There is an implicit assumption on many teams that if AI can read the repository and generate changes quickly, the team's deep understanding of the architecture starts to matter less. In practice, the opposite happens: understanding the system less also worsens the agent's own performance.

A coding agent depends directly on the quality of the context, constraints, and boundaries it receives. When the person driving the task knows the system, knows which invariants must never be violated, anticipates domain edge cases, and recognizes known architecture traps, they can steer the agent with precision and reject solutions that are plausible but risky.

When that mental model wears down, supervision loses its footing. The team starts approving long pull requests only because the code compiles and the existing tests pass — even when those tests do not cover implicit assumptions, undocumented contracts, or side effects in distant areas. With each cycle, the agent receives vaguer specifications, fills gaps with generic heuristics, and adds new layers of code whose reason for existing becomes even less clear to whoever reviews.

As the Thoughtworks Radar observes, without countermeasures the team approaches a known inflection point: small changes trigger unexpected failures, fixes introduce regressions, and cleanup attempts start increasing risk instead of reducing it.

## How to preserve design intent at an accelerated pace

Fighting cognitive debt does not mean giving up agents or going back to writing everything by hand. It means making explicit and verifiable what used to depend only on the informal memory of whoever typed each line:

- **Architectural decision records (ADRs):** keep short, versioned notes in the repository itself explaining why structural decisions were made and which alternatives were discarded. The code shows the current state; the ADR preserves the intent.
- **Living documentation of invariants and contracts:** make explicit the rules that cannot be broken, the boundaries between modules, and the critical dependencies in artifacts that both people and agents consult before proposing changes.
- **Architectural fitness functions:** turn central architecture constraints — dependency direction, coupling limits, contracts between layers — into automated checks in the pipeline, as the Radar itself recommends, reducing dependence on human memory under high delivery speed.
- **Review oriented to the mental model:** use pull request review for more than a syntactic check, keeping a simple approval criterion: the reviewer needs to be able to explain what changed, why it changed that way, and what the impact is on the rest of the system.
- **Clear boundaries between disposable and durable code:** give the agent broad autonomy on prototypes and temporary utilities, but require prior design discussion whenever the change touches core flows, data models, or critical integrations.

Coding agents accelerate development a great deal, and they accelerate it better when someone on the team can explain why the system is the way it is. Production speed without preserved understanding does not shorten the work — it only brings forward the moment when the repository itself becomes a black box. And when nobody on the team can explain the intent behind the architecture anymore, the practical question imposes itself: who, after all, is guiding the agent?
