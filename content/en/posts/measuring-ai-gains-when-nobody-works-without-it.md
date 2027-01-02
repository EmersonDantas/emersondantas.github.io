---
title: Measuring AI gains when nobody works without it
date: 2026-12-14
description: "METR had to redesign its AI productivity study because developers would no longer work without the tool. When comparing with and without suffers from selection bias, a different kind of evidence is needed."
tags:
  - technology
translation: posts/medir-ganho-com-ia-quando-ninguem-trabalha-sem-ela
sources:
  - title: "We are Changing our Developer Productivity Experiment Design"
    by: "METR, 2026"
    url: https://metr.org/blog/2026-02-24-uplift-update
  - title: "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity"
    by: "METR, 2025"
    url: https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
---

In February 2026, the research organization METR published a note explaining why it had to redesign its experiment on developer productivity with artificial intelligence ([We are Changing our Developer Productivity Experiment Design](https://metr.org/blog/2026-02-24-uplift-update)). The reason was not a lack of infrastructure or a defect in the instrumentation: developers simply no longer wanted to work without AI.

The episode deserves attention because it goes beyond academic curiosity. It exposes a concrete methodological problem that also shows up inside companies: when a tool becomes a standard part of the workflow, the traditional way of trying to measure its effect starts to fail.

## From the surprising 2025 result to the collapse of the sample

To understand the redesign, it helps to recall the starting point. In July 2025, METR published the study [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), based on data collected between February and June of that year. Sixteen experienced developers, working in mature open source repositories they had known for years, submitted 246 real tasks. Each task was randomly assigned to one of two conditions: AI allowed or AI forbidden.

In that snapshot of early 2025, the result contradicted both expert forecasts and the participants' own intuition: with AI allowed, tasks took 19% longer to complete (with a confidence interval between +2% and +39%).

To track how that effect evolved with more recent tools, METR started a new round from August 2025, expanding the participant group. That is when the experimental design — the same random assignment between working with and without AI — began to break from the inside.

## Selection bias in two layers

The update published by METR describes two mechanisms that compromised the reliability of the data in the new round.

The first appeared in recruitment and retention: a larger share of developers refused to take part in the study because they did not want to do half of their tasks without AI, even while being paid 50 dollars an hour to work on demands they themselves chose. In statistical terms, the professionals most convinced of the tool's value started dropping out of the sample.

The second mechanism happened among those who agreed to participate. In an internal survey conducted by METR itself, between 30% and 50% of developers said they stopped submitting certain tasks to the experiment because they did not want to risk having to execute them without AI. In other words, exactly the problems where the tool brings the greatest gain tended to be filtered out before the random assignment even happened.

The raw numbers from the new round did suggest some acceleration — an estimated 18% reduction in time among participants returning from the original study and 4% among newly recruited ones, both with wide confidence intervals that cross zero. Even so, METR itself was direct in concluding that the data had become too weak to quantify the real size of the gain, even while judging that it is probably larger today than what was observed in early 2025.

## Why individual perception does not solve it either

When a controlled experiment between "with" and "without" loses practical validity, the most common reaction inside organizations is to drop formal measurement and lean on the teams' own perception: asking whether people feel more productive.

The problem is that METR's first study had already made clear how misleading that self-report is. Before starting the tasks in 2025, developers predicted that AI would reduce their execution time by 24%. After finishing the work — when the clock showed they had been 19% slower — they still believed AI had sped them up by 20%.

The feeling of fluidity is legitimate: getting off the blank page faster, typing less repetitive code, and receiving immediate suggestions reduces the friction perceived during the task. But a reduction in local friction does not guarantee a reduction in the total time until a correct change reaches production.

## What evidence to require before promising acceleration

If artificially comparing a "with AI" group against a "without AI" group creates friction and selection bias, and trusting only perception surveys produces obvious distortions, what evidence should an engineering team require before promising a productivity gain?

The more solid path usually leaves the isolated per-task experiment and moves to longitudinal observation of the delivery flow itself — evaluating metrics together, never a single loose number:

- **End-to-end cycle time:** measure the full interval between the start of a demand and its entry into production, including review, tests, and adjustments, instead of looking only at initial writing time or the volume of generated lines.
- **Rework and stability after delivery:** track whether a faster pace of pull requests comes with more reversions, reopened bugs, or production incidents. Higher volume with more rework is not a net gain.
- **Review cost and internal queues:** observe whether acceleration in code creation is merely transferring effort to more experienced reviewers and increasing wait time on open pull requests.
- **Maintainability over the following weeks:** check whether delivered changes remain easy to extend and test when the team returns to the same module months later.

METR's methodological retreat is a good example of scientific honesty: recognizing that a measuring instrument stopped capturing the phenomenon well, instead of defending a fragile number. When nobody accepts working without the tool anymore, comparing "with" and "without" stops being the useful question. Before promising an acceleration to the team or the company, the more responsible step is to define in advance which operational evidence — measured in the real flow of delivery and quality — will be enough to sustain that promise.
