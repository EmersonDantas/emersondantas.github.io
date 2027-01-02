---
title: What engineering can take from the lawsuit over AI incidents
date: 2026-12-17
description: "In the suit by four U.S. states against AI companies, the pause request uses a vague criterion, but disclosing incidents and near misses touches a concrete engineering problem."
tags:
  - technology
translation: posts/incidentes-e-quase-incidentes-de-ia-verificaveis-por-terceiros
sources:
  - title: "Official press release on the lawsuit"
    by: "Rhode Island Attorney General, 2026"
    url: https://riag.ri.gov/press-releases/attorney-general-neronha-bipartisan-coalition-sue-ai-companies-seeking-independent
  - title: "New Mexico AG sues major AI companies over rogue agent risks"
    by: "Albuquerque Journal, 2026"
    url: https://www.abqjournal.com/business/new-mexico-sues-leading-ai-companies-over-catastrophic-risks-posed-by-rogue-agents/3181916
---

On December 16, 2026, attorneys general from four U.S. states — Rhode Island, Kentucky, New Mexico, and New Hampshire — filed a federal suit in the U.S. District Court for the District of Rhode Island. The complaint names entities linked to Alphabet, Anthropic, Google, OpenAI, Meta, and SpaceX, as well as Chinese companies such as Alibaba, DeepSeek, Moonshot AI, and Z.ai. It is an ongoing case, on a politicized topic in the United States. The allegations still have to be judged. I do not treat them as decided facts, and I take no side on the legal merits of the request.

According to the [official statement from Rhode Island's Attorney General](https://riag.ri.gov/press-releases/attorney-general-neronha-bipartisan-coalition-sue-ai-companies-seeking-independent), the states ask, among other measures, that the training and launch of new high-risk AIs be interrupted until the companies demonstrate, with independent verification, that the models are "reasonably safe." They also ask for disclosure of security incidents and *near misses* to independent auditors and to the public. The statement says the suit does not seek financial penalties or restrictions on ordinary commercial AI.

The two requests do not have the same concreteness. The pause depends on a criterion the statement does not define: what counts as "reasonably safe." Without a threshold of capabilities, scenarios, evidence, and a verifier, the phrase remains open. Recording incidents and near misses is more concrete: noting what failed, what almost failed, and which barrier held the impact, before the deviation becomes silent routine.

In response to the [Albuquerque Journal](https://www.abqjournal.com/business/new-mexico-sues-leading-ai-companies-over-catastrophic-risks-posed-by-rogue-agents/3181916), an Anthropic spokesperson said the company agrees that AI needs oversight, but disagrees with part of the suit's allegations. The spokesperson said the company tests models for dangerous capabilities before launch, publishes what it finds, and relies on independent evaluators. None of the other defendants responded to the newspaper's contacts that day. I record the statement as the company's position at that moment, not as a conclusion about the merits of the case.

## Why the record works inside the house

A *blameless postmortem* describes the system instead of choosing a culprit. Punishing candor empties the next report. When the error enters as data, the team names the signal that was missing, the assumption that did not hold, and the barrier that held the effect, or the one that should have held it.

The near miss teaches by the same path. In a *near miss*, the harm does not arrive because a barrier interrupts the chain: a test, a tool limit, an alarm, or a human review. Outside the record, the barrier looks dispensable, the deviation becomes an accepted exception, and the exception becomes routine.

## What changes when the record leaves the company

The request moves that habit to independent auditors and, to some extent, to the public. Without a stable taxonomy, "incident" and "near miss" become labels that each organization fills in its own way.

The first cut is the threshold. Pre-launch evaluation produces failures on purpose. Finding unwanted behavior in a dangerous-capability test is not yet an incident of a system exposed to users or to tools with effect outside the lab. Context is what separates the cases: real use, action with consequence, a barrier triggered or absent, and a deviation outside the limit the team declared acceptable.

The second cut is reproducibility. Saying that the model "behaved unsafely" does not make the case verifiable. For an auditor or another team, the minimum is the model version, the tools and permissions of that moment, the traces of the run, and the test or production environment. Without that, what remains is institutional text, complete in form and empty of evidence. I read the requirement as that of a reproducible defect: if nobody can retrace the path, the report does not sustain a conclusion.

The third cut joins transparency, abuse risk, trade secrets, and the chilling effect of legal risk. Publishing an exploitable failure before mitigation can hand a path to someone who wants to abuse the system. Opening weights, data, or containment can expose a trade secret. If frank text can become evidence against the person who wrote it, the record shrinks: less hypothesis, less uncertainty, fewer near misses, with the argument that no harm has happened yet. Internal learning and external exposure ask for separate wording and separate timing.

## What a team can structure starting now

The outcome of that suit does not exist yet. Independently of it, a team that puts models and agents into production can already record incidents and near misses with discipline. In my reading, three classes stay outside formal tickets and are the ones that teach the most.

- **Silent failures.** The output comes back wrong, incomplete, or invented, with no alarm. Whoever uses the result, or the next step, absorbs the error, and late detection enters no count at all.
- **Tool-permission deviations.** The agent tries to read, write, send, or execute beyond the task, and a policy blocks the action. The block is the barrier. Without the near miss noted, the policy looks as if real use never pressed it.
- **Human interventions that prevented harm.** Someone refused an action or interrupted the flow before the effect. Without the record, the signals the person used are lost.

The card is short: date, model version, enabled tools, context without sensitive data, what was observed, the barrier that held or was missing, the real or avoided impact, and the change that was decided. It can remain internal and still be verifiable, if another person, or an auditor, can reconstruct the case months later. External accountability then selects records that were born with evidence.

## Learning a third party can examine

The requested pause remains, in the statement, without an operational definition of what "reasonably safe" would be. The engineering question has a contour: how to turn incident and near miss into learning that a third party can examine, without vague text and without an abuse manual.

In my reading, the answer is in the artifacts — taxonomy, threshold, minimum evidence — and in a separation between what the team writes in order to learn and what it can show a third party, without losing internal candor.
