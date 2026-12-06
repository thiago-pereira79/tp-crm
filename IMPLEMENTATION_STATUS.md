# Status de implementação

## Continuidade da Fase 4 — 6 de dezembro de 2026

Este checkpoint preserva o repositório existente e os commits `eb1e960`, `5ca27f6` e `4c71523`. A árvore desta etapa parte do commit local de controles de SLA. Nenhum remoto, push ou publicação foi configurado.

## Fase 4.2 — blocos A e B implementados e validados

- Camada local de eventos de domínio e auditoria, com dados anteriores/posteriores, campos alterados, origem, usuário demonstrativo, correlação e filtragem de chaves sensíveis.
- Motor de workflows com regras demonstrativas editáveis, AND/OR, operadores tipados, múltiplas ações, ativar/desativar/duplicar/arquivar, simulação sem efeitos, execução manual e histórico.
- Ações suportadas: atividade/follow-up, notificação, tag, responsável e escalonamento local. Ação + execução + auditoria são gravadas em transação IndexedDB; repetição do mesmo evento é idempotente. Falhas são registradas, podem ser tentadas de novo até três vezes e operações das ações são transacionais.
- Notificações locais com deduplicação, categorias, prioridades, contador, filtros, leitura individual/coletiva e navegação relacionada.
- Gatilhos integrados para criação/alteração/conversão de lead e mudança/fechamento de oportunidade, atividades, chamados, ações de SLA e avaliação temporal na abertura. Signals temporais deduplicados: atividade vencida, SLA em risco/violado, oportunidade aberta há 14 dias, cliente em risco/sem interação recente e renovação em até 30 dias.
- IndexedDB schema v6 adiciona eventos, auditoria, notificações, regras e execuções; sem remover tabelas v4/v5.
- Eventos de domínio e auditoria são locais e demonstrativos, não imutáveis. O log do evento ocorre após a persistência do registro nas telas existentes; ações automatizadas com run/auditoria/notificação/atividade são transacionais.
- Horário comercial de SLA continua pendente; a janela de risco padrão é a última hora antes do prazo, mantendo os limites corridos de 4h/8h/24h.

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

Blocos C–E seguem pendentes: Data Quality e deduplicação com mesclagem controlada; importação CSV (a exportação existe); BI abrangente com filtros/drill-down para todos os domínios; central de insights; busca global. Também pendem segmentos utilizáveis diretamente como público de campanha; integração completa da auditoria a todos os registros de CS/campanhas; horário comercial de SLA; configurações, backup/restauração, i18n, tema, demonstração guiada, auditoria de acessibilidade, matriz de viewports, Firefox/WebKit e validação de performance. Consulte a [matriz](docs/TRACEABILITY_MATRIX.md).

## Checkpoint anterior

As fases de fundação, CRM Core, Customer Success e SLA preservam o histórico e os registros descritos nos commits anteriores. O SLA continua em horas corridas.

## Validação desta etapa

- `npm ci`: passou; 184 pacotes auditados, aviso informativo de install-script bloqueado para `fsevents`.
- `npm run typecheck`: passou no conjunto final.
- `npm run lint`: passou no conjunto final.
- `npm run test`: passou, 1 arquivo / 18 testes Vitest, incluindo eventos/auditoria, simulação, idempotência e dedupe temporal.
- `npm run test:e2e`: 8 testes Playwright Chromium passaram, incluindo lead quente→atividade/notificação, persistência e consulta da auditoria.
- `npm run build`: passou em ES2020. Entrada 400,92 kB minificada (117,85 kB gzip); gráfico lazy 409,71 kB (116,99 kB gzip).
- `npm audit`: 0 vulnerabilidades.
- A compilação usa `base: './'`; preview local disponível em `http://127.0.0.1:4174/`. O workflow remoto do GitHub Pages não foi executado.

Resultados e limites estão registrados em `docs/QA_REPORT.md`; implementação e validação permanecem estados distintos.
