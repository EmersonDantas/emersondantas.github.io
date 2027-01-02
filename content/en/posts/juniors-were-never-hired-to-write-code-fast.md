---
title: Juniors were never hired to write code fast
date: 2026-12-10
description: Cheap mistakes still form software engineers in the age of AI, but that formation has moved — and so have the places where people learn and show their value.
tags:
  - technology
translation: posts/erro-barato-junior-ia
sources: []
---

Junior developers were never hired to write code fast. The claim sounds odd in a market used to measuring delivery in closed tickets and pull requests, but it describes with precision the implicit contract of software engineering over the last few decades.

Someone just starting out costs review time, asks basic questions, introduces predictable defects, and takes longer than an experienced colleague to solve simple problems. If the only criterion were immediate implementation speed, hiring juniors would rarely pay off in the short term. Juniors were hired for something else: to make cheap mistakes, next to someone who has already made a great many.

A cheap mistake — contained in low-risk tasks, reviewed in small batches, and fixed before it reaches production — has always been the main way a beginner stops writing code that merely compiles and starts building technical judgment. With AI tools now part of daily work, that mechanism has not disappeared. It has moved. And that shift changes both how people learn and how they show their value.

## The formative role of the cheap mistake

In software engineering, learning a language's syntax or the basics of a framework is the easiest part to teach. What takes time to form is a mental model: anticipating side effects, noticing when an abstraction will make future changes harder, distrusting a slow query before the database saturates, recognizing that a test passed without protecting the system's critical behavior.

That kind of judgment rarely comes from passively reading documentation or sitting through closed courses. It is built in controlled friction. The beginner writes an imperfect solution, hits an unexpected exception or a subtle behavior, forms a hypothesis, debugs, and submits the code for review. In code review, someone more experienced does not only point out what to fix. They explain why that choice breaks under certain conditions of load, concurrency, or maintenance.

The pedagogical value of that cycle sat in the balance between cost and retention. The damage was small and reversible; the lesson stuck because it required real diagnostic effort. Proximity to more experienced engineers worked at once as a safety net and as a translator of context, turning an isolated stumble into a principle that could be applied to future problems.

## When the mistake moves into the conversation with AI

Today, much of that trial-and-error cycle no longer waits for a colleague's review or consumes a whole afternoon of investigation. It happens in a conversation with AI.

The tool suggests an implementation, interprets a stack trace, writes unit tests, fixes typing errors, and proposes refactors in seconds. A cycle that used to take hours now takes minutes. Treating that as a deviation, or trying to block these tools, ignores the practical reality of the work: this is already how software is developed on a large share of teams.

The relevant point is not whether AI speeds up code production — it does. The point is that when mechanical friction drops sharply, the learning that used to hitch a ride on that friction stops being automatic. Making an error disappear quickly is not the same as understanding why it happened.

## Copying the answer or investigating the cause

Faced with the same tool, two postures produce opposite trajectories.

In the first, AI is used to erase the symptom. A failure appears, the error message is pasted into the chat, the suggested patch is applied, the test turns green, and the next task begins. The code works, the change lands in the repository, but the error passed across the screen without leaving a trace in the mental model of the person who produced it. The cost of that omission does not show up on delivery day. It shows up later, when the problem involves multiple services, inconsistent state, or ambiguous requirements — situations in which accepting isolated fixes does not address the root cause.

In the second posture, the time saved on the mechanical part is invested in investigation. Instead of ending the conversation as soon as the code compiles, the developer asks why the first approach failed, asks for counterexamples, compares alternatives with different trade-offs, and checks the official documentation to confirm that the explanation holds. Used this way, AI stops being a shortcut around the mistake and becomes a technical interlocutor available at any hour, able to answer basic questions without the cost of interrupting the team.

In the diff of a simple task, the two paths can look identical. The difference appears outside the editor: in the ability to defend a technical decision in review, explain the limits of one's own implementation, or diagnose an incident without depending on random trial and error.

## What the tool does not replace

It is worth avoiding both uncritical enthusiasm and absolute pessimism. Even when used well as a study tool, a conversation with a language model does not fully replace what working alongside experienced engineers used to offer.

A model does not carry an organization's informal history of architecture decisions, does not know the implicit agreements between teams, and does not measure the operational cost of keeping a solution that is too complex for the team's maturity. It also does not share the concrete responsibility of keeping a system running in production when a technical choice fails.

There is also a structural risk for teams. If organizations shrink the space for formative review, or eliminate entry-level tasks on the argument that AI already handles the basics, formation is outsourced almost entirely to the individual discipline of whoever is starting out. Some will use the tool to accelerate their own technical growth; others may accumulate working deliveries without building a solid base for more complex problems.

## How the demonstration of value changes

When producing working code gets faster, what counts as evidence of growth early in a career also changes. A junior developer's value shows up less in the volume of lines written and more in the quality of the reasoning around what they deliver.

In practice, that translates into observable signals: clarity in describing the problem before proposing code, the ability to explain what was tested and what is still uncertain, critical review of the AI's output before asking for a colleague's time, and the intellectual honesty to admit what is still not understood instead of covering gaps with ready-made code.

The cheap mistake remains indispensable for forming good engineers. What changed is that it left the neighboring desk and the afternoons of manual debugging, and moved to an interface that answers in seconds. If AI absorbs the cheap mistake, learning to err with method stops being an inevitable byproduct of the routine and starts requiring deliberate intent — from the people who are starting out, and from the teams that need to form the next generation.
