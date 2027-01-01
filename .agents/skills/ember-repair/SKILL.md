---
name: ember-repair
description: Audit Ember, challenge proposed fixes, implement with two workers and independently review in a five-agent loop.
---

Coordinate five distinct agents. Verify model availability and start each with fresh context, repository path, applicable instructions and relevant evidence. Stage roles within concurrency limits. Reuse agents for revisions.

1. Have an auditor (gpt-6.2-sol) survey the repository and baseline checks. Rank reproducible defects with locations, impact, proposed fixes and regression cases. Keep a backlog and identify untested areas.
2. Give a critic (gpt-6.2-sol) the proposals and relevant code. Require counterexamples, compatibility checks and a verdict per fix. Return objections to the auditor for revision and repeat critique until accepted. Defer unresolved decisions explicitly.
3. Only then assign two gpt-6-luna workers disjoint files and approved acceptance tests. Preserve existing edits. Require focused tests and reports. Serialize shared dependencies and send material design changes back through critique.
4. Run combined checks using project scripts. Give a separate reviewer (gpt-6.2-sol) the diff including new files, test results and acceptance criteria. Require independent inspection, severity, concrete regressions and a verdict.
5. Feed findings into the next audit before starting another batch. Continue until agreed scope passes review or a concrete blocker remains. Report coverage, outstanding risks and verification limits. Keep changes local unless publishing is requested.
