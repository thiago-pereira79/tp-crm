# Relatório QA — etapa de Customer Success

Executado em `/Users/thiagopereira/Desktop/TP-CRM`, 6 de dezembro de 2026, com dependências instaladas do lockfile.

- `npm ci`: passou; 184 pacotes auditados. O npm sinalizou `fsevents` com install script ainda não aprovado; a instalação concluiu sem falha.
- `npm run typecheck`: passou.
- `npm run lint`: passou.
- `npm run test`: passou, 9 testes Vitest, incluindo conversão/deduplicação, persistência, Health Score, NPS, CSAT e churn por empresa.
- `npm run test:e2e`: passou, 5 testes Playwright Chromium: perfis e saída; conversão e persistência; oportunidade/pipeline/receita; chamado; Customer 360, onboarding, interação, retenção, contrato, NPS e persistência após recarga.
- `npm run build`: passou. Entrada JS 321,64 kB minificada (98,92 kB gzip); gráfico em chunk separado com 409,71 kB (117,00 kB gzip). `base: './'` preserva caminhos relativos para subdiretório.
- `npm audit`: 0 vulnerabilidades.
- `vite.config.ts`: base relativa inspecionada. O preview local de produção e os comandos acima são validação local; workflow remoto GitHub Pages não foi executado.

Limites ainda abertos: SLA e escalonamento de tickets; fluxos guiados; campanhas, automações e regras; importação CSV, scoring de leads, RFM/ABC, auditoria, busca global, relatórios/BI completos, configurações, backup/restauração, i18n e temas; validação formal mobile/tablet, acessibilidade WCAG e Firefox/WebKit. O role switch é apenas demonstrativo e não implementa segurança real.
