# TP CRM 1.0 — Release candidate notes

**State: draft; not a release candidate ready for publication.** No release tag, remote, push, or publication has been made.

## Product

TP CRM is a local-first portfolio demonstration of B2B customer relationship workflows. Demo records are fictitious and stored in browser IndexedDB. Login and role permissions are simulations, not production access control.

## Available areas

The current app includes CRM core, pipeline, activities, support/SLA, customer success, campaigns and single-touch attribution, deterministic lead scoring, saved segments, RFM/ABC, rules-based workflows, notifications, local audit, data quality/CSV, reports, insights, global search, and the newly added local settings and versioned JSON backup/restore.

## This update

- Added a settings destination in the app shell.
- Added persistent theme selection (light/dark/system) with main shell and settings color tokens.
- Added persistent locale preference and document language metadata. The user interface translations remain incomplete; this control does not claim complete i18n.
- Added backup export for all current Dexie stores using schema version 1.
- Added bounded JSON import, table/key/reference checks, preview, explicit confirmation, and transactional restore for the TP CRM database only.
- Added six navigable, non-destructive recruiter journeys and a project overview.
- Added explicit confirmation to restore the original fictitious CRM seed, scoped to the app's own IndexedDB stores.
- Added unit and browser coverage for backup round-trip, invalid reference rejection, preference persistence, and restore.

## Validation

Current run evidence is maintained in `QA_REPORT.md` and `RELEASE_CHECKLIST.md`. At this point, 29 Vitest tests pass and the full Playwright run is 21/22 due to Firefox failing before app startup (`Could not find profile folder`). Lighthouse, full accessibility and viewport matrix are not yet complete for this release review.

## Known limitations

- Complete BI, audit transversal, direct search selection for every record, full guided-demo profile coverage, fully translated UI, full-module dark theme, accessibility and responsive/cross-browser coverage remain incomplete.
- Firefox startup remains blocked in the local Playwright environment.
- No server, external communication, production authentication, or immutable audit service is provided.

## Run locally

Use Node.js 22 and npm: `npm ci`, `npm run dev`. See `README.md` for checks and scope.
