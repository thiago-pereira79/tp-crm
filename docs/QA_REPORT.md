# Relatório QA — etapa de Customer Success

Executado em `/Users/thiagopereira/Desktop/TP-CRM`, 6 de dezembro de 2026, com dependências instaladas do lockfile.

- `npm ci`: passou; 184 pacotes auditados. O npm sinalizou `fsevents` com install script ainda não aprovado; a instalação concluiu sem falha.
- `npm run typecheck`: passou.
- `npm run lint`: passou.
- `npm run test`: passou, 11 testes Vitest, incluindo conversão/deduplicação, persistência, Health Score, NPS, CSAT, churn e regras de SLA.
- `npm run test:e2e`: passou, 5 testes Playwright Chromium: perfis e saída; conversão e persistência; oportunidade/pipeline/receita; ticket com pausa, retomada e resolução do SLA; Customer 360, onboarding, interação, retenção, contrato, NPS e persistência após recarga.
- `npm run build`: passou. Entrada JS 323,66 kB minificada (99,44 kB gzip); gráfico em chunk separado com 409,71 kB (116,99 kB gzip). `base: './'` preserva caminhos relativos para subdiretório.
- `npm audit`: 0 vulnerabilidades.
- `vite.config.ts`: base relativa inspecionada. O preview local de produção e os comandos acima são validação local; workflow remoto GitHub Pages não foi executado.
- Smoke test do preview: HTTP 200 para `index.html` e os chunks JS/CSS com URLs `./assets/...`.

Limites ainda abertos: horário comercial e escalonamento/notificações do SLA; fluxos guiados; campanhas, automações e regras; importação CSV, scoring de leads, RFM/ABC, auditoria, busca global, relatórios/BI completos, configurações, backup/restauração, i18n e temas; validação formal mobile/tablet, acessibilidade WCAG e Firefox/WebKit. O SLA usa horas corridas e o role switch é apenas demonstrativo, sem segurança real.
