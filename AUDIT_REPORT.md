# ASCEND — Level 200 Semester 1 final content audit
24 December 2026 | Scope: local consolidated academic files and latest available local app/visual mappings.

**Status: structural checks passed for all 117 Level 200 Semester 1 topics. Academic spot-check completed; production build and exhaustive academic validation not certified.**

## Coverage
| Course | Topics | Socratic | Theory | MCQs | Note words |
|---|---:|---:|---:|---:|---:|
| Physiology II | 7 | 70 | 70 | 350 | 25,682 |
| Physiology II Practicals | 7 | 70 | 70 | 210 | 17,290 |
| Microbiology I Practicals | 12 | 120 | 120 | 420 | 33,498 |
| Hematology I Practicals | 12 | 120 | 120 | 500 | 40,250 |
| Biochemistry II Practicals | 6 | 60 | 60 | 300 | 22,072 |
| General Pathology | 10 | 101 | 100 | 505 | 35,647 |
| Microbiology I | 12 | 120 | 120 | 600 | 51,933 |
| Biochemistry II | 16 | 160 | 160 | 800 | 82,008 |
| Hematology I | 12 | 120 | 120 | 600 | 50,707 |
| Pharmacology I | 7 | 72 | 70 | 350 | 28,272 |
| Anatomy II | 16 | 160 | 160 | 800 | 49,633 |
| **Total** | **117** | **1,173** | **1,170** | **5,435** | **436,992** |

Every topic has at least 10 labelled, answered Socratic prompts, exactly 10 theory question/answer pairs, at least 30 MCQs, and three video entries. Note word counts (section titles and bodies included, assessments excluded) range from 2,160 to 5,553. Some legacy lessons contain nine prose sections with multiple answered prompts; the 50- and 55-question banks are retained.

## Corrections
- Retained the full consolidated registry: 231 keys and their order, including the previous physiology, microbiology and haematology practical rewrites. No edits to declarations outside the Level 200 Semester 1 scope.
- Corrected 85 topic declarations, including 86 previously context-dependent question stems, 42 empty video URLs, five registry/display-title discrepancies, and the Socratic labelling of existing answered consolidation questions in 64 lessons. Added one new anatomy reasoning section.
- Verified each MCQ has a non-empty stem, four distinct non-empty options, a valid zero-based answer index and a non-empty rationale. No duplicated normalised question stems within any single Level 200 Semester 1 bank. This verifies data integrity, not factual accuracy of every question.
- Corrected older explanations and linked case/assessment details for TB resistance definitions, classical CBS deficiency versus remethylation disorders, HIV staging evidence and the interpretation of platelet clumping. Clarified morphology-based identification, leukaemia lineage confirmation and selected clinical reasoning explanations.
- Filled empty video links with topic-specific YouTube search destinations, not individually vetted videos; existing populated URLs were retained.

## Visual integration
All 117 topic keys have a linked legacy Atlas illustration or topic animation in the available data (24 Atlas mappings and 98 topic-animation mappings, five overlapping). All 37 configured practical topics have a corresponding Vitro scenario. The 98 topic-animation anchors are within the relevant lesson's section bounds. This is a static mapping test, not a rendered interaction test. The package does not replace any visual-lab source files.

## Remaining limitations and release risks
1. 87 configured topics outside Level 200 Semester 1 have no content record in this snapshot (Level 100 Semester 1). See missingAll in STRUCTURAL_AUDIT.json. The full app is not academically complete.
2. 79 normalised question-stem groups recur across different topics. Some are legitimate theory/practical reinforcement; academic review is needed before using across-topic question sets. No within-topic duplicates detected by the normalisation check.
3. 30 static question banks have at least 20 answers in one option position. Ordinary practice shuffles options and remaps the correct index in the available App.js, but the daily challenge may expose source-order bias. Original answer ordering was preserved except where correction required; a future app-level fix should consistently shuffle the daily challenge and preserve question/answer mapping.
4. Some older notes contain eight or nine explicit 'Crucial insight' labels, even though there are ten answered Socratic questions. Section lengths and depth vary. No exact reading-time accuracy test, lecture-slide-by-slide verification, or independent review of all 5,435 MCQ answers was performed.
5. No complete installable repository or Supabase client configuration was available in the local snapshot, so a React production build, live deployment, login, XP, streak, mobile layout, virtual-lab rendering, and database migration were not tested here. No changes to authentication, database, UI or secrets.
6. Laboratory procedures are educational: follow lecturer-approved/local SOPs, validated methods and appropriate supervision rather than treating notes as a clinical protocol.

## Academic spot-check references
- WHO, XDR-TB: https://www.who.int/news-room/questions-and-answers/item/tuberculosis-extensively-drug-resistant-tuberculosis-(XDR-TB)
- WHO, MDR/RR-TB: https://www.who.int/news-room/questions-and-answers/item/tuberculosis-multidrug-resistant-tuberculosis-%28MDR-TB%29
- GeneReviews, homocystinuria due to CBS deficiency: https://www.ncbi.nlm.nih.gov/sites/books/NBK1524/
- NIH, AIDS definition: https://clinicalinfo.hiv.gov/en/glossary/acquired-immunodeficiency-syndrome-aids
- Laboratory haematology recommendations, suspected EDTA-induced pseudothrombocytopenia: https://pmc.ncbi.nlm.nih.gov/articles/PMC11493459/

## Validation and deployment
- JavaScript syntax and actual module import passed. Registry keys and order were compared against the source; all unrelated declarations were preserved.
- Original consolidated content SHA-256: 39aae3c5996c2f90fc392901a7de07ee5698a0978b6e1ed4382378f23623fd3a
- Replacement content SHA-256: 663e6541d8121ff8d6c320585d417624b64b561b11d52dfc6f8c17de81290928
- See TOPIC_AUDIT.csv for counts by topic; STRUCTURAL_AUDIT.json for detected risks and repeated groups; VISUAL_MAP.json for individual topic visual references; CHANGE_LOG.json for the targeted correction log.
- Replace only src/contentData.js. If your current repo has independent edits after the last practical-note release, merge rather than overwrite. Run the project's build and deploy a Vercel preview; check representative notes and assessments, practical stations, Google and password login, mobile/desktop and XP/streak using test accounts. Start a fresh quiz to verify corrected questions rather than relying on a saved prior quiz session. No SQL migration is needed for this notes-only update.
