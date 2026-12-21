# ASCEND — Mobile & Desktop Layout Fix
21 December 2026

## Install
1. Back up the current project (or commit your current changes to Git).
2. Extract this ZIP into the existing ASCEND project root. Replace:
   - src/App.js
   - src/dashboardStyles.js
   - public/sw.js
3. Keep your existing src/contentData.js (including the newest academic content),
   authentication/progress modules, package files, assets and environment settings.
   This is an incremental update on top of the previous dashboard/reliability release.
4. Run npm run build in the project. If successful, commit and deploy to Vercel.
   For installed PWA users, close/reopen ASCEND once the new worker updates.
   No database SQL, data reset, or credential changes are required for this update.

## What's changed
- Restored the original ASCEND homepage banner and its exact original slogan:
  "Understand the mechanism, and recall takes care of itself."
- Gold, bold ASCEND wordmark, original ascending bar logo, original founder credit.
- Header controls use their own row on narrow screens and can wrap.
- Resume, exam countdown, metrics, course cards, daily challenge, study tools,
  review, weak topics, duo streak, weekly recap and calendar use flexible sizing.
- Uses established ASCEND gold/blue theme tokens; functional semantic colors and
  existing rank styles outside the homepage remain intact.
- Existing Christmas/New Year schedule and 25 January 2027 exam date are unchanged.
- Cache version v7; no changes to caching strategy.

## Verification
Source parsed and fully transformed with Babel. JSX fixture tests passed for
banner, navigation, course counts/filters, long names, review/weak-topic cards,
duo-streak states and recap. Compared against the previous release to confirm
the underlying account and exam/seasonal logic is retained.

A real mobile/desktop browser render and production npm build could not be run
in this environment. Before deploying publicly, check 320, 375, 390, 768 and
1280 pixel widths, both themes and the large-text setting. Check the menu,
installation/notification controls, expand the calendar, and test duo-streak
join/pending/active views. Verify the production site after the build.
