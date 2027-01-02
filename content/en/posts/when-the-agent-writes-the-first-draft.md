---
title: When the agent writes the first draft, the value leaves the typing
date: 2026-12-10
description: With more than 40% of GitHub PRs starting with agents, according to Octoverse 2026, the center of engineering work shifts to specifying beforehand and validating afterward.
tags:
  - technology
translation: posts/quando-o-agente-faz-o-primeiro-rascunho
sources:
  - title: "Octoverse: Commits, pushes, reach new highs in 2026 as developers build with agents"
    by: "GitHub Blog, 2026"
    url: https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/
---

According to the [Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/) report, published by GitHub in October 2026, more than 40% of pull requests on the platform already began with a first draft written by an agent in September — up from 17% in March. In absolute volume, agents started 110 million pull requests in that month alone, about six times the level of six months earlier.

The figure is striking less for how quickly the tool was adopted than for what it reveals about the development routine: producing the first working version of a change is no longer the stage that concentrates engineering effort.

When the first draft stops being scarce, the work does not disappear. It moves to the two ends of the process: the before and the after.

## Before: specify with limits and criteria

For decades, much of the specification happened while the developer typed. Someone opened the editor with a reasonable idea of the goal, discovered edge cases along the way, adjusted names, decided where to cut scope, and refined the design in the act of writing the code.

When an agent takes the first draft, that ambiguity charges a price immediately. A vague request does not produce a pause for reflection. It produces dozens or hundreds of lines of plausible code that may solve the wrong problem, sidestep business rules, or touch parts of the repository that should have been left alone.

The work of the before becomes defining, with precision, what needs to happen — and, equally important, what must not happen. That means making context explicit, along with interface constraints, existing contracts, expected behavior in error cases, and objective acceptance criteria. The clearer the boundary of the problem, the less rework comes back.

In that setting, specifying well stops being documentation bureaucracy or a task reserved for roles far from the code. Writing a short, verifiable, unambiguous specification becomes a direct part of programming.

## After: read, test, and decide

The second half of the shift happens when the pull request comes back ready for evaluation.

Octoverse 2026 itself offers two signals that help size that stage: about 87% of pull requests started by agents change multiple files (against 79% of pull requests with no detected agent involvement), and 90% of pull requests with agent participation were merged within two weeks in September, above the roughly 86% of the comparison group.

Looking at those two numbers together requires caution. Merge speed indicates high flow, not guaranteed quality. Changes spread across several files raise the weight of review precisely because agent-generated code often looks clean, well formatted, and convincing at first glance — even when it carries an incorrect assumption, loose error handling, or a test that merely mirrors the implementation instead of validating the expected behavior.

In the after, the engineer's central role is to exercise judgment: read the diff critically, check whether the tests actually cover the relevant scenarios, look for side effects off the happy path, and decide, with responsibility, whether the change is ready for production. The agent can produce the draft and even run initial checks, but the decision to put something live remains human.

## Where the process fails when the habit does not keep up

This transition tends to go wrong when the team tries to fit agents into the same habits from the time when typing was the bottleneck.

If the initial request is too generic and the final review becomes a quick approval because the tests went green, the flow looks fast while it loses rigor. The code enters the repository sooner, but with less clarity about the limits of the solution and the reasons for each choice inside it. Instead of reducing effort, the process merely postpones the cost until the system needs to change or fails in production.

It is also worth resisting the idea that every task should go through an agent. In exploratory investigations, high-uncertainty scenarios, or surgical adjustments in sensitive stretches, writing the code directly can still be faster, more precise, and cheaper than drafting a detailed specification and then reviewing a long output. Knowing when to delegate and when to write is part of the same technical judgment.

## Typing is still useful, but the value has moved

Saying that the value left the typing does not mean writing code by hand has become a secondary skill. Knowing the language well, reading code fluently, and being able to implement directly remain the base that lets someone specify without naivety and review without blind trust. Someone who cannot build will struggle to evaluate rigorously what an agent returned.

What changes is where the main lever of daily work sits. When generating the first version of a pull request takes minutes, a professional's edge is no longer how quickly they fill a blank file. It is the clarity with which they frame a problem before execution, the limits they set to prevent unwanted changes, and the discipline with which they test and decide after the code comes back.

GitHub's numbers show that delegating the first draft has already stopped being the exception and entered the standard development routine. From that point on, the practical difference is in the way of working: what is already treated with the rigor of specifying and reviewing, and what is still treated as merely a typing task.
