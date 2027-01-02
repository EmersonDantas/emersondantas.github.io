---
title: AI amplifies the architecture you already have
date: 2026-12-11
description: "The DORA 2025 report shows that AI amplifies the system it enters: teams with decoupled architecture and fast feedback capture real gains, while coupling and slow cycles stall the return."
tags:
  - technology
translation: posts/ia-amplifica-a-arquitetura
sources:
  - title: "State of AI-assisted Software Development 2025"
    by: "DORA, 2025"
    url: https://dora.dev/research/2025/dora-report/
  - title: "Announcing the 2025 DORA Report"
    by: "Google Cloud Blog, 2025"
    url: https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report
---

Artificial intelligence amplifies the architecture a team already has — for better and for worse.

The [State of AI-assisted Software Development 2025](https://dora.dev/research/2025/dora-report/) report from the DORA program — built from responses by nearly 5,000 technology professionals and more than 100 hours of qualitative data, according to the [official announcement on the Google Cloud Blog](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) — puts that finding at the center of its results. AI tools do not fix a team or compensate for structural weaknesses. They multiply what already exists in the organization's technical base and workflow.

One of the examples that illustrate that contrast in the report is Adidas. Teams that operated on decoupled architectures and with fast feedback cycles recorded productivity gains of 20% to 30%, measured in commits, pull requests, and delivery speed. Teams tied to the ERP, with slow feedback cycles, saw almost no benefit.

That number needs a careful reading: it is a case reported inside one specific company, not a controlled experiment able to isolate every organizational variable. Even so, the contrast points to a concrete technical mechanism: the agent runs where the path is clear and hits the same coupling that already slowed the team before.

## Why coupling neutralizes the agent's speed

When people discuss the return on AI tools in software engineering, much of the conversation turns on models, prompts, context windows, and editor extensions. Those elements matter, but they operate at the layer of writing code — and writing code is rarely the only bottleneck of a production system.

In tightly coupled codebases, changing a business rule means tracing implicit dependencies scattered across modules that share state, database tables, or poorly bounded contracts. Even if an agent writes the change in a few seconds, the work remains stuck in checking indirect impacts, coordinating teams that touch the same region of the system, and the risk of breaking distant behavior without warning.

Local speed goes up, but the surrounding system cannot absorb that throughput. The result is familiar in any engineering discipline: accelerating only an intermediate stage does not fix the flow. It only makes the existing bottleneck more visible.

## Module boundaries and contract clarity

Decoupled architectures work better with agents for the same reason they work better with people: they reduce the amount of context needed to make a safe decision.

When a module has a bounded responsibility, clear boundaries, and explicit interfaces, the error space shrinks. It becomes possible to describe a change without loading half the company's history into the request, restrict the files that should be altered, and review the diff without mentally reconstructing the entire system.

The same principle extends to the internal platform — another factor highlighted by the DORA 2025 research, which points to a direct correlation between the quality of the internal platform and an organization's ability to capture value with AI. Reproducible environments, predictable pipelines, and well-defined contracts give agent-assisted execution concrete rails, instead of leaving agents to infer conventions that exist only in the team's informal memory.

## The decisive weight of a fast feedback cycle

Decoupling without fast verification still leaves half the process uncovered. The practical difference between a flow that makes use of agents and a flow that merely accumulates code is the speed and reliability of feedback.

When a suite of unit and integration tests runs in a few minutes and returns clear failure signals, the cycle of hypothesis, implementation, and correction happens locally before the change even asks for human attention. The developer and the agent can validate decisions in short iterations.

When validating a change depends on unstable shared environments, long builds, brittle tests, or rigid integration windows — a common picture in legacy monoliths or highly customized ERPs — the gain obtained in writing evaporates in the wait queue. Saving twenty minutes to generate a stretch of code that takes two days to validate changes very little in the real pace of delivery.

## Decoupling is not fragmenting without criteria

An important caveat keeps decoupling from becoming dogma. Decoupled architecture does not mean breaking the system into dozens of microservices or freezing delivery to rewrite the entire legacy before adopting AI tools. Premature fragmentation tends to create another kind of coupling — distributed, harder to debug, and expensive to operate.

A well-modularized monolith, with respected internal boundaries, explicit dependencies, and fast tests, offers much more fertile ground for work with agents than a disordered set of small services that need to come up together for any change. The relevant criterion is not the architectural style of the moment, but the real degree of independence to change and validate one part without compromising the rest of the system.

## Part of the gain is decided before the prompt

Investing only in prompt technique or in frequent tool switching brings limited returns when the technical base remains rigid and slow to respond. AI potentiates the environment it is placed in. If the current structure already imposes constant friction on human changes, it will impose the same friction on changes started by agents.

Before expecting productivity jumps from a new model, it is worth looking at the design of the system itself: which modules concentrate the most coupling, which contracts still depend on tacit knowledge, and how long the team takes to know, with confidence, whether a change broke something that matters. A decisive part of the gain with AI is decided in the architecture — long before the first line of a prompt.
