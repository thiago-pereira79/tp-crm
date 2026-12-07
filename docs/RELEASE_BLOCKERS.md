# Release blockers

Updated 2026-12-06. This list records proven blockers, not speculative risks. A requirement can remain mandatory even if its severity is below P1.

| ID | Severity | Problem | Evidence / impact | Next action |
|---|---|---|---|---|
| RB-01 | P1 | Firefox Playwright cannot start | Current `npm run test:e2e`: launch fails before app; binary `/Users/thiagopereira/Library/Caches/ms-playwright/firefox-1572/firefox/Nightly.app/Contents/MacOS/firefox`; exact stderr `Could not find profile folder.` `TMPDIR=/tmp` and reinstalling the Playwright-managed build with `npx playwright install --force firefox` both reproduced it. Firefox remains unvalidated. | Continue investigation in a compatible local/CI environment; do not change personal profiles or OS security. Re-run isolated test. |
| RB-02 | P1 | Required product scope is incomplete | Release checklist marks full i18n, demo journeys, data reset, complete BI/audit/search, responsive/WCAG/performance as partial or pending. Release acceptance criteria are not met. | Close each required item with implementation and behavioral evidence before publication. |
| RB-03 | P2 | Cross-browser suite is not full functional parity | WebKit and mobile are one smoke journey; no WebKit mobile or complete CRUD/backup/automation flows. | Expand browser matrix after Firefox issue resolved. |
| RB-04 | P2 | Full responsive and accessibility evidence is missing | Settings alone was checked at four widths; there is no full route/viewport matrix, axe report, manual WCAG audit, or Lighthouse report. | Test all required route/viewports; perform accessible keyboard/contrast review and Lighthouse when available; store reproducible findings. |
| RB-05 | P2 | Production subpath coverage is partial | Build was exercised under `/projects/tp-crm/` for login, settings, backup, reload and global search; not every route or direct reload/deep link was exercised. | Expand production route/deep-link coverage under a Pages-like mount. |
| RB-06 | P2 | Audit acceptance is not behaviorally proven for every write path | `docs/AUDIT_COVERAGE_MATRIX.md` inventories writes and the sprint adds atomic services, Core rollback injection, Core conversion E2E, CSV/merge/campaign/SLA/workflow evidence; not every operation/profile has its own before/after, fault-injection and persistence test. | Add targeted assertions to the uncovered mutators and failure paths before marking this sprint fully validated. |

No remote workflow has been executed. No remote is configured, and no publication is authorized. `npm audit` zero findings is not a general security guarantee.
