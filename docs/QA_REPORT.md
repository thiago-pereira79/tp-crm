# Relatório QA — Fase 4 (escopo parcial)

Executado em `/Users/thiagopereira/Desktop/TP-CRM`, 6 de dezembro de 2026. O relatório distingue os módulos que esta etapa validou das pendências listadas em `IMPLEMENTATION_STATUS.md` e `TRACEABILITY_MATRIX.md`.

## Comandos e resultados

- `npm ci`: passou; 183 pacotes adicionados, 184 auditados. Aviso npm: `fsevents@2.3.3` tem install script ainda não aprovado; a instalação concluiu sem erro.
- `npm run typecheck`: passou.
- `npm run lint`: passou.
- `npm run test`: passou, 1 arquivo / 16 testes Vitest.
- `npm run test:e2e`: passou, 7 testes Playwright no Chromium. Cobre perfis demonstrativos, conversão/persistência, oportunidade e dashboard, chamado, Customer 360 e persistência, atribuição campanha→lead→score→conversão→oportunidade ganha e métricas, segmento dinâmico após nova inclusão, RFM/ABC e navegação para Customer 360.
- `npm run build`: passou. Vite transformou 2.186 módulos; entrada JS 362,93 kB minificada (108,85 kB gzip); gráfico lazy 409,71 kB (117,00 kB gzip).
- `npm audit`: passou; 0 vulnerabilidades.

## Evidências funcionais

A suíte E2E verificou no navegador valores observáveis de leads, oportunidades ganhas, receita, CPL, CPA e ROAS em campanha de teste; demonstrou que o resultado de um segmento salvo cresce de três para quatro leads após novo cadastro; navegou de RFM ao Customer 360. Os testes de domínio cobrem fórmula de score, atribuição única, filtros AND/OR, empates RFM, limites ABC e neutralização de fórmula em CSV.

As campanhas e oportunidades usadas são registros fictícios locais. O modelo é de atribuição single-touch: campanha do lead e origem da oportunidade; receita soma oportunidades ganhas distintas. Métricas são comerciais, não reconhecimento financeiro.

## Limites desta validação

Playwright foi executado apenas em Chromium. Firefox/WebKit, mobile/tablet, acessibilidade WCAG e performance em dispositivo modesto não foram executados. Não há cobertura nesta etapa de importação CSV, mesclagem de duplicados, automações, notificações persistentes, auditoria transversal, busca global ou BI completo. O fluxo de SLA permanece o previamente validado, em horas corridas; não foi adicionada integração com automação/notificações. O workflow remoto do GitHub Pages não foi executado e não há publicação.
