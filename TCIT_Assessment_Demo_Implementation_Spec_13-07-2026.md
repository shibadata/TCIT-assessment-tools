---
title: 'TCIT ESG Assessment Demo with Three Standalone Flows'
slug: 'tcit-esg-assessment-demo-three-flows'
created: '2026-07-13'
status: 'done'
review_stage: 'implementation-complete-local-demo'
stepsCompleted: [1, 2, 3]
tech_stack:
  - 'Vite'
  - 'React'
  - 'TypeScript'
  - 'React Router HashRouter'
  - 'Recharts'
  - 'Static hosting on GitHub Pages'
  - 'Google Apps Script Web App'
  - 'Google Sheets'
  - 'Python 3 + openpyxl for read-only workbook extraction at build time'
  - 'Vitest + React Testing Library'
files_to_modify:
  - 'demo/package.json'
  - 'demo/vite.config.ts'
  - 'demo/index.html'
  - 'demo/src/main.tsx'
  - 'demo/src/App.tsx'
  - 'demo/src/config.ts'
  - 'demo/src/styles.css'
  - 'demo/src/types/assessment.ts'
  - 'demo/src/data/instruments/esms.json'
  - 'demo/src/data/instruments/gpas.json'
  - 'demo/src/data/instruments/tccs.json'
  - 'demo/src/lib/scoring.ts'
  - 'demo/src/lib/validation.ts'
  - 'demo/src/lib/draft.ts'
  - 'demo/src/lib/submit.ts'
  - 'demo/src/components/*'
  - 'demo/scripts/extract-instruments.py'
  - 'demo/apps-script/Code.gs'
  - 'demo/apps-script/InstrumentManifest.gs'
  - 'demo/apps-script/header-row-raw.txt'
  - 'demo/apps-script/SETUP.md'
  - 'demo/README.md'
  - 'demo/HANDOFF.md'
  - 'demo/.github/workflows/deploy.yml'
  - 'demo/src/**/*.test.ts(x)'
code_patterns:
  - 'Single static frontend repository with one deployment URL'
  - 'Three route-driven standalone assessment modules sharing reusable UI components'
  - 'Static, versioned question configuration derived from canonical Excel workbooks'
  - 'Bound Apps Script write-only endpoint modeled on the TCIT TNA repository'
  - 'Frontend and Apps Script both validate instrument, schema version, question IDs, completed rounds, and score ranges'
  - 'One batch setValues write per submission under LockService'
  - 'Browser localStorage draft keyed by instrument and submission ID'
test_patterns:
  - 'Vitest unit tests for config integrity, scoring, classification, validation, and payload shape'
  - 'React Testing Library component tests for navigation, draft restore, round switching, and submit states'
  - 'Manual Apps Script smoke test only after Shiba approval, following the TNA SETUP pattern'
---

# Tech-Spec: TCIT ESG Assessment Demo with Three Standalone Flows

**Created:** 2026-07-13

## Overview

### Problem Statement

The three TCIT assessment workbooks are currently standalone Excel-based options. They are difficult to demonstrate attractively and are not suitable for a shared user experience because users would otherwise open and edit workbooks directly. TCIT needs a lightweight web demo that presents all three options under one URL while preserving each option's independent questions, scoring scale, calculations, and result presentation.

### Solution

Build one static Vite/React demo application with a persistent left sidebar and three route-based assessment flows: ESMS, GPAS Readiness, and Green Port TCCS 02:2022. Question definitions are versioned frontend configuration derived from the three canonical Excel workbooks. Completed submissions are sent through a bound Google Apps Script Web App to separate raw tabs in one Google Spreadsheet, following the established TCIT TNA repository pattern.

### Scope

**In Scope:**

- One repository, one deployment URL, and three independently navigable assessment routes.
- Reusable assessment UI with section navigation, rubric-based score selection, evidence notes/URLs, progress, results, and local draft persistence.
- Exact question content, score ranges, section calculations, overall calculations, and classifications from the three canonical Excel workbooks.
- Google Apps Script submission endpoint with server-side validation and batch writes to Google Sheets.
- Separate raw data tabs for ESMS, GPAS, and TCCS submissions.
- Demo-ready visual design, responsive behavior, setup documentation, and a no-backend demo mode.

**Out of Scope:**

- Production authentication, authorization, SSO, RLS, Supabase, realtime collaboration, and multi-user workflow.
- Uploading evidence files or managing document storage; the demo accepts evidence notes and optional URLs only.
- Merging or normalizing the three assessment instruments into one methodology.
- Modifying the canonical questions, scales, formulas, or classifications in the source workbooks.
- Production backup, disaster recovery, formal audit trails, approval workflow, or production use with confidential TCIT data.

## Context for Development

### Codebase Patterns

- Confirmed clean slate: `D:/OneDrive/Documents/_Work/ESG/TCIT/Assessment-kit/demo/` contains no legacy application code. The implementation can use a clean Vite/React/TypeScript structure.
- Use the existing TCIT TNA repository as the reference implementation for GitHub Pages deployment, frontend-to-Apps-Script submission, bound script permissions, `text/plain;charset=utf-8` POST requests, demo mode, localStorage drafts, FE/server double validation, `LockService`, and setup documentation.
- Do not copy the TNA single-file architecture literally. This demo contains 112 questions and three independent instruments, so use reusable React components and generated per-instrument JSON configuration.
- Use `HashRouter` so direct navigation works reliably on GitHub Pages without a custom 404 fallback. Required routes are `#/`, `#/esms`, `#/gpas`, and `#/green-port-tccs`.
- Keep question content in source-controlled generated configuration; Google Sheets stores submissions only. A read-only Python/openpyxl extractor must derive question titles and rubric descriptions from workbook data-validation cells and merged scoring ranges to avoid manual transcription errors.
- Persist incomplete drafts in the browser and write to Google Sheets only after final submission. The draft key must include instrument ID and schema version.
- Each question stores two optional score rounds matching the workbook columns: `self` and `independent`. Evidence note and evidence URL are shared per question, matching the single evidence/notes column in each workbook.
- A submission may contain one complete round or both complete rounds. A partially completed round must block final submission. Results compare rounds only when both are complete.
- Google Sheets uses three tabs with one common long-table schema: `ESMS_Raw`, `GPAS_Raw`, and `TCCS_Raw`. Apps Script writes one row per question per completed round using one `setValues()` batch call.
- Apps Script is append-only and exposes no read/update/delete endpoint. It validates a manifest of permitted question IDs, section IDs, score ranges, expected counts, and schema versions before writing.

### Files to Reference

| File | Purpose |
| ---- | ------- |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/workshop/TNA-TCIT-ESG-2026/HANDOFF.md` | Existing demo repository context and operating decisions |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/workshop/TNA-TCIT-ESG-2026/index.html` | Existing static frontend and demo-mode pattern |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/workshop/TNA-TCIT-ESG-2026/apps-script/Code.gs` | Existing bound Apps Script submission pattern |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/workshop/TNA-TCIT-ESG-2026/apps-script/SETUP.md` | Existing deployment and Sheet connection instructions |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/Assessment-kit/structure_TCIT-ESMS-Assessment.md` | Structural map of the ESMS workbook |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/Assessment-kit/structure_TCIT-GPAS-Readiness_1.md` | Structural map of the GPAS workbook |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/Assessment-kit/structure_TCIT-GreenPort-Assessment-TCCS022022.md` | Structural map of the TCCS workbook |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/Assessment-kit/TCIT-ESMS-Assessment.xlsx` | Canonical ESMS instrument |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/Assessment-kit/TCIT-GPAS-Readiness_1.xlsx` | Canonical GPAS instrument |
| `D:/OneDrive/Documents/_Work/ESG/TCIT/Assessment-kit/TCIT-GreenPort-Assessment-TCCS022022.xlsx` | Canonical TCCS Green Port instrument |

### Technical Decisions

- The application is a demo, not a production assessment platform.
- Each assessment route selects exactly one standalone instrument and never combines scores across instruments.
- Instrument facts confirmed from the canonical workbooks:
  - ESMS: 53 questions across 9 sections, score range 0–5, section means only, no workbook-defined overall classification.
  - GPAS Readiness: 29 questions across 9 sections, score range 1–5, section means plus an overall mean and five readiness bands.
  - TCCS Green Port: 30 questions across 10 sections, score range 1–5, section means plus an overall mean and five Green Port bands.
- Frontend preview calculations are acceptable because the formulas are simple and visible in the source workbooks; Apps Script must independently recalculate section scores, overall scores where defined, and classifications before writing.
- Google Sheets is connected through a bound Apps Script Web App, not directly through the Google Sheets API from the browser.
- The frontend token follows the TNA demo pattern and is not treated as a secret or production security control.
- Evidence is limited to a text note and optional URL. File upload, Google Drive automation, Auth, Supabase, realtime, and production workflow remain out of scope.
- Use a persistent desktop sidebar; collapse it into a compact top navigation/drawer on mobile. Within an instrument, use section navigation and rubric cards rather than a single 53-question page.
- Use a segmented round switch (`TCIT self-assessment` / `Independent assessment`) within the same local assessment draft. The results page shows one or two series depending on completed rounds.
- Use a radar chart for section comparisons and an accessible score table. GPAS/TCCS also show the exact overall band from the workbook. ESMS must not invent an overall maturity label.
- Reuse the TNA teal visual system as a reference, but create a component-based responsive layout suitable for three instruments.
- The common Sheet header is: `timestamp`, `submission_id`, `instrument_id`, `schema_version`, `round_type`, `section_id`, `section_order`, `question_id`, `question_order`, `score`, `evidence_note`, `evidence_url`, `section_score`, `overall_score`, `classification`, `session_id`.
- FE creates and persists `submission_id`; Apps Script rejects or returns success without a second write when that ID already exists in the target raw tab.
- The final implementation spec will be written to `D:/OneDrive/Documents/_Work/ESG/TCIT/Assessment-kit/demo/` and the Assessment-kit `_FLOW.md` will be updated after completion.

## Implementation Plan

### Tasks

- [ ] Task 1: Scaffold the standalone demo repository and GitHub Pages build
  - Files: `demo/package.json`, `demo/index.html`, `demo/vite.config.ts`, `demo/tsconfig.json`, `demo/tsconfig.app.json`, `demo/tsconfig.node.json`, `demo/src/main.tsx`, `demo/src/App.tsx`, `demo/src/config.ts`, `demo/src/styles.css`, `demo/.gitignore`, `demo/.github/workflows/deploy.yml`
  - Action: Create a Vite React TypeScript application with dependencies `react`, `react-dom`, `react-router-dom`, and `recharts`; add dev dependencies for Vite, TypeScript, Vitest, jsdom, and React Testing Library.
  - Action: Configure Vite with `base: './'` and use `HashRouter`. Define routes `#/`, `#/esms`, `#/gpas`, and `#/green-port-tccs` plus a fallback route back to `#/`.
  - Action: Add a GitHub Pages Actions workflow that installs with `npm ci`, runs the approved validation/test commands, builds `dist`, and deploys the artifact. Keep it manual (`workflow_dispatch`) until Shiba approves the first test/build run; only then may the trigger be changed to deploy on `main`. Do not reuse the TNA repository URL, Apps Script URL, token, or Sheet ID.
  - Notes: `src/config.ts` exposes `SCRIPT_URL`, `TOKEN`, and per-instrument draft key prefixes. Empty `SCRIPT_URL` means demo mode and must never block scoring/results.

- [ ] Task 2: Create a deterministic, read-only workbook extraction pipeline
  - Files: `demo/scripts/extract-instruments.py`, `demo/src/data/instruments/esms.json`, `demo/src/data/instruments/gpas.json`, `demo/src/data/instruments/tccs.json`, `demo/apps-script/InstrumentManifest.gs`
  - Action: Implement a Python 3/openpyxl CLI with `--source-dir` and `--output-dir`; it reads but never modifies the three canonical workbooks in `Assessment-kit`.
  - Action: For each assessment sheet, identify question start rows from the column-B data-validation ranges. Resolve the merged B-cell range to determine the rubric block, read the question from column A at the top row, and read every rubric description from subsequent column-A rows in that merged range.
  - Action: Generate stable IDs as `{instrument}.s{sectionOrder:02}.q{questionOrder:02}` and section IDs as `{instrument}.s{sectionOrder:02}`. Preserve source strings exactly; store score as a separate integer and retain the unmodified rubric description.
  - Action: Encode instrument metadata and scoring rules: ESMS 9 sections/53 questions/range 0–5/no overall band; GPAS 9 sections/29 questions/range 1–5/overall mean and readiness bands; TCCS 10 sections/30 questions/range 1–5/overall mean and Green Port bands.
  - Action: Generate `InstrumentManifest.gs` from the same extracted model, containing tab name, schema version, sections, question IDs, score bounds, and classification bands so FE and Apps Script do not maintain separate hand-written manifests.
  - Notes: The extractor must fail without writing outputs if any invariant fails: expected counts 53/29/30; rubric length 6 for every ESMS question and 5 for every GPAS/TCCS question; score sequence complete and ordered; section count correct; duplicate IDs absent.
  - Notes: Running this read-only extractor against the workbooks is an implementation action that requires Shiba approval under the project rules. The generated JSON/GS outputs are committed so runtime does not depend on Excel files.

- [ ] Task 3: Define the assessment types, configuration validation, and canonical scoring
  - Files: `demo/src/types/assessment.ts`, `demo/src/lib/validation.ts`, `demo/src/lib/scoring.ts`, `demo/src/lib/validation.test.ts`, `demo/src/lib/scoring.test.ts`
  - Action: Define typed models for `Instrument`, `Section`, `Question`, `RubricLevel`, `RoundType`, `QuestionAnswer`, `AssessmentDraft`, `SectionResult`, `OverallResult`, and `SubmissionPayload`.
  - Action: Validate generated config at app startup: IDs unique, question/section references valid, score bounds correct, rubric levels contiguous, expected counts match metadata, and classification bands do not overlap or leave gaps from 1.00 through 5.00 where an overall band exists.
  - Action: Implement section score as the arithmetic mean of answered question scores in that section, using full precision internally and two decimal places for display. A section is complete only when every question has a score for the active round.
  - Action: Implement GPAS/TCCS overall score as the arithmetic mean of completed section scores. Apply bands to the unrounded score and display two decimals, matching the workbook number format. Do not calculate or display an ESMS overall score or maturity band.
  - Action: Encode the exact source bands in generated config:
    - GPAS: score ≥4.50 `Mẫu mực APSN`; 3.50 ≤ score <4.50 `Vượt chuẩn`; 2.50 ≤ score <3.50 `Đạt chuẩn GPAS`; 1.50 ≤ score <2.50 `Chuẩn bị`; score <1.50 `Chưa sẵn sàng`, constrained by the instrument minimum of 1.00.
    - TCCS: score ≥4.50 `Xuất sắc (Excellent Green Port)`; 3.50 ≤ score <4.50 `Tiên tiến (Advanced Green Port)`; 2.50 ≤ score <3.50 `Đạt cơ bản (Basic Green Port)`; 1.50 ≤ score <2.50 `Sơ khởi (Initial)`; score <1.50 `Chưa đạt (Non-compliant)`, constrained by the instrument minimum of 1.00.
  - Notes: The source workbooks print upper bounds as 4.4/3.4/etc. while calculated results can have more than one decimal place. Implement bands as continuous half-open intervals using the next lower bound, which preserves the intended five bands without decimal gaps. Cover exact threshold and immediately-below-threshold cases in tests.

- [ ] Task 4: Build the shared shell, landing page, sidebar, and routing
  - Files: `demo/src/App.tsx`, `demo/src/components/AppShell.tsx`, `demo/src/components/Sidebar.tsx`, `demo/src/components/LandingPage.tsx`, `demo/src/components/NotFound.tsx`, `demo/src/styles.css`
  - Action: Build one persistent application shell with a desktop left sidebar containing the three workbook-derived instrument titles and a Home link. Highlight the active instrument and preserve the active route after refresh.
  - Action: On screens below 768px, replace the persistent sidebar with a compact header and drawer while keeping all routes accessible by keyboard.
  - Action: Build the landing page with three instrument cards showing title, framework/source, number of sections, number of questions, and score range from config. Each card opens its route; do not add claims not present in the workbooks.
  - Action: Use the TNA teal palette as a visual reference, with accessible focus states, high-contrast text, white content cards, restrained shadows, and responsive spacing. Do not copy TNA audience copy; use workbook titles and functional labels only.

- [ ] Task 5: Build the reusable assessment flow and local draft behavior
  - Files: `demo/src/components/AssessmentPage.tsx`, `demo/src/components/InstrumentIntro.tsx`, `demo/src/components/SectionNavigator.tsx`, `demo/src/components/QuestionCard.tsx`, `demo/src/components/RubricSelector.tsx`, `demo/src/components/RoundSwitch.tsx`, `demo/src/components/EvidenceFields.tsx`, `demo/src/components/ProgressSummary.tsx`, `demo/src/lib/draft.ts`, `demo/src/components/AssessmentPage.test.tsx`
  - Action: Render one section at a time. Within each question card, show the full question, all 5 or 6 rubric descriptions as selectable cards, shared evidence note, and optional evidence URL. Never use a bare numeric dropdown because the rubric text defines the score.
  - Action: Add a segmented switch using the workbook labels `TCIT/Doanh nghiệp tự đánh giá` and `Đánh giá độc lập`. Maintain separate scores for `self` and `independent`, while sharing evidence note/URL per question.
  - Action: Allow free backward/forward section navigation. Show completion per section and per round. Switching rounds must not overwrite the other round.
  - Action: Autosave after changes to `localStorage` using `{draftPrefix}:{instrumentId}:{schemaVersion}`. The draft contains a persistent UUID `submission_id`. Restore only when instrument ID and schema version match; ignore malformed or stale drafts without crashing.
  - Action: Provide an explicit `Xóa bản nháp` action with confirmation. Do not delete a draft automatically until a successful backend response or successful demo-mode completion.
  - Action: Limit evidence notes to 2,000 characters and evidence URLs to 500 characters; validate URLs as `http`/`https` only. Both fields remain optional for the demo.

- [ ] Task 6: Build review, results, and comparison views
  - Files: `demo/src/components/ReviewPage.tsx`, `demo/src/components/ResultsPage.tsx`, `demo/src/components/ScoreTable.tsx`, `demo/src/components/SectionRadarChart.tsx`, `demo/src/components/GapTable.tsx`, `demo/src/components/ResultsPage.test.tsx`
  - Action: A round is eligible for submission only when every question in that round is answered. At least one complete round is required. If the second round has any answers, it must be completed or cleared before final submission.
  - Action: Show review by section, question code/title, selected score/rubric, evidence note, and URL. Missing/partial sections link back to the first incomplete question.
  - Action: Show a responsive radar chart and accessible score table for section scores. When both rounds exist, render both series and a gap table with `independent - self` per section; do not interpret or auto-resolve gaps.
  - Action: For GPAS/TCCS, show overall score and exact classification from config. For ESMS, show only the 9 section scores and an explicit functional label indicating the source workbook defines no overall classification.
  - Action: Keep results available in demo mode without any backend. A successful demo-mode submit logs the payload to the browser console and shows a visible `Demo mode – data not saved` state.

- [ ] Task 7: Implement the frontend submission contract
  - Files: `demo/src/lib/submit.ts`, `demo/src/config.ts`, `demo/src/types/assessment.ts`, `demo/src/lib/submit.test.ts`
  - Action: Send `POST` with `Content-Type: text/plain;charset=utf-8`, following the TNA CORS pattern. Request shape:
    - top level: `action: 'submit_assessment'`, `token`, `sessionId`, `website` honeypot, and `payload`;
    - payload: `submission_id`, `instrument_id`, `schema_version`, `completed_rounds`, and one answer object per question containing `section_id`, `question_id`, optional `self_score`, optional `independent_score`, `evidence_note`, and `evidence_url`.
  - Action: Generate `sessionId` once in localStorage. Reuse the persistent draft `submission_id` for retry/idempotency. Do not generate a new ID after a network error.
  - Action: Handle `{ok:true}`, `{ok:true,duplicate:true}`, and `{ok:false,error:<code>}`. Preserve the draft on network/server error; clear it only after success. Disable the submit button while a request is pending.
  - Action: Enforce a 512 KB serialized request ceiling before fetch and present a functional error without attempting the request if exceeded.

- [ ] Task 8: Implement the bound Apps Script endpoint and Sheet contract
  - Files: `demo/apps-script/Code.gs`, `demo/apps-script/InstrumentManifest.gs`, `demo/apps-script/header-row-raw.txt`, `demo/apps-script/SETUP.md`
  - Action: Adapt the TNA bound-script pattern with `SpreadsheetApp.getActiveSpreadsheet()`, `ContentService`, `LockService`, `CacheService`, and `Utilities.getUuid()`. Do not use `openById()` and expose no read/update/delete endpoint.
  - Action: Route by instrument to `ESMS_Raw`, `GPAS_Raw`, or `TCCS_Raw`. All three tabs use the same header: `timestamp`, `submission_id`, `instrument_id`, `schema_version`, `round_type`, `section_id`, `section_order`, `question_id`, `question_order`, `score`, `evidence_note`, `evidence_url`, `section_score`, `overall_score`, `classification`, `session_id`.
  - Action: Validate action, token, honeypot, payload size, instrument, schema version, exact question set, section/question relationships, completed rounds, score bounds, note/URL lengths, and URLs. Reject unknown or duplicate question IDs and any partially completed round.
  - Action: Recalculate section/overall scores and classification exclusively from the generated manifest and submitted scores; ignore any FE-calculated result fields.
  - Action: Acquire a script lock, check the target tab for `submission_id`, and return `{ok:true,duplicate:true}` without writing if it already exists. Otherwise construct all long-table rows in memory and write once with `getRange(startRow,1,rowCount,columnCount).setValues(rows)`.
  - Action: Apply the TNA-style per-session rate limit only as demo hygiene. Document that the committed token is public and not an authentication mechanism.
  - Notes: One completed ESMS round writes 53 rows; both rounds write 106. GPAS writes 29/58; TCCS writes 30/60.

- [ ] Task 9: Write standalone operating documentation and handoff
  - Files: `demo/README.md`, `demo/HANDOFF.md`, `demo/apps-script/SETUP.md`
  - Action: `README.md` explains the three routes, local commands, build, GitHub Pages deployment, demo mode, and canonical source files.
  - Action: `HANDOFF.md` records project intent, scope boundaries, file map, instrument counts/scales, data contract, current status, and next manual actions. It must state that no production security or confidential-data handling is provided.
  - Action: `SETUP.md` may point to `D:/OneDrive/Documents/_Work/ESG/TCIT/workshop/TNA-TCIT-ESG-2026/apps-script/SETUP.md` for the established bound-script deployment pattern, but must still specify this demo's three tab names, common header, two `.gs` files, CONFIG fields, test order, and redeployment rule.
  - Action: State that a real Sheet write smoke test requires Shiba approval. Include a no-write demo verification path that leaves `SCRIPT_URL` empty.

- [ ] Task 10: Add automated checks and prepare the approved manual smoke test
  - Files: `demo/src/**/*.test.ts`, `demo/src/**/*.test.tsx`, `demo/package.json`, `demo/HANDOFF.md`
  - Action: Add `npm run test`, `npm run test:run`, `npm run build`, and `npm run validate:data` scripts. Data validation checks generated configs without rereading Excel.
  - Action: Unit-test exact question/section counts, score bounds, section means, no ESMS overall, GPAS/TCCS band boundaries, partial-round rejection, payload size, invalid evidence URLs, stale drafts, and duplicate IDs.
  - Action: Component-test sidebar routes, mobile navigation, rubric selection, round isolation, draft restore/delete, incomplete-section links, result rendering, demo-mode submit, and error preservation.
  - Action: Document but do not execute the real Apps Script/Sheet smoke test until Shiba approves: create three tabs/header, deploy bound script, submit one minimal complete round per instrument, verify exact row counts and columns, retry same submission ID, and verify no duplicate rows.
  - Action: Before the first execution of the extractor, automated tests, production build, or connected Sheet smoke test, Luna must show the exact commands/test scope and obtain Shiba approval. One approval may cover the documented sequence; any materially expanded test or new data target requires a new approval.

### Acceptance Criteria

- [ ] AC 1: Given the built application is opened at the main GitHub Pages URL, when it loads, then a left navigation and three instrument cards are visible and each card opens its own hash route without a page reload.
- [ ] AC 2: Given a user directly opens `#/esms`, `#/gpas`, or `#/green-port-tccs`, when the page loads or refreshes, then the correct instrument loads and no GitHub Pages 404 occurs.
- [ ] AC 3: Given generated instrument configs, when `npm run validate:data` runs, then ESMS contains exactly 9 sections/53 questions/6 rubric levels at scores 0–5, GPAS exactly 9/29/5 at 1–5, and TCCS exactly 10/30/5 at 1–5.
- [ ] AC 4: Given any generated question, when its title and rubric descriptions are compared with the source workbook cells, then the strings are identical and the generated source metadata identifies the correct workbook and schema version.
- [ ] AC 5: Given an assessment route, when a user selects a rubric level, then the full level description remains visible, the numeric score is stored, and the other assessment round is unchanged.
- [ ] AC 6: Given a user moves between sections and routes, when they return to the same instrument, then the matching local draft is restored without leaking answers into another instrument or schema version.
- [ ] AC 7: Given a malformed or stale local draft, when the app starts, then the app ignores it safely, shows an empty assessment, and does not crash.
- [ ] AC 8: Given one assessment round is complete and the other has no answers, when the user opens review, then submission is allowed for the complete round only.
- [ ] AC 9: Given the second round contains at least one answer but is incomplete, when the user attempts final submission, then the app blocks submission and links to the first incomplete question in that round.
- [ ] AC 10: Given a completed round, when section results are calculated, then every section equals the arithmetic mean of its question scores and is displayed to two decimal places.
- [ ] AC 11: Given a completed GPAS or TCCS round, when results are shown, then the overall score equals the mean of section scores and the correct source-defined band is applied to the unrounded score.
- [ ] AC 12: Given a completed ESMS round, when results are shown, then all 9 section scores appear and no overall score or invented maturity band is displayed.
- [ ] AC 13: Given both rounds are complete, when results are shown, then the chart contains two labelled series and the gap table reports `independent - self` for every section without automatically interpreting the gap.
- [ ] AC 14: Given evidence text exceeds 2,000 characters, evidence URL exceeds 500 characters, or the URL is not HTTP/HTTPS, when validation runs, then the relevant question shows an error and submission is blocked.
- [ ] AC 15: Given `SCRIPT_URL` is empty, when a valid assessment is submitted, then the result view remains available, the payload is printed to the browser console, a `Demo mode – data not saved` state is visible, and no network request occurs.
- [ ] AC 16: Given a configured backend and a valid payload, when the user submits, then the FE sends one `text/plain;charset=utf-8` POST and preserves the same `submission_id` until the backend returns success.
- [ ] AC 17: Given a network failure or `{ok:false}`, when submission ends, then the submit button is re-enabled, the error is visible, and the local draft remains intact.
- [ ] AC 18: Given a payload with an unknown instrument, wrong schema version, missing/extra question, invalid score, partial round, oversized text, invalid URL, or nonempty honeypot, when Apps Script validates it, then no Sheet rows are written and a stable error code is returned.
- [ ] AC 19: Given a valid one-round ESMS/GPAS/TCCS payload, when Apps Script writes it, then exactly 53/29/30 rows respectively are appended to the correct raw tab in one batch and every row has 16 columns matching the common header.
- [ ] AC 20: Given a valid two-round ESMS/GPAS/TCCS payload, when Apps Script writes it, then exactly 106/58/60 rows respectively are appended and both round types share the same `submission_id`.
- [ ] AC 21: Given Apps Script receives a valid payload, when it calculates stored results, then section/overall/classification values match the frontend for the same scores and are derived without trusting FE result fields.
- [ ] AC 22: Given the same `submission_id` is submitted twice, when the second request reaches Apps Script, then it returns `{ok:true,duplicate:true}` and writes zero additional rows.
- [ ] AC 23: Given the viewport is below 768px, when a user navigates the app, then the sidebar becomes a keyboard-accessible compact navigation and question/rubric content remains readable without horizontal scrolling.
- [ ] AC 24: Given a user navigates with keyboard only, when they traverse navigation, rubric options, evidence fields, review links, and submit, then focus is visible and every action is operable without a pointer.
- [ ] AC 25: Given the repository is in demo mode, when the approved automated checks and production build run, then config validation, unit/component tests, and `vite build` complete without requiring a Google account, Sheet, Apps Script deployment, or network access.

## Additional Context

### Dependencies

- Runtime: React, React DOM, React Router DOM, and Recharts.
- Build: Vite and TypeScript.
- Tests: Vitest, jsdom, React Testing Library, and `@testing-library/jest-dom`.
- Build-time data extraction: Python 3 and openpyxl. Generated JSON/GS files are committed; Python is not required to run the deployed app.
- External services for connected mode only: one Google Spreadsheet with three raw tabs, one bound Google Apps Script project, GitHub repository, and GitHub Pages.
- Canonical data dependencies: the three workbook paths listed in Files to Reference. Their content overrides structure markdown if any discrepancy exists.
- Reference implementation: the TNA repository path listed above. Reference it for connection/deployment patterns, not for reusable credentials or audience copy.

### Testing Strategy

- Static data gate: validate generated configuration counts, IDs, rubric sequences, scales, and classifications before tests/build.
- Unit tests: scoring, band boundaries, config validation, form validation, draft versioning, payload serialization, and request-size enforcement.
- Component tests: route/sidebar behavior, section navigation, rubric selection, round isolation, evidence validation, review links, results, demo mode, and error states.
- Build gate: `npm run validate:data`, `npm run test:run`, then `npm run build`.
- Manual no-write review: open all routes from `npm run dev` and built `dist`, complete at least one section per instrument, refresh to verify draft restore, and submit in demo mode.
- Manual connected smoke test: prepared in documentation but not executed until Shiba approves. Use non-sensitive dummy data only and verify row counts, headers, calculations, target tabs, and duplicate handling.
- Visual review: desktop and mobile widths, long Vietnamese rubric text, longest ESMS question, radar/table readability, focus states, and print/screenshot suitability.

### Notes

- The final spec must be self-contained and implementation-ready for Luna. It may reference the TCIT TNA repository directly instead of reproducing its full setup instructions.
- Highest implementation risk: transcription drift across 112 questions and 613 rubric descriptions. Mitigation is deterministic extraction plus invariant tests; manual copying is not acceptable.
- Second risk: direct deep links failing on GitHub Pages. `HashRouter` is locked for the demo.
- Third risk: FE and Apps Script manifests drifting. Both outputs must be generated from the same extractor run and share `schema_version`.
- Fourth risk: Apps Script partial writes. Validate the entire payload before acquiring the lock, construct all rows in memory, and call `setValues()` once.
- Fifth risk: duplicated submissions after retry. Persist `submission_id` in the draft and enforce backend idempotency.
- The token committed in a static frontend is visible. This is accepted only because the target is a non-confidential demo; do not describe it as secure authentication.
- Do not use real TCIT confidential evidence in the demo. Evidence file upload, production security, recovery, multi-user assignments, and approvals are future work only after one assessment option is selected.
- The source workbooks contain two score columns and one shared evidence column. The demo models exactly that shape; it does not create a production reviewer workflow.
- New Vietnamese audience-facing marketing/explanatory copy is not part of implementation. Use functional labels and source text from the canonical workbooks; Shiba controls any new external-facing copy.
