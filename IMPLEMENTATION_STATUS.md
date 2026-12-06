# Status de implementação

## Continuidade da Fase 4 — 6 de dezembro de 2026

Este checkpoint preserva o repositório existente e os commits `eb1e960`, `5ca27f6` e `4c71523`. A árvore desta etapa parte do commit local de controles de SLA. Nenhum remoto, push ou publicação foi configurado.

### Implementado nesta etapa

- Campanhas locais: cadastro, edição, arquivamento, canais, orçamento, investimento, período, responsável, status e associação única a leads.
- Atribuição comercial determinística: oportunidades herdam campanha exclusivamente do lead de origem; receita atribuída soma apenas oportunidades ganhas distintas.
- Lead Score determinístico 0–100 com fatores, pontuação explicada, classes Frio/Morno/Quente e próxima ação sugerida; atividades ligadas a leads afetam engajamento e recência.
- Central de inteligência com segmentos dinâmicos salvos para leads/clientes, regras combinadas por AND/OR, filtros, edição, reutilização, exclusão e exportação CSV protegida.
- Análise RFM calculada de pedidos concluídos, com quintis por ranking, tratamento determinístico de empates e base pequena, coortes, receita e navegação ao Customer 360.
- Curva ABC de receita por cliente, período configurável e regra explícita de atribuição do cliente que cruza o limite acumulado.
- Migração IndexedDB versionada para associação de campanhas, referência lead→oportunidade e segmentos; seed de campanhas não substitui atribuições já editadas.
- Testes unitários para scoring, atribuição e métricas de campanha, AND/OR, empates RFM, limites ABC e formula injection; cenários Playwright de campanha, scoring, conversão, receita, segmentação dinâmica, RFM/ABC e Customer 360.

### Ainda pendente

Automações/workflows e histórico de execução; central persistente de notificações; escalonamento do SLA ligado a auditoria/automação; Data Quality e deduplicação com mesclagem controlada; importação CSV (a exportação existe); auditoria transversal; busca global; BI abrangente com filtros/drill-down para todos os domínios; central de insights; segmentos utilizáveis diretamente como público de campanha; integrações completas com painel, relatórios e carteira; configurações, backup/restauração, i18n, tema, demonstração guiada, auditoria de acessibilidade, matriz de viewports, Firefox/WebKit e validação de performance. Consulte a [matriz](docs/TRACEABILITY_MATRIX.md).

## Checkpoint anterior

As fases de fundação, CRM Core, Customer Success e SLA preservam o histórico e os registros descritos nos commits anteriores. O SLA continua em horas corridas.

## Validação desta etapa

- `npm ci`: passou; 184 pacotes auditados, aviso informativo de install-script bloqueado para `fsevents`.
- `npm run typecheck`: passou no conjunto final.
- `npm run lint`: passou no conjunto final.
- `npm run test`: passou, 1 arquivo / 16 testes Vitest.
- `npm run test:e2e`: 7 testes Playwright Chromium passaram, incluindo criação e conversão de campanha/lead, oportunidade ganha e reatividade de segmento após nova inclusão.
- `npm run build`: passou após corrigir uso de `Array.at` para o alvo ES2020. Entrada 362,93 kB minificada (108,85 kB gzip); gráfico lazy 409,71 kB (117,00 kB gzip).
- `npm audit`: 0 vulnerabilidades.
- A compilação usa `base: './'`; preview local disponível em `http://127.0.0.1:4174/`. O workflow remoto do GitHub Pages não foi executado.

Resultados e limites estão registrados em `docs/QA_REPORT.md`; implementação e validação permanecem estados distintos.
