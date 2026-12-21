# ASCEND registry repair

Extract into the root of the existing ASCEND project and replace src/App.js and src/contentData.js. App.js is byte-for-byte identical to your latest upload; it already has the correct course IDs. The only content change is restoration of the missing self-contained T_BC1_ELEMENTAL_COMPOSITION_EXPANDED declaration. Keep the rest of the project intact.

Run npm run build and deploy if successful. No SQL or account changes. A browser/production build was not run in this environment.

Audit: 28 course IDs, 318 outline positions, 210 unique registered topics, 108 not-yet-authored outline positions. All registered values resolve and match courseId/topicIndex. No duplicate registry keys, missing constants, unregistered T_* declarations, or structurally invalid lesson/assessment fields. 8,189 MCQs and 2,101 theory questions, 2,096 note sections. The full App JSX transform passed. The user-provided source is unchanged except for restoring the missing lesson. The validation covers code/registry/data shapes, not a full factual review of every lesson.
