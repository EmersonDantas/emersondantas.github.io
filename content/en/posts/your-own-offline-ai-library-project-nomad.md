---
title: "Your own offline AI library: what Project NOMAD makes real"
date: 2026-12-18
description: "When the cloud goes down, how much of our memory goes with it? Project NOMAD joins Wikipedia, manuals, maps, and your documents with local AI and RAG — a concrete picture of what already fits on your machine."
tags:
  - technology
translation: posts/ia-local-resolve-o-acesso-offline-nao-a-resposta
sources:
  - title: "Se prepare para ficar offline"
    by: "Atila Iamarino, YouTube, 2026"
    url: https://youtu.be/roBT2QJt7eY
  - title: "Project NOMAD"
    by: "Crosstalk Solutions"
    url: https://www.projectnomad.us
  - title: "Why I Built Project NOMAD"
    by: "Crosstalk Solutions"
    url: https://www.projectnomad.us/story
  - title: "project-nomad"
    by: "Crosstalk Solutions, GitHub"
    url: https://github.com/Crosstalk-Solutions/project-nomad
  - title: "project-nomad: release notes"
    by: "Crosstalk Solutions, GitHub"
    url: https://github.com/Crosstalk-Solutions/project-nomad/blob/main/admin/docs/release-notes.md
  - title: "llama.cpp"
    by: "ggml-org, GitHub"
    url: https://github.com/ggml-org/llama.cpp
  - title: "GGUF"
    by: "ggml-org, GitHub"
    url: https://github.com/ggml-org/ggml/blob/master/docs/gguf.md
  - title: "Which Quantization Should I Use? A Unified Evaluation of llama.cpp Quantization on Llama-3.1-8B-Instruct"
    by: "Uygar Kurt, 2026"
    url: https://arxiv.org/abs/2601.14277
  - title: "Contextual retrieval in AI systems"
    by: "Anthropic, 2024"
    url: https://www.anthropic.com/news/contextual-retrieval
  - title: "Lost in the Middle: How Language Models Use Long Contexts"
    by: "Nelson F. Liu et al., 2023"
    url: https://arxiv.org/abs/2307.03172
---

On December 11, 2026, Atila Iamarino, a Brazilian science communicator, published the video [Se prepare para ficar offline](https://youtu.be/roBT2QJt7eY) ("Prepare to go offline"). He talks about the service outages of November, and about a dependence we carry without noticing: how much of daily life hangs on critical infrastructure, often tended by small teams. When that piece goes down, it takes a lot with it.

The video does not talk about Project NOMAD, or local AI, or RAG. The bridge is mine. What it lit up was a very human question: how much of our memory, and of the way we reason with it, now depends on the cloud staying up? The recipe, the map, the manual, the encyclopedia entry we were about to open. It is not only an app that disappears. It is access to what people have already written.

## A library that lives at home

The most concrete answer I know to that question has a name, a history, and code. [Project NOMAD](https://www.projectnomad.us), *Node for Offline Maps, Archives, and Data*, is open under the Apache 2.0 license on [GitHub](https://github.com/Crosstalk-Solutions/project-nomad). Chris Sherwood, of Crosstalk Solutions, started the project in 2025. The repository has already passed 45 thousand stars. For me, the number says that a lot of people recognized the same lack.

On the page [Why I Built Project NOMAD](https://www.projectnomad.us/story), he tells where the idea came from. Part of it was born from work with the Information Technology Disaster Resource Center, the ITDRC, in situations where the network had just failed. Part of it was born from an honest confession: he himself had become dependent on the internet and, increasingly, on large language models. He wanted a way to cushion that loss, whatever the reason.

What frustrated him about older solutions was simple. After you bought an offline library, it stayed frozen in time. A snapshot, and that was it. He wanted the opposite: a collection that stays updated until the exact instant the connection drops, so the copy that remains with you is the most recent one it was possible to keep.

What moves me, reading the project, is how that becomes something you can use. A simple web interface, in Docker containers, on your own computer. No telemetry. Without leaving the home network. Inside it goes English Wikipedia, from the smaller editions, text only, up to the complete one with images, about 125 GB. Offline maps go in, with OpenStreetMap data served by ProtoMaps. Khan Academy courses go in, through Kolibri. Medical references and practical manuals go in, such as the iFixit files, which the project even indexes. And your PDFs go in, the documents that exist only on your desk.

His sentence, on the same page, describes the leap with a clarity I would not trade for a spec sheet. Having a copy of Wikipedia is one thing. Having an assistant that reasons over that content and pulls what matters for your situation is another level. In NOMAD, that assistant is optional, and it is local. It can be Ollama, or a compatible server such as `llama.cpp`. Search is RAG, via Qdrant, and the index covers both your documents and the offline libraries. The answer cites the source. You open the page and check. The library remains the library.

## Talking with what is already on disk

For a long time, keeping Wikipedia at home was synonymous with a huge, mute archive. What made the other scene possible was being able to talk with that archive without sending the question outside.

Open-weight models got leaner. [llama.cpp](https://github.com/ggml-org/llama.cpp) made inference viable with little ceremony, and the [GGUF](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md) format packs the quantized model into a single file. Intermediate quantization, in the 4-to-5-bit range, shrinks the model by about 65% to 70% and preserves almost all of the reasoning capacity. Uygar Kurt's preprint, [Which Quantization Should I Use?](https://arxiv.org/abs/2601.14277), from January 2026, measures that on a single model, on a large server. What I take to the home desk fits in one sentence: compressing too far, down to the most aggressive 3 bits, already charges the price when the model needs to think in steps.

The part I find beautiful comes next. Dumping millions of pages onto a disk creates a dead archive. RAG is what turns that disk into a living library you can talk with. If the collection fits entirely in context, under 200 thousand tokens, about 500 pages, it does not even need search: it goes straight into the prompt. When it grows, the care is that of someone organizing a real shelf. The excerpt cannot arrive orphaned, without the subject and without the period. Searching by meaning and searching by the exact word complete each other, as the [Anthropic note on Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) showed, in 2024, written by the same vendor of the model that generates that context. And the most useful excerpt needs to sit where the model pays attention, at the beginning or the end, not lost in the middle, which is the pattern of [Lost in the Middle](https://arxiv.org/abs/2307.03172), from 2023, with the models of that year.

NOMAD treats that care as routine, not as a thesis. In the [release notes](https://github.com/Crosstalk-Solutions/project-nomad/blob/main/admin/docs/release-notes.md) there is a relevance floor, so search can refuse a loose excerpt; the citation of the document and the date under the answer; and a fix so the assistant stops saying it found no context when the context was already there.

## What stays on your desk

There is a preparation cost, and the project is more honest because of it. Everything has to be downloaded and arranged before the outage, and power is required: the computer and the home network still need electricity. The library itself opens on a modest PC. The local assistant asks for hardware that matches the model. A small model already holds a conversation. A model in the range of 8 billion parameters, more agile, asks for more memory and runs better with a GPU. The interface, and most of what comes ready, is still in English. And there is no login. NOMAD was made to live protected on your local network, not open on the internet.

When I put Atila's video and Chris's story together, what remains is not an emergency plan. It is a direction. Leaving a distant, opaque service, and arriving at a personal, transparent tool under our control. A copy of common memory, updated until the last instant the network existed, with an assistant that points to the page it took the sentence from. That already fits on the machine sitting on your desk.
