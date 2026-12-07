# Changelog

## Sprint 02 — automações e workflows — 2026-12-07

- Adicionados campos e operadores tipados por gatilho, incluindo comparações de texto, valores numéricos, datas e campos vazios/preenchidos, com combinação AND/OR e validação de regras.
- Conectados eventos reais de mudança de Lead Score/classificação, atividades relacionadas e Health Score; estagnação de oportunidades considera a última movimentação efetiva.
- A interface de workflow apresenta resumo, alvo e autorização na simulação, e permite executar manualmente com o ator ativo. Simulação permanece sem efeitos em dados de negócio.
- Adicionada ação controlada de atualização de campo e validação das ações existentes; avaliação temporal usa principal local limitado na abertura e durante o uso do aplicativo.
- Evidências de teste e limitações atuais estão em `docs/QA_REPORT.md` e `docs/TEST_PLAN.md`; Firefox continua bloqueado no launch e as rotinas temporais não executam com o navegador fechado.

## Documentação e licenciamento — 2026-12-07

- Revisado o README em português do Brasil com módulos e limitações alinhados aos registros do projeto.
- Atualizado o aviso MIT da raiz para Thiago Pereira (2026) e registrados os metadados de autoria/licença do pacote.
- Criado `THIRD_PARTY_NOTICES.md` para registrar licenças observadas e a pendência de proveniência do SVG de referência.

## Sprint 01.3 — 2026-12-07

### Added
- Required opportunity loss reasons, required description for “Outros”, persistent loss history across reopening, and loss reason reporting/drill-down.
- Audited opportunity owner assignment from the Pipeline card.

### Fixed
- Prevent physical lead deletion while activities or opportunities reference it, avoiding orphan relationships.
- Preserve non-form metadata when editing contacts and companies.

### Validation
- 72 Vitest passed; Chromium E2E 21 passed; full Playwright 23 passed with Firefox blocked before app launch (`Could not find profile folder`).
- Sprint 01 audit coverage remains partial; see `docs/AUDIT_COVERAGE_MATRIX.md` and `docs/RELEASE_BLOCKERS.md`.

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

## Sprint 01.2 — 7 de dezembro de 2026

- Adicionada política central RBAC demonstrativa com negação por padrão, identidade explícita dos seis perfis e reutilização na navegação e busca.
- Protegidos os serviços de escrita Core, domínio, CSV, mesclagem, backup/reset e política SLA, além dos caminhos diretos de campanhas, segmentos, insights, notificações e efeitos de automação.
- Controles de backup/reset e política SLA refletem as permissões do perfil. Removido o ator administrativo implícito de hooks/defaults.
- RB-07 resolvido funcionalmente; variantes de auditoria listadas como parciais permanecem abertas sob RB-06. Firefox segue bloqueado antes da abertura da aplicação.


## Sprint 01.4 — 7 de dezembro de 2026

- Added shared audited mutation services for activity, ticket/SLA, contract, campaign, segment and bulk notification status transitions, wired into the existing React modules.
- Segment deletion now detaches campaign segment references atomically while preserving the campaign's materialized audience.
- Added behavioral and rollback coverage for contact/company archive, activity/contract/ticket transitions, campaign/segment changes, lead/contact merges, all implemented automation action failures, bulk read notifications, and controlled-clock SLA risk/breach.
- Resolved the Sprint 01 audit coverage blocker functionally; Firefox launch issue remains separately blocked.
