# Status de implementação

## Continuidade da Fase 4 — 6 de dezembro de 2026

Este checkpoint preserva o repositório existente e os commits `eb1e960`, `5ca27f6` e `4c71523`. A árvore desta etapa parte do commit local de controles de SLA. Nenhum remoto, push ou publicação foi configurado.

## Fase 4.2 — blocos A e B implementados; evidências funcionais executadas

- Camada local de eventos de domínio e auditoria, com dados anteriores/posteriores, campos alterados, origem, usuário demonstrativo, correlação e filtragem de chaves sensíveis.
- Motor de workflows com regras demonstrativas editáveis, AND/OR, operadores tipados, múltiplas ações, ativar/desativar/duplicar/arquivar, simulação sem efeitos, execução manual e histórico.
- Ações suportadas: atividade/follow-up, notificação, tag, responsável e escalonamento local. Ação + execução + auditoria são gravadas em transação IndexedDB; repetição do mesmo evento é idempotente. Falhas são registradas, podem ser tentadas de novo até três vezes e operações das ações são transacionais.
- Notificações locais com deduplicação, categorias, prioridades, contador, filtros, leitura individual/coletiva e navegação relacionada.
- Gatilhos integrados para criação/alteração/conversão de lead e mudança/fechamento de oportunidade, atividades, chamados, ações de SLA e avaliação temporal na abertura. Signals temporais deduplicados: atividade vencida, SLA em risco/violado, oportunidade aberta há 14 dias, cliente em risco/sem interação recente e renovação em até 30 dias.
- IndexedDB schema v6 adiciona eventos, auditoria, notificações, regras e execuções; sem remover tabelas v4/v5.
- Eventos de domínio e auditoria são locais e demonstrativos, não imutáveis. O log do evento ocorre após a persistência do registro nas telas existentes; ações automatizadas com run/auditoria/notificação/atividade são transacionais.
- Horário comercial de SLA continua pendente; a janela de risco padrão é a última hora antes do prazo, mantendo os limites corridos de 4h/8h/24h.

## Fase 4.2 — bloco C implementado e validado

- Central Data Quality com completude, unicidade, validade, consistência e atualização; denominadores e regras aparecem na interface e nos documentos.
- Ocorrências de campos ausentes, e-mail inválido, origem/responsável ausente, empresa sem contato, interação antiga, atividade vencida, oportunidade sem follow-up e relações órfãs/inconsistentes, com navegação ao módulo de correção.
- Duplicidades confirmadas por e-mail/nome normalizado e suspeitas de empresa por similaridade ≥90% e <100%, diferenciadas visualmente.
- Mesclagem manual com escolha do principal, seleção campo a campo, prévia de relacionamentos, confirmação e transação que move FKs de atividades, oportunidades, contatos, tickets, pedidos, contratos, pesquisas, leads e Customer Profile; evento/auditoria são gravados na mesma transação.
- Importação de Leads, Contatos e Empresas por CSV: até 5 MB, UTF-8/BOM, delimitador detectado (vírgula, ponto e vírgula ou tab), aspas e novas linhas, mapeamento de coluna, prévia, validação, modelo, confirmação e relatório. Política explícita: ignorar duplicados, rejeitar inválidos e não atualizar registros existentes. Inserções e auditoria são atômicas.
- Migrações de IndexedDB v4 e v5 exercitadas com fixtures e dados retidos ao abrir o schema v6.

## Fase 4.2 — blocos D e E implementados parcialmente

- Relatórios locais por domínio: aquisição/campanhas com single-touch, vendas, forecast ponderado demonstrativo, atendimento/SLA atual, pedidos concluídos e governança/produtividade; filtro de período, comparação de contagem de leads e exportação CSV.
- Central de insights por regras locais: lead quente sem atividade, oportunidade aberta há 14 dias (proxy por data de criação), atividades vencidas, cliente em risco usando o mesmo cálculo do Customer Success e achados da Data Quality. Criação de tarefa é confirmada e registra atividade/evento/auditoria em transação.
- Busca global acento/caixa-insensível para leads, contatos, empresas, oportunidades, atividades, tickets, contratos, campanhas e segmentos; agrupamento, Ctrl/Cmd+K, Escape e filtro de categoria por perfil demonstrativo.
- Limites: BI não contempla todas as métricas e coortes do prompt; busca navega ao módulo sem selecionar o registro em todas as telas; insights de campanha e SLA e criação de tarefa por insight ainda não têm E2E específico. Horário comercial de SLA e instrumentação total de auditoria continuam pendentes.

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

Pendem BI integral e drill-down por registro, segmentos utilizáveis diretamente como público de campanha, instrumentação completa da auditoria em CS/campanhas, ações e insights adicionais, horário comercial de SLA, configurações, backup/restauração, i18n, temas, demonstração guiada, auditoria de acessibilidade, matriz de viewports, Firefox/WebKit e validação de performance. Consulte a [matriz](docs/TRACEABILITY_MATRIX.md).

## Checkpoint anterior

As fases de fundação, CRM Core, Customer Success e SLA preservam o histórico e os registros descritos nos commits anteriores. O SLA continua em horas corridas.

## Validação desta etapa

- `npm ci`: passou; 184 pacotes auditados, aviso informativo de install-script bloqueado para `fsevents`.
- `npm run typecheck`: passou no conjunto final.
- `npm run lint`: passou no conjunto final.
- `npm run test`: passou, 1 arquivo / 23 testes Vitest, incluindo auditoria, automação, qualidade, mesclagem, CSV e migrações v4/v5.
- `npm run test:e2e`: última execução, 12 testes Playwright Chromium aprovados, cobrindo lead quente→atividade/notificação, importação CSV, mesclagem manual, auditoria, busca global, filtros de permissão e relatório/exportação.
- `npm run build`: passou em ES2020; entrada JS 449,07 kB minificada (130,72 kB gzip); gráfico lazy 409,71 kB (116,99 kB gzip).
- `npm audit`: 0 vulnerabilidades.
- `git diff --check`: passou. Preview de produção em `http://127.0.0.1:4174/` respondeu HTTP 200; JS/CSS referenciados também HTTP 200 com caminhos relativos. O workflow remoto do GitHub Pages não foi executado.
- Commit local: `718c661` — `feat: add data governance and CRM intelligence`.

Resultados e limites estão registrados em `docs/QA_REPORT.md`; implementação e validação permanecem estados distintos.
