# Changelog

## Unreleased — TP CRM 1.0 release candidate work

- Added functional settings navigation with persistent theme/locale preferences.
- Added versioned JSON backup export and explicitly confirmed transactional restore with validation.
- Added six non-destructive recruiter journeys with real module navigation, next/back/restart/exit controls, and a portfolio project overview.
- Added explicit, confirmed restore of the original TP CRM demo data, with tests confirming that visitor records are replaced while browser storage remains scoped to CRM-owned stores.
- Added unit and Playwright coverage for backup integrity and preference persistence.
- Full i18n, complete module-wide dark theme, restore-to-seed, guided journeys, complete release QA and the original master prompt’s remaining requirements are still pending; see `docs/RELEASE_CHECKLIST.md`.
