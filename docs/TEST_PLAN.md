# Plano de testes

## Executados nesta etapa

- Vitest: domínio de leads/conversão e persistência; Customer Success/Health Score/churn; SLA; Lead Score; campanhas; RFM/ABC/segmentos; CSV; sanitização de auditoria; simulação sem mutação; idempotência de automação; eventos temporais e deduplicação.
- Playwright Chromium (8): perfis/permissões; conversão/persistência; oportunidades/dashboard; ticket/SLA; Customer 360; campanha/scoring/conversão; segmentos/RFM/ABC; lead quente→atividade/notificação→reload→auditoria.
- Build de produção e compatibilidade de `base: './'`.

## Ainda necessários

- Importação CSV, deduplicação/mesclagem transacional, automações/idempotência, notificações, auditoria, busca e permissões em cada módulo.
- Migração IndexedDB em banco legado real e restauração de backup.
- Falhas simuladas no meio de transações e integridade referencial completa.
- Browser matrix Firefox/WebKit, viewports móveis/tablet, acessibilidade WCAG e performance em hardware modesto.
- Testes para SLA em limites temporais e integração de eventos de SLA com notificações/auditoria.
- Matriz E2E para cada gatilho/ação da automação, falha transacional/retry, limite diário e profundidade máxima.
