# Baseline academic audit — 21 Dec 2026

Source: latest reliability package's src/contentData.js (204 authored topics)
and dashboard package's src/App.js (315 syllabus topics and the actual lesson renderer).
This was a whole-file structural audit and selected content review, not a
claim that every sentence and answer has been medically verified.

| Level/Sem | Course | Ready / listed | MCQs |
|---|---|---:|---:|
|100/1|Biological Chemistry I|0/11|0|
|100/1|Biophysics|0/8|0|
|100/1|Communication Skills I|0/6|0|
|100/1|Algebra|0/12|0|
|100/1|Medical Genetics|0/12|0|
|100/1|Statistical Methods|0/14|0|
|100/1|Computer Appreciation|0/13|0|
|100/1|Cell Structure and Function|0/14|0|
|100/2|Human Anatomy|15/15|450|
|100/2|General Physiology|18/18|540|
|100/2|Biochemistry|11/11|330|
|100/2|Biological Chemistry|9/9|276|
|100/2|Medical Psychology|11/11|330|
|100/2|Communication Skills II|9/9|270|
|100/2|Lab Safety & Instrumentation|18/18|540|
|100/2|Biochemistry Practicals|8/8|240|
|100/2|Physiology Practicals|9/9|270|
|200/1|Physiology II|7/7|350|
|200/1|Physiology II Practicals|0/7|0|
|200/1|Microbiology I Practicals|3/12|150|
|200/1|Hematology I Practicals|7/12|350|
|200/1|Biochemistry II Practicals|6/6|300|
|200/1|General Pathology|10/10|500|
|200/1|Microbiology I|12/12|600|
|200/1|Biochemistry II|16/16|800|
|200/1|Hematology I|12/12|600|
|200/1|Pharmacology I|7/7|350|
|200/1|Anatomy II|16/16|800|

Baseline totals: 2,032 note steps, 2,040 theory questions, 8,046 MCQs, 612 video entries.
- 17 repeated normalised stems within topics (some same underlying question, some same stem with different options). The existing uniqueQuestions function filters repeated exact stems during quiz setup. Rewrite repeats to test different applications, not merely shuffle options.
- 355 additional cross-topic occurrences of a normalized stem across different topic records (some legitimate revision across related subjects).
- 211 note steps did not have a separate paragraph starting exactly "My Socratic question:"; 175 lacked a separate paragraph starting exactly "Crucial insight:". Some are intentionally structured consolidation steps or have variant/in-line phrasing. This is not a claim they are missing all teaching value. TopicView highlights exact paragraph prefixes.
- 303 of 612 reference entries link to YouTube search rather than a particular video. Exact videos need checking before labelling them as verified lectures.
- All baseline MCQ objects had a question, four options, valid numeric answer and explanation. A case-insensitive duplicate-options detection flagged Rh antigen E/e, which are biologically distinct, not duplicate answers. Do not auto-normalize or remove these options.
- Raw answer-position totals A=1969, B=2748, C=1811, D=1518. Some topic banks are more skewed. Existing shuffleQuestion/shuffleBank already randomises option positions in delivery; raw imbalance alone is not a live exam exploit.
- Note texts range from about 1,219 to 5,350 words. The lesson should prioritise clear mechanisms, specific clinical and laboratory interpretation, and worked examples over simply adding more paragraphs.
- Some lesson claims and existing videos warrant subject-expert review. The pilot corrects only specific claims reviewed in two topics.

## Compatible content contract
Each topic: courseId, topicIndex, title, minutes, note array with q/body,
theory array with q/a, videos array with channel/title/note/url,
mcqs array with q/o/a/w. Optional existing bonus can stay.
Each note body uses paragraphs separated by blank lines. The exact
"My Socratic question:" and "Crucial insight:" prefixes are rendered specially.
Do not shift existing step indices merely to insert new sections.

Recommended format:
- Begin each step with question and conceptual context.
- Ask the specific Socratic question in a separate paragraph.
- Explain mechanism, distinctions/clinical or lab significance and a worked case.
- Include one concise crucial insight.
- Consolidate with a case and model answer.
- Follow the existing 10-theory/30-MCQ Level 100 format and
  10-theory/50-MCQ Level 200 format for most new lessons; existing banks can
  expand with meaningful additional questions.
- Preserve earlier learning objectives and use the authorized lecture slides as
  the source of examinable scope. Verify additional medical material with reliable
  textbooks and primary guidance. No fabrication of school examination predictions.
