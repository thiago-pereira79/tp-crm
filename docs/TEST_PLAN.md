# Plano de testes

## Executados nesta etapa

- Vitest: domínio de leads/conversão e persistência; Customer Success/Health Score/churn; SLA; Lead Score/fatores e limites; atribuição e denominadores de campanha; RFM/empates/base pequena; ABC/limites; segmentação AND/OR; proteção de CSV contra formula injection.
- Playwright Chromium: perfis demonstrativos; conversão e persistência; oportunidade/pipeline/dashboard; atendimento; Customer 360 e persistência; campanha→lead→score→conversão→oportunidade ganha→KPIs; segmento salvo refletindo inclusão de lead, RFM/ABC e drill-down Customer 360.
- Build de produção e compatibilidade de `base: './'`.

## Ainda necessários

- Importação CSV, deduplicação/mesclagem transacional, automações/idempotência, notificações, auditoria, busca e permissões em cada módulo.
- Migração IndexedDB em banco legado real e restauração de backup.
- Falhas simuladas no meio de transações e integridade referencial completa.
- Browser matrix Firefox/WebKit, viewports móveis/tablet, acessibilidade WCAG e performance em hardware modesto.
- Testes para SLA em limites temporais e integração de eventos de SLA com notificações/auditoria.
