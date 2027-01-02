---
title: Will the code editor disappear? JetBrains answers
date: 2026-12-30
description: After 26 years building IDEs, JetBrains says the editor is leaving the center. But the engine that understands the code has become even more useful for agents.
tags:
  - technology
translation: posts/o-editor-de-codigo-vai-sumir-a-jetbrains-responde
sources:
  - title: "Redefining the IDE: Intelligence, Delivered Everywhere"
    by: "The JetBrains Blog, 2026"
    url: https://blog.jetbrains.com/blog/2026/12/15/redefining-the-ide-intelligence-delivered-everywhere/
---

If you program with AI agents day to day, you have probably had a day like this: you open the computer, describe the task to the agent, follow the result, review the diff, and only open the code editor to check a file or fix three lines. Some people already go whole days without even opening the IDE.

The question that shows up right away is simple: will the code editor disappear?

On December 15, [JetBrains](https://blog.jetbrains.com/blog/2026/12/15/redefining-the-ide-intelligence-delivered-everywhere/) itself decided to answer that in public, in a piece signed by Anastasia Kazakova and Dmitry Jemerov. After 26 years building IDEs, they admit without hedging that the IDE, as most people know it, is leaving the stage. But they say its most valuable part has just become even more important.

![JetBrains strategy diagram showing agents on a local machine, remote workspace, cloud, and CI connected to the Headless Code Intelligence engine for several languages](../../posts/images/jetbrains-ides-agentes.png)

*Diagram published by [JetBrains](https://blog.jetbrains.com/blog/2026/12/15/redefining-the-ide-intelligence-delivered-everywhere/) on 12/15/2026: the code intelligence engine leaves the IDE window and starts serving agents in any environment.*

## What the IDE knows that the agent still guesses

Before anything else, I should be transparent: JetBrains sells development tools. Of course it has a commercial interest in showing that its product remains necessary in a world where agents write a large share of the code. Reading the piece with that in mind helps separate marketing from engineering.

Even with that filter, their technical argument lines up closely with what we see in practice.

Think of a large project, with hundreds of files and several libraries. When you ask an agent to rename a method used in a hundred different places, what does it usually do if all it has is text search in the terminal? It runs a `grep`, reads file after file, tries to deduce where that name is the same method and where it is only a similar word, makes a hundred edits, and hopes the build passes. Each attempt costs tokens and time.

A mature IDE does not guess. It keeps an exact map of the project: it knows which method actually runs, where each type is used, and what will break even before you save. JetBrains calls this code intelligence. Until recently, that engine lived locked inside a heavy window on your laptop.

Their bet now is to take that engine out of the window and hand it straight to the agents, whether in the terminal, on a remote server, or in the CI pipeline. They are calling this piece IDE CLI, a command with no graphical interface at all that the agent can consult to resolve symbols, find usages, and refactor with an exact answer.

## The Netflix number

To show that this works outside the page, JetBrains cites a test run by Netflix. The team there connected a headless version of the IntelliJ IDEA engine to Claude Code and Codex, with no IDE window open. And they tested it on real Java and Kotlin code, in an internal service and in the DGS Framework, on ordinary tasks such as finding usages of an interface, implementing a feature, or refactoring a class.

According to the account, the agents typically became 20% to 30% more efficient, spending fewer tokens and less time, while keeping or improving the correctness of the result. Because JetBrains had not yet shipped a ready IDE CLI, Netflix itself built a command-line interface around the engine to run the test.

This is a figure reported by the vendor itself, not an independent study, so I read it calmly. Still, the logic makes complete sense. Giving the agent a reliable map keeps it from losing ten steps feeling around in the dark.

## What changes in the three letters

In the piece, JetBrains proposes rereading the IDE acronym for the way the work is changing. "Integrated" stops meaning editor, compiler, and debugger in the same window and starts meaning you, your agents, and code intelligence working together. "Development" becomes handing off tasks, reviewing, verifying, and getting your hands in when needed. And "Environment" stops being a window on your computer and becomes any place where the agents run.

In their product line, this shows up on two fronts: Air inside the current IDEs to coordinate several agents beside the code, and the future JetBrains Focus, a single environment for several languages and repositories with early access planned for the start of 2027, plus extensions bringing their engine to VS Code and other editors.

## Where the human eye still makes a difference

The part that held me most in their piece, by the way, was not even the product announcement. It was the observation about maintenance.

Today an agent can easily prove that its code works now. It runs the tests, records the screen, shows the benchmark. What it still cannot guarantee is that that code will remain easy to understand and change a year from now.

And that wear is sneaky. When only humans write code, a messy system soon draws complaints from the team. When agents do the heavy work, nobody complains at lunch. The cost shows up quietly: each future task starts asking for more context, more attempts, and more tokens to deliver the same thing.

To catch that in time, you still need experienced people looking at architecture, APIs, data structures, and the system's critical paths. And there is a very human detail they mention in the middle of the piece that I fully agree with: for a small change, it is sometimes much faster to open the file and edit it yourself than to explain it to an agent. And it is even more enjoyable.

The code editor, as the place where you spend eight hours typing line by line, really is losing center stage. But understanding the code for real has not gone out of fashion. On the contrary: the faster agents produce, the more value there is in the tool and the person who know exactly how the pieces fit together.
