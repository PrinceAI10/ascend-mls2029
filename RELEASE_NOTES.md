# ASCEND Exam Command Centre
24 December 2026

The existing Course Mastery route is expanded and relabelled Exam centre, not duplicated.
- January 25, 2027 countdown and daily suggested topic target derived from the number of available unassessed topics and topics below 70% divided by remaining calendar days. Unpublished topics are explicitly excluded. This is a planning heuristic, not a prediction.
- Existing time-budgeted daily revision plan, adaptive practice, low-score recommendations, smart flashcards and course mastery. Past questions link to the existing Passco route.
- Timed formative mock exams: all current courses or one course; 30, 60, or 100 questions with 36, 72 or 120 minutes respectively. If a bank has fewer unique valid questions, a shorter paper and proportional time are offered.
- Round-robin across course/topic pools; normalized identical stems excluded, correct option text preserved. Options with positional dependencies are protected using the previous reliability release helper.
- Question map, clear/change answer, navigation, submission confirmation, countdown, expiry, saved attempt, score and missed/unanswered question explanations. Weak-topic result links open the existing source notes.
- Local persistence per account and semester. Changed question banks invalidate incompatible saved papers. Current attempt/result only; no cross-device sync, protected exam mode, proctoring or official exam prediction. Time is based on device wall clock. Scores remain formative and do not change XP, official topic best scores, leaderboard or attendance.
- Gold/blue and existing theme variables only; no independent new colours or top-level tab.

## Verification
JavaScript/JSX transform, source preservation, 288 simulated mock papers (18,240 question instances) from all eleven Level 200 Semester 1 modules, correct answer mapping, no identical normalized stems within papers, restoration, time expiry and simulated UI callback testing passed. See QA_RESULTS.txt.
The available local source is not a full installable application repository. Full React production build, live authenticated workflow, responsive browser testing and real device persistence must be verified using the user's existing repo and Vercel preview. Academic validity of the existing banks is not re-audited in this release.
