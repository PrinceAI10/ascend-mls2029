# ASCEND — Production reliability update
24 December 2026

## Changes
- Daily Challenge keeps each day's existing seeded question selection and independently shuffles option order using the course, date and source question identity. The correct answer index is remapped.
- Safe migration of matching legacy same-day cached challenge answers to the new positions, with validation of question set, correct answer text and option set. Mismatched sessions are discarded, not scored.
- Home progress checks the validated current/legacy session rather than counting stale answers.
- Standard topic quiz shuffling and Adaptive Practice use the same meaning-preserving option ordering function. Position-dependent options or explicit answer-letter references keep their original order. Adaptive question identity and selection rules remain intact.
- The 231-topic content registry, latest notes file, course routing, XP awards, attendance, database code and authentication functions are unchanged.

## Automated results
See QA_RESULTS.txt. Tested 1,302 daily sets across 21 populated course IDs over 62 days (6,510 question instances), including correct-answer text, stable selections, all four old answer positions, migration and stale-state rejection. New option positions A/B/C/D: 1,652/1,565/1,677/1,616 in sampled instances. 30 position-dependent instances remained protected; some ordinary permutations also naturally retain their original order. Tested all three JavaScript/JSX transforms. Existing attendance and progress-sync unit tests passed.

## Live smoke check
The current deployed site loaded, displayed the Christmas greeting, and opened the login screen with recommended Google sign-in and email/password fields. Passwordless recovery opened, then returned to email login. No email was sent, no account was created, no password was entered and no student data was altered. The updated source here has not yet been deployed. Authenticated functional testing, mobile rendering, full production build and real database replication remain pending; the available source snapshot does not include the full repository and all required runtime dependencies/configuration. Test after applying the patch.

## Scope
Existing Course Mastery already provides an adaptive session, daily revision plan and readiness estimates. This release strengthens those existing features rather than creating another overlapping screen. No complete academic accuracy claim or additional academic notes are included.
