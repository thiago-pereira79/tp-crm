# Release blockers

Updated 2026-12-06. This list records proven blockers, not speculative risks. A requirement can remain mandatory even if its severity is below P1.

| ID | Severity | Problem | Evidence / impact | Next action |
|---|---|---|---|---|
| RB-01 | P1 | Firefox Playwright cannot start | Current `npm run test:e2e`: launch fails before app; binary `/Users/thiagopereira/Library/Caches/ms-playwright/firefox-1572/firefox/Nightly.app/Contents/MacOS/firefox`; exact stderr `Could not find profile folder.` `TMPDIR=/tmp` and reinstalling the Playwright-managed build with `npx playwright install --force firefox` both reproduced it. Firefox remains unvalidated. | Continue investigation in a compatible local/CI environment; do not change personal profiles or OS security. Re-run isolated test. |
| RB-02 | P1 | Required product scope is incomplete | Release checklist marks full i18n, demo journeys, data reset, complete BI/audit/search, responsive/WCAG/performance as partial or pending. Release acceptance criteria are not met. | Close each required item with implementation and behavioral evidence before publication. |
| RB-03 | P2 | Cross-browser suite is not full functional parity | WebKit and mobile are one smoke journey; no WebKit mobile or complete CRUD/backup/automation flows. | Expand browser matrix after Firefox issue resolved. |
| RB-04 | P2 | Full responsive and accessibility evidence is missing | Settings alone was checked at four widths; there is no full route/viewport matrix, axe report, manual WCAG audit, or Lighthouse report. | Test all required route/viewports; perform accessible keyboard/contrast review and Lighthouse when available; store reproducible findings. |
| RB-05 | P2 | Production subpath coverage is partial | Build was exercised under `/projects/tp-crm/` for login, settings, backup, reload and global search; not every route or direct reload/deep link was exercised. | Expand production route/deep-link coverage under a Pages-like mount. |
| RB-06 | P2 | Audit acceptance remains partial for grouped mutation variants | `docs/AUDIT_COVERAGE_MATRIX.md` inventories 26 groups (23 audit-required). Sprint 01.3 adds behavioral evidence for Core lead archive/delete and contact/company edits, plus opportunity proposal/loss reason/owner reassignment, but the exact variants listed in the Sprint 01.3 matrix delta remain untested. | Continue only those enumerated variants; do not claim complete audit coverage until each has behavioral evidence. |
| RB-07 | Encerrado funcionalmente | Central demo role authorization was absent from write services | Implemented in `src/authorization.ts`; services and direct write paths listed in the audit matrix enforce role checks; 62 Vitest pass, including parameterized six-role decisions and no-write/no-event/no-audit denial assertions. This is client-side demonstration behavior, not a security boundary. | Resolved for local functional requirements; backend authorization remains outside the static app and is documented in `docs/SECURITY_LIMITATIONS.md`. |

No remote workflow has been executed. No remote is configured, and no publication is authorized. `npm audit` zero findings is not a general security guarantee.

## Atualização Sprint 01.2 — 7 dez 2026

- RB-07 encerrado **funcionalmente** pela política central RBAC demonstrativa com verificação em serviços e caminhos diretos de escrita, testes parametrizados de seis atores e evidência no preview. Não significa segurança real de servidor.
- RB-06 permanece aberto: a matriz de auditoria ainda enumera variantes sem testes comportamentais individualizados (arquivamento/exclusão e snapshots Core; transições/owner de oportunidade; estados de atividade/contrato/campanha/segmento; merge lead/contato; notificação coletiva; variantes de ação de automação e snapshots SLA). Sprint 01 não pode ser declarada totalmente encerrada.

## Atualização Sprint 01.3 — 7 dez 2026

- RB-07 permanece resolvido funcionalmente; a política central foi preservada.
- RB-06 continua aberto. Evidências acrescentadas cobrem arquivo/exclusão de leads com proteção de referências, edição de contatos/empresas, proposta, atribuição de responsável e perda de oportunidade com motivo obrigatório. Pendências nominais e testes correspondentes ausentes estão listados em `docs/AUDIT_COVERAGE_MATRIX.md`.
- RB-01 permanece aberto e não foi re-investigado: Firefox ainda está bloqueado antes de abrir a página por `Could not find profile folder`.
- RB-01 permanece aberto: Firefox não iniciou a aplicação (`Could not find profile folder`).
