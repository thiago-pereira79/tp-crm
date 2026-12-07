# Changelog

## Unreleased — TP CRM 1.0 release candidate work

- Added functional settings navigation with persistent theme/locale preferences.
- Added versioned JSON backup export and explicitly confirmed transactional restore with validation.
- Added six non-destructive recruiter journeys with real module navigation, next/back/restart/exit controls, and a portfolio project overview.
- Added explicit, confirmed restore of the original TP CRM demo data, with tests confirming that visitor records are replaced while browser storage remains scoped to CRM-owned stores.
- Added unit and Playwright coverage for backup integrity and preference persistence.
- Added a write-path inventory in `docs/AUDIT_COVERAGE_MATRIX.md` and preserved the supplied original master prompt verbatim in `docs/MASTER_PROMPT.md`.
- Made Core record deltas, domain events and audits atomic; changed opportunity writes to single-record audited transactions; routed Customer Success writes through the shared audit service.
- Added an audit entry to successful backup restore/reset transactions and actor ID/profile metadata to new audit records; expanded audit query filters by user, action, origin and date.
- Added rollback tests for audit persistence failure and browser evidence for production-build audit snapshots and reload persistence.
- Full i18n, complete module-wide dark theme, full release QA, service-level demo authorization, and remaining MASTER PROMPT requirements are still pending; see `docs/RELEASE_CHECKLIST.md`.
## Sprint 01.1 — auditoria transversal

- Added controlled failure tests for backup restore, demo reset, merge, CSV import, and automation transaction rollback.
- Added demo actor/profile mapping coverage for all six roles and a profile filter in the audit console.
- Reset now carries the active demo user and compensates TP CRM LocalStorage preferences when IndexedDB reset fails; cross-storage atomicity is not claimed.
- Added browser assertions for backup/reset audit, cancellation, Customer Success orders, notification reads, automation rule edits, SLA pause/resume, and actor/profile snapshots.
- Audit acceptance remains partial: grouped operation variants and service-level demo authorization are listed in the coverage matrix/blockers.
