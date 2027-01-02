---
title: Who will review the agents' code a few years from now?
date: 2026-12-16
description: "With agents in the flow, shipping faster has become routine. Anthropic's experiment shows that the difference in technical formation is not in the tool, but in the habit — and it defines who will know how to review code in the future."
tags:
  - technology
translation: posts/quem-vai-revisar-o-codigo-dos-agentes
sources:
  - title: "How AI assistance impacts the formation of coding skills"
    by: "Anthropic, 2026"
    url: https://www.anthropic.com/research/AI-assistance-coding-skills
  - title: "Moral letters to Lucilius, Letter 33"
    by: "Seneca, Wikisource"
    url: https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_33
---

With coding agents in the workflow, it is already common to deliver in hours what used to consume entire days. That speed gain is concrete and is not going away. The problem is not in using the tool. It is in a quieter question, but a decisive one for any engineering team: who will review the agents' code a few years from now?

The ability to review well does not appear from nowhere. It requires a repertoire for seeing what a *diff* does not make explicit: hidden assumptions, edge cases the tests still do not cover, side effects in other modules, and design decisions that charge a price months later. If the daily work of people still in formation comes down to asking for ready-made code and approving whatever compiles, the team speeds up in the short term while emptying the next generation of reviewers.

## The same tool, two opposite results

In January 2026, Anthropic published a controlled experiment on [how AI assistance impacts the formation of coding skills](https://www.anthropic.com/research/AI-assistance-coding-skills). The researchers recruited 52 software engineers — mostly juniors — who had already been programming in Python weekly for more than a year, but did not know the *Trio* library. Half solved two tasks with an AI assistant; the other half worked by hand, consulting only documentation and ordinary search.

On the overall average, the AI group finished about two minutes faster — a small difference without statistical significance — but performed significantly worse on the comprehension test applied immediately afterward: **50% correct against 67%** for the group that programmed without assistance, a drop of 17 percentage points.

The most instructive finding of the study, however, is not in the overall average, but in the qualitative analysis of *how* each person interacted with the assistant:

- **Heavy delegation patterns (below 40% on the test):** participants who handed writing or debugging almost entirely to the AI finished faster and ran into few errors during the task, but retained very little of the concepts they had just applied. In the full-delegation group, the average score sat around 39%, and the pattern that repeatedly turned to the AI to fix failures without understanding the errors was even worse.
- **Inquisitive use patterns (65% or more on the test):** participants who used the same tool to ask for explanations, pose conceptual questions, and check their own understanding after generating the code kept a high level of command on the assessment — approaching or exceeding the performance of those who coded by hand.

The experiment has clear limits — it measures immediate comprehension in one specific library, not an entire career — but it illuminates a mechanism that appears every day in repositories: the tool is the same; what radically changes the learning is the habit of interaction.

## Why blind delegation does not form reviewers

When a professional merely delegates the implementation and pastes error messages into the chat until the tests pass, they eliminate precisely the cognitive friction that builds solid mental models. The code is ready, the task closes on the board, and nothing in the flow warns that the learning did not happen.

For trivial tasks, that shortcut looks harmless. The cost appears when the same person needs to take the reviewer role over an agent's work. Reviewing is not checking syntax or seeing whether the linter approved. It is judging whether the solution solves the right problem, whether it respects existing contracts, whether it handles partial failures, and whether the maintenance cost makes sense. Someone who has never gone through the effort of building and dismantling hypotheses tends to confuse plausible code with correct code.

## Practical habits for forming reviewers day to day

Teams that want to take advantage of agent speed without compromising technical formation need to turn comprehension into an explicit part of the process, not an informal expectation. Four simple habits tend to change the pattern quickly:

- **Explain the *diff* before merge:** treat the explanation as a delivery criterion. Whoever opens the pull request — whether they wrote the code by hand or with an agent's help — needs to be able to explain clearly why the change works, which alternatives were discarded, and what risks exist. If the answer is only "that's what the agent suggested and the tests passed," the PR is not ready yet.
- **Debug without an assistant periodically:** set aside deliberate moments to investigate failures by reading logs, inspecting state, and forming hypotheses before consulting the AI. Debugging by hand trains exactly the cause-and-effect reasoning that is missing when every error message is outsourced.
- **Use AI as a conceptual interlocutor, not only as a generator:** encourage people who are learning to ask "why does this approach avoid a race condition?" or "which edge cases break this implementation?" before accepting the final solution.
- **Include people in formation in the review of agent code:** instead of leaving them only in the role of firing prompts, put them to review AI-generated PRs alongside more experienced colleagues, making visible the criteria used to reject solutions that look correct.

## Remembering became free; knowing is still the differentiator

In [Letter 33 of the *Moral Letters to Lucilius*](https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_33), Seneca draws a distinction that remains precise almost two thousand years later: "it is one thing to remember, another to know." For him, remembering is merely safeguarding something entrusted to the memory; knowing means making the knowledge one's own, without depending on the copy and without glancing back at the master for every step.

With artificial intelligence in the editor and in the terminal, remembering syntax, patterns, and ready-made recipes has become practically free. Any agent retrieves that in seconds. Knowing — judging context, diagnosing unprecedented failures, and taking responsibility for what goes to production — remains what separates someone who operates the tool from someone who can govern it.

The speed of agents is already here. The choice that remains for each technical leader is one of formation: is your team already preparing the people who arrive to review the agent's work, or only to press the button and accept the result?
