# StudentQuest algorithm contract and implementation audit

Updated December 7, 2026. Core scoring is implemented locally. Live enrichment is staged, disabled, and not deployed.

## Approved scoring contract

| Pillar | With SAT/ACT | Explicit test-optional |
| --- | ---: | ---: |
| Academics | 42% | 45% |
| Activities | 25% | 30% |
| Testing | 12% | 0% |
| Essay | 8% | 10% |
| Recommendations | 3% | 5% |
| Improvement | 10% | 10% |

Missing evidence contributes zero; weights are never redistributed among completed sections. Test-optional is an explicit choice, not inferred from missing scores. Existing senior-only essay eligibility remains; its reserved weight is not redistributed.

Testing is 85% standardized tests plus 15% AP/IB. The better SAT/ACT result is used; entering both does not double-count. Perfect SAT/ACT alone gives 85 Testing and 10 displayed OVR (the weighted raw total is 10.2, floored by the existing display rule). Perfect AP/IB alongside that yields 100 Testing and 12 OVR when all other pillars are empty.

Academics uses equal quarters for unweighted GPA, weighted GPA, course rigor, and class rank. GPA scales are persisted. Recommendations use 80% relationship strength and 20% source strength; missing source evidence receives no points. Improvement uses 35% GPA, 25% activities, 30% rigor, and 10% class rank, based on changed underlying evidence rather than derived score-chart history.

Home, Metrics, Questy context, account saves/restores, and score projections use the canonical scoring functions. Previously cached totals are not authoritative. Onboarding activity and recommendation inputs feed the same scoring path.

## Discover

All ranked decks use 70% admissions fit and 30% preferences. Admissions model v2 replaces the earlier hard-cutoff formula following user authorization. It applies `sigmoid(logit(acceptanceRate/100) + (OVR-75)/20)`. The anchor 75 and scale 20 are explicit provisional product assumptions, not learned coefficients. Scores are continuous before display rounding, selective schools retain low estimates, and OVR 100 cannot guarantee admission. Display bounds are 0.1–99.9%; these are resolution guards, not confidence intervals. Missing, zero, or invalid rates remain unavailable. Institutional acceptance rates are not individual applicant-pool baselines: outcome data and calibration are required before claiming validated probabilities.

Structured preference weights are 10% ownership, 30% campus life, 30% setting, 20% size, and 10% nearby amenities. Active preferences determine the denominator; no preferences means a neutral score. Missing requested soft evidence earns no match credit and is marked as waiting. Ownership, setting, and size are soft preferences.

Hard constraints reject unknown evidence instead of assuming a match: residency, required major, cost, aid, format, religion, and student-body policy. Cost uses total attendance cost, not tuition alone. Public out-of-state estimates adjust the published total by the tuition difference when explicit totals are absent. A precise distance filter requires actual home and school coordinates; state centroids are not treated as precise evidence. New optional constraints are supported by the engine but not all are exposed by the current filter UI. Home geocoding remains a setup/UI gap.

The server catalog endpoint strips large raw Scorecard records and extracts program titles. Raw college searches remain searchable; an ineligible result does not receive a matching percentage. Missing program data can substantially reduce eligible recommendations; ingestion coverage must improve rather than bypassing constraints.

## Temporary rubrics and gaps (approved to retain)

- Course rigor: existing course-name/level heuristics and course-count fallback; optional explicit 0–10 rating supported. No live AI course assessment.
- Activities: existing duration, role, and impact heuristics. No verified school-cohort ranking dataset.
- Essay: existing six-rating rubric, senior eligibility. Word count no longer substitutes for quality. No new automated essay grader.
- Recommendations: existing relationship rubric; source-strength assessment is not automated.
- Improvement: existing growth rubric applied to separately tracked evidence. No historical academic records are fabricated.
- The exact numerical rubrics require a later approved specification and validation against real examples.
- Current scores are computed in the browser. This does not protect proprietary scoring logic from inspection or manipulation. Server-authoritative scoring and migration of persisted records require a separate backend rollout; this change does not claim to make the formula secret.

## Prepared enrichment, not active

See [enrichment setup](ENRICHMENT_SETUP.md). The existing catalog's 16-number preference vectors are not assumed to be OpenAI embeddings. New model-versioned storage, authenticated matching, request budgeting, and a dry-run ingestion script are prepared. No database migration, paid API call, or production deployment was performed. The browser continues to use structured preferences; semantic ranking activation and its exact internal blend await reviewed data and validation. The overall Discover 70/30 split must remain unchanged.

## Admissions model v2 validation and remaining limitations

Monotonicity, finite bounds, selective-school regression, baseline anchoring, and shared consumption are tested. These tests establish implementation behavior, not predictive accuracy. Do not optimize coefficients simply to increase displayed chances. A later calibration dataset needs consented anonymized outcomes, application year/round, school and program, residency, and complete profile features. Split by time, evaluate reliability curves, Brier score and log loss, and audit performance across populations before release as probabilities. Unknown evidence and incomplete profiles must not be interpreted as confirmed lack of achievement.

Harvard states there is no admission formula: https://college.harvard.edu/resources/faq . Stanford describes holistic review and no minimum GPA: https://admission.stanford.edu/apply/overview/ . These sources justify avoiding guarantees; they do not validate our coefficients.

### Onboarding evidence follow-through (December 8, 2026)
- Recommender forms edit canonical `letters` and the legacy `recs` together. Relationship and observed-example text use the existing provisional recommender rubric; source strength is not invented.
- Activity role, results, duration and optional hours are entered explicitly. Onboarding updates replace matching canonical activity cards; deselected categories and removed activities no longer retain stale points. Deletion remaps index-keyed details by activity name.
- Incomplete activity details do not earn onboarding activity points. Names/category selections alone earn none. Hours are retained but do not add an undocumented scoring bonus.
- The growth step explains evidence-based growth instead of offering self-rating sliders that do not drive the canonical calculation. Completion saves explicitly with an error/retry path.
- Regression coverage verifies edits, deletions, category deselection, canonical persistence round trips and overall updates. Existing activity/letter heuristics remain provisional, not independently validated assessments.
