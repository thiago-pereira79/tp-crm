# Matriz de rastreabilidade — MASTER PROMPT

Para o inventário de encerramento por critério de aceite, teste e evidência da Release Candidate 1.0, veja [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md). Ele complementa esta matriz e não substitui lacunas com suposições.

Status distingue implementação de validação. “Validado” significa que o critério indicado tem evidência executada; item sem automação permanece “Em desenvolvimento”, mesmo se parte da tela existir. A referência de origem é a seção indicada no MASTER PROMPT recebido.

| Req. original | Módulo / critério de aceite | Status | Arquivos principais | Teste / evidência atual | Pendências |
|---|---|---|---|---|---|
| 1–3 | Papel, contexto e objetivo | Implementado | `README.md`, `docs/PRODUCT_REQUIREMENTS.md` | Revisão documental | UX research e requisitos detalhados |
| 4 | SPA local-first, sem backend/telemetria obrigatória | Em desenvolvimento | `src/database.ts`, `src/Login.tsx` | Inspeção do bundle/código | Varredura de rede automatizada |
| 5 | Stack estável, Node LTS e lockfile | Validado | `package.json`, `package-lock.json`, `.nvmrc` | `npm ci`, build e auditoria | Rever atualizações periodicamente |
| 6 | Domínios, serviços e repositórios separados | Em desenvolvimento | `src/core.ts`, `src/domain.ts`, `src/database.ts` | Testes de domínio | Repository Pattern e módulos por domínio |
| 7 | Entidades, índices, migrações, integridade e centavos | Em desenvolvimento | `src/database.ts`, `src/dataQuality.ts`, `src/csvImport.ts` | Fixtures v4/v5 sobem para v6 preservando leads/segmentos; testes de mesclagem preservam vínculos | Fixture com todos os tipos de registros antigos, restauração de backup e referências estrangeiras completas |
| 8 | Login, seis perfis, sessão e permissões simuladas | Validado | `src/Login.tsx`, `src/App.tsx` | Playwright: menu dos seis perfis e logout | Credenciais inválidas/sessão persistente automatizadas ainda pendentes |
| 9 | KPIs derivados, gráficos, funil e alertas | Em desenvolvimento | `src/App.tsx`, `src/PerformanceChart.tsx` | Build e inspeção manual | Metas, período real, alertas e cobertura de cálculos |
| 10 | Leads, qualificação, conversão, duplicidade e importação | Em desenvolvimento | `src/CoreModule.tsx`, `src/core.ts`, `src/leadScoring.ts` | Lead Score determinístico e conversão exercitados em Vitest/Playwright | Histórico de score, importação CSV e regras completas de validação |
| 11 | Contatos e empresas relacionados | Em desenvolvimento | `src/CoreModule.tsx`, `src/core.ts` | Contagem de contatos e vínculo após conversão | Customer 360, importação, validações e exclusões relacionadas |
| 12 | Oportunidades, valores e previsão | Em desenvolvimento | `src/App.tsx`, `src/database.ts` | Criação foi exercitada no navegador em etapa anterior | Edição, datas/forecast e relacionamento via IDs |
| 13 | Pipeline drag-and-drop e histórico | Em desenvolvimento | `src/PipelineModule.tsx`, `src/App.tsx` | Mudança de etapa no UI ainda sem automação | Histórico imutável, filtros e testes E2E |
| 14 | Atividades, agenda e histórico | Em desenvolvimento | `src/OperationsModule.tsx`, `src/database.ts` | Teste IndexedDB de status | Agenda/calendário e vínculos por FK |
| 15 | Tickets, prioridade, SLA, CSAT e escalonamento | Em desenvolvimento | `src/OperationsModule.tsx`, `src/ticketSla.ts`, `src/slaSettings.ts`, `src/automationEngine.ts`, `src/governance.ts` | Vitest de prioridade, limite comercial, feriados e pausa; Chromium E2E verifica pausa→notificação, primeira resposta→auditoria e resolução | Falta teste E2E com relógio temporal controlado para risco/violação e revisão completa de CSAT |
| 16 | Customer Success, carteira, onboarding, health, churn, NPS | Em desenvolvimento | `src/CustomerSuccessModule.tsx`, `src/customerSuccess.ts`, `src/database.ts` | 9 unitários; E2E de Customer 360, onboarding, interação, retenção, contrato, NPS e persistência após recarga | Alertas/renovação automatizados, vínculo integral de suporte e governança do histórico |
| 17 | Campanhas, segmentação e RFM/ABC | Em desenvolvimento | `src/CampaignModule.tsx`, `src/campaignAudience.ts`, `src/campaigns.ts`, `src/IntelligenceModule.tsx`, `src/intelligence.ts` | Playwright cria campanha com segmento; valida elegíveis dinâmicos, participantes materializados, atualização confirmada, auditoria e ausência de reatribuição | Público limitado a leads; filtros temporais e cobertura restante de marketing/BI pendentes |
| 18 | Regras e automações | Validado (Sprint 02 funcional) | `src/automationRules.ts`, `src/governance.ts`, `src/automationEngine.ts`, `src/AutomationModule.tsx`, `src/App.tsx` | Vitest cobre operadores tipados, ações bem-sucedidas/falhas, idempotência, profundidade, gatilhos temporais e autorização; Chromium valida configuração, simulação, execução manual e histórico após recarga | Firefox segue bloqueado externamente em RB-01; trilhas completas em todos os gatilhos/perfis não foram executadas como E2E individual |
| 19 | Relatórios, filtros e exportação | Em desenvolvimento | `src/ReportsModule.tsx`, `src/CampaignModule.tsx`, `src/IntelligenceModule.tsx`, `src/csv.ts` | E2E filtra Aquisição e exporta CSV; definições de receita, forecast demonstrativo e SLA aparecem na interface | Métricas por etapa, comparações gerais, drill-down ao registro, coortes e cobertura completa de todos os domínios |
| 20 | Qualidade, deduplicação e governança | Em desenvolvimento | `src/dataQuality.ts`, `src/DataQualityModule.tsx`, `src/csvImport.ts`, `src/governance.ts` | 26 Vitest/16 Chromium E2E; fórmulas explicadas; merge transacional e CSV testados | Cobertura de todos os vínculos possíveis, correção inline, lote grande e atributos fuzzy adicionais |
| 21 | Insights e recomendações derivadas | Em desenvolvimento | `src/InsightsModule.tsx`, `src/dataQuality.ts`, `src/leadScoring.ts`, `src/customerSuccess.ts` | Regras de lead quente, estagnação proxy, atividades vencidas, risco pelo cálculo existente de Health Score e qualidade; E2E abre a central | Navegação precisa ao registro em todos os módulos; regra de campanhas/SLA e E2E de criação de tarefa derivada de insight |
| 22 | Auditoria e rastreabilidade | Em desenvolvimento | `src/governance.ts`, `src/database.ts`, `src/AuditModule.tsx`, `src/automationEngine.ts`, serviços de domínio | Esta sprint adiciona instrumentação transacional a Core, oportunidades, Customer Success, backup/reset e amplia filtros; Vitest cobre snapshots e rollback; E2E cobre conversão/reload, CSV, merge, campanha, SLA e workflow | Cobertura por cada mutação e perfil demonstrativo ainda não foi exaustivamente exercitada; auditoria local não é imutável; conferir `docs/AUDIT_COVERAGE_MATRIX.md` |
| 23 | Seeds e cenários demonstrativos reiniciáveis | Em desenvolvimento | `src/core.ts`, `src/App.tsx` | Reset de leads/contatos/empresas exercitado | Restauração transacional de todos os domínios |
| 24 | Sistema visual corporativo, responsivo e consistente | Em desenvolvimento | `src/style.css`, componentes | Inspeção visual manual anterior | Tokens, QA de telas e contraste formal |
| 25 | Navegação, busca global e ações sem botões mortos | Em desenvolvimento | `src/GlobalSearch.tsx`, `src/App.tsx`, módulos | E2E busca acento-insensível com Ctrl+K, navega ao módulo, fecha com Escape e confirma filtro de permissão para contrato | Seleção/foco do registro em todas as entidades, debounce (busca local síncrona) e teste com todos os perfis |
| 26 | Desktop, tablet e mobile | Em desenvolvimento | `src/style.css` | Breakpoints implementados; sem matriz E2E | Validação sistemática por viewport |
| 27 | Teclado, semântica, contraste e leitores de tela | Em desenvolvimento | JSX e `src/style.css` | Inspeção parcial de AX | Auditoria WCAG completa |
| 28 | Português e inglês (e demais idiomas definidos) | Não iniciado | — | — | Catálogo i18n e teste de mudança de idioma |
| 29 | Preferências, tema, dados, notificações e restauração | Não iniciado | — | — | Central de configurações integrada |
| 30 | Privacidade e limitações de segurança explícitas | Validado | `docs/SECURITY_LIMITATIONS.md`, `src/Login.tsx` | Inspeção documental/UI | Verificar ausência de rede por automação |
| 31 | Performance, lazy loading e dados locais | Validado | `src/PerformanceChart.tsx`, Vite | Build: entrada 294,51 kB; gráfico 409,71 kB | Perfil em dispositivos modestos |
| 32 | Unit, integração, E2E e browsers | Em desenvolvimento | `src/__tests__/domain.test.ts`, `e2e/crm.spec.ts`, Vitest, Playwright | 23 testes Vitest e 12 Playwright Chromium; migrations v4/v5, importação, merge, busca, relatórios e persistência cobertos | Firefox, WebKit, matriz mobile e fluxos de insight/automação com mais ações pendentes |
| 33 | GitHub Pages, CI, base path e subdiretório | Em desenvolvimento | `vite.config.ts`, `.github/workflows/deploy.yml` | Build local; workflow não executado no GitHub | Testar workflow real após autorização e remoto |
| 34 | Documentação técnica e case | Em desenvolvimento | `README.md`, `docs/` | Arquivos revisados | Completar glossários, screenshots e EN |
| 35 | Exploração guiada para recrutadores | Em desenvolvimento | `src/Login.tsx` | Botão de entrada rápida | Jornadas guiadas/overlay por cenário |
| 36 | Fases e progresso fiel | Validado | `IMPLEMENTATION_STATUS.md` | Revisão contra arquivos e comandos | Atualizar a cada etapa |
| 37 | Sem ações falsas, erros escondidos ou dados reais | Em desenvolvimento | Aplicação e docs | Revisão manual parcial | Inspecionar todas as ações e estados |
| 38 | Critérios finais do MASTER PROMPT | Em desenvolvimento | Esta matriz | Itens não validados permanecem pendentes | Concluir cada linha crítica |
| 39 | Implementar, validar, testar, corrigir, documentar, retornar | Validado | `IMPLEMENTATION_STATUS.md`, `docs/QA_REPORT.md` | Registro de comandos | Manter protocolo nas próximas fases |
| 40 | Início e continuidade do trabalho | Validado | Repositório | Reabertura da base existente | Continuar sem reiniciar |

## Evidências resumidas do checkpoint anterior

- `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run test:e2e`, `npm run build` e `npm audit` passaram nesta etapa.
- Playwright Test configurado em `playwright.config.ts`; checkpoint anterior executou 11 testes Vitest e 5 testes Chromium. Veja o novo resultado na seção abaixo.
- Preview local do build respondeu HTTP 200 para HTML, JS e CSS usando caminhos relativos.
- O workflow não foi executado remotamente; não há remote Git configurado.

## Fase 4 — evidência desta etapa

- Implementação e status por requisito estão em `IMPLEMENTATION_STATUS.md` e neste quadro. “Em desenvolvimento” significa que a entrega é parcial.
- Testes desta etapa: 16 Vitest e 7 Playwright Chromium. Campanhas, atribuição, scoring, segmentos dinâmicos, RFM/ABC e drill-down cobertos; automações, importação, qualidade/deduplicação e trilha ainda pendentes.
- Fórmulas/denominadores: `docs/KPI_DICTIONARY.md`; critérios: `docs/BUSINESS_RULES.md`; modelo atualizado: `docs/DATA_MODEL.md`.
- RFM/ABC e campanhas não substituem Health Score; receita de campanha é valor de oportunidade ganha, não receita financeira reconhecida.

## Fase 4.2 — blocos A a E

- Schema Dexie v6 adiciona `domainEvents`, `auditLogs`, `notifications`, `automationRules` e `automationRuns` sem apagar stores de v1–v5.
- Audit/UI e workflows persistem no navegador. Notificações têm chave `dedupeKey` única. `automationRuns` preserva tentativas em índice composto não único e cada sucesso é aplicado uma vez por regra/evento.
- Regras iniciais: primeiro contato, lead quente, proposta, oportunidade estagnada, venda ganha/onboarding, cliente em risco, cliente sem interação, renovação próxima, SLA em risco e SLA violado/escalonamento.
- Teste E2E confirma lead classificado quente → tarefa → notificação → recarga sem duplicação → consulta de auditoria. Não valida ainda todos os gatilhos/ações de cada regra.
- Bloco C: Data Quality, merge controlado, CSV e fixtures de migração v4/v5 cobertos.
- Bloco D: relatórios locais por domínio com filtros de período, comparação de contagem de leads, exportação, campanhas, vendas, SLA, produtividade e pedidos; inteligência mantém scoring, segmentos, RFM/ABC. Insights determinísticos cruzam lead score, oportunidade envelhecida (proxy da criação, pois não há histórico de etapa), carteira e qualidade. É cobertura parcial, não BI abrangente.
- Bloco E: busca local agrupada por categoria, sem acento/caixa, Ctrl/Cmd+K, Escape e filtro de categorias por perfil. Navega ao módulo, mas nem toda tela aceita foco direto no registro.
- Validação desta revisão: 26 Vitest, 16 E2E Chromium aprovados; typecheck/lint/build/audit aprovados. 16/16 casos Chromium passaram; execução completa 18/19, com Firefox bloqueado no launch (`Could not find profile folder`); WebKit e Chromium mobile smoke passaram. Firefox/WebKit não executados.


## Fase 4.3 — execução e estado real (6 dez 2026)

| Requisito | Status | Evidência desta sessão | Pendências |
|---|---|---|---|
| Público de campanha por segmento, elegibilidade dinâmica e participantes materializados | Validado | `src/campaignAudience.ts`, `src/CampaignModule.tsx`; Vitest helper e Playwright confirmação de atualização, snapshot e auditoria | Público de contatos/empresas e atualização histórica com campanhas concluídas não suportados |

## Sprint 02 — automações e workflows (7 dez 2026)

| Grupo | Implementação/evidência | Status | Pendência/limite |
|---|---|---|---|
| Gatilhos e eventos | `automationRules.ts`, `automationEngine.ts`, `CoreModule.tsx`, `OperationsModule.tsx`, App temporal; teste de Lead Score, proposta/ganho, SLA, risco/saúde, renovação, inatividade e estagnação | Validado funcionalmente | Sem execução E2E individual por cada gatilho; Firefox bloqueado por RB-01 |
| Condições | Campos por gatilho/entidade; igualdade, desigualdade, texto, comparações numéricas/data, preenchido/vazio, AND/OR; validação de incompatibilidade; unitários | Validado | Sem linguagem de expressão arbitrária por decisão de segurança |
| Ações | Atividade, notificação, tag, atribuição, campo permitido e escalonamento; sucesso, idempotência, snapshots e fault injection parametrizados | Validado | Atualização automatizada restrita a allowlist documentada |
| Configuração de workflows | CRUD, duplicar, ativar/desativar, arquivar, resumo legível, eventos reais e histórico | Validado em Chromium | Não validado funcionalmente em Firefox |
| Simulação/execução | Preview sem mutação, mostra alvo/ação/permissão; E2E cria regra com condição, simula e executa manualmente | Validado em Chromium | Perfis de permissão são demonstrativos locais |
| Idempotência/loops/falhas | Uma execução por regra/evento; retries limitados a 3; depth 3; transação e falha; todos os tipos de ação exercitados | Validado em Vitest e Chromium | Não equivale a processamento distribuído/servidor |
| Temporal/notificações/SLA | App aberto + intervalo local de 60 s, principal restrito, dedupe, persistência; testes de relógio controlado e persistência | Validado funcionalmente | Sem execução com navegador fechado ou push externo |
| Regras demonstrativas | Primeiro contato, lead quente, proposta, estagnação (14 dias sem etapa), ganho/onboarding, risco/retenção, renovação (30 dias), SLA risco e escalonamento | Validado por unitários, integração e E2E representativos | Thresholds são regras demonstrativas locais |

## Sprint de encerramento 01 — auditoria transversal

O inventário de todas as chamadas de escrita localizadas em `src/` está em [AUDIT_COVERAGE_MATRIX.md](AUDIT_COVERAGE_MATRIX.md). Seed e migração são exceções sistêmicas; preferências/session são exceções de interface. Os serviços de mutação Core agora gravam cada registro, evento e auditoria na mesma transação; oportunidades usam mutação atômica por registro em vez de substituir a store; interações multi-entidade, Customer Success, contratos e pedidos passaram ao serviço comum; backup e reset registram suas operações, e o reset grava a entrada dentro da transação de restauração.

O schema IndexedDB permanece v6: `actorId` e `profile` são metadados opcionais do registro de auditoria preenchidos pelo hook de criação, sem alteração de store/índice nem migração destrutiva. O identificador é derivado do usuário demonstrativo; o perfil conhecido é inferido dos usuários demonstrativos configurados. Perfis não reconhecidos ficam explicitamente identificados como não reconhecidos. O histórico não é imutável.

Status: **Implementado, aguardando validação comportamental exaustiva**. Sprint 01.1 ampliou a evidência para 44 Vitest e 20 testes Chromium, incluiu fault injection em reset/backup/merge/CSV/automação e validou acesso de auditoria para os seis perfis. A matriz de cobertura identifica, por grupo, as variantes ainda sem assertions próprias; os testes de menu são permissões demonstrativas locais, não autorização de segurança.
| SLA opcional por horário comercial | Implementado; parcialmente validado | `src/ticketSla.ts`, `src/slaSettings.ts`, `src/OperationsModule.tsx`; 2 Vitest temporal e Playwright configuração/persistência | Não existe calendário de feriados nacionais automático; configuração é manual. Fluxo temporal e pausa em cada limite ainda precisam de E2E controlado |
| Busca direta ao registro | Parcialmente validado | `src/GlobalSearch.tsx`, App e módulos; Playwright abriu lead e filtrou/realçou atividade | E2E individual para oportunidade, empresa, contato, chamado, contrato, campanha e segmento; drawer só existe em algumas telas |
| Drill-down de vendas | Parcialmente validado | `src/ReportsModule.tsx`; Playwright abriu o detalhamento de etapa e identificou oportunidades consideradas | Outros KPIs/domínios, filtros combinados, comparações e autorização por registro |
| Atomicidade de auditoria em operações tocadas | Parcialmente validado | `src/governance.ts`, Operações, Campanhas, Segmentos, Automações e Notificações usam transação local; campanhas têm trilha E2E | Instrumentar oportunidades/pipeline, Customer Success, configurações e todos os CRUDs; auditoria local não é imutável |
| Automação, notificação e prevenção de repetição | Parcialmente validado | 26 testes Vitest; fluxo lead→atividade/notificação→reload; mutações de regras e notificações com auditoria | Matriz de todos os gatilhos/ações, execução manual desativada, erros e permissões |
| Matriz cross-browser | Parcialmente validado | Playwright WebKit desktop e Chromium Pixel 7 passaram smoke de persistência/navegação; Chromium desktop suíte completa | Firefox não iniciou (`Could not find profile folder`); demais viewports ainda sem matriz sistemática |
| BI, insights, configurações, backup, i18n, temas e demonstração | Em desenvolvimento / não iniciado conforme módulo | Atualização e limites detalhados em `IMPLEMENTATION_STATUS.md` | Vários requisitos originais seguem pendentes; Fase 4/Fase 5 não encerradas |

Baseline confirmado em `5cb4247`; commit desta sessão: `fix: consolidate CRM integrations and business-hour SLA`. Árvore limpa após o commit.

## Sprint 01.3 — RB-06 (7 dez 2026)

- Motivo de perda de oportunidade: **Implementado e validado** em `src/opportunityMutations.ts`, `src/PipelineModule.tsx` e `src/ReportsModule.tsx`. Vitest valida regras, snapshots, reabertura, autorização e rollback; Playwright valida interface, drill-down, auditoria e persistência no fluxo Chromium.
- Variantes Core: **Validado no serviço** para arquivo/exclusão de lead, edição de contato e empresa; exclusão com referências bloqueia sem mutação parcial. Playwright Core de arquivo/edição dessas entidades ainda não é declarado.
- Auditoria transversal Sprint 01: **Parcial**. A evidência nova resolve variantes selecionadas da matriz; as pendências nominais restantes estão em `docs/AUDIT_COVERAGE_MATRIX.md`. RB-06 permanece aberto e Sprint 01 não está encerrada.
- RB-07: **Resolvido funcionalmente**, sem alteração na política central.
- RB-01: **Bloqueado pelo ambiente**, Firefox encerra antes da aplicação (`Could not find profile folder`); não re-investigado nesta sprint.

## Sprint 01.2 — RB-07 e lacunas ainda abertas (7 dez 2026)

- Autorização simulada por serviço: **Implementado e validado**. `src/authorization.ts`, `src/governance.ts`, `src/backup.ts`, `src/csvImport.ts`, `src/dataQuality.ts`, `src/slaSettings.ts`, os módulos de campanhas/segmentos/notificações/insights e `src/automationEngine.ts`. Vitest 61/61 cobre seis atores, negação padrão, negação de escrita sem efeitos colaterais e guardas de operações especiais. Limite cliente local descrito em `docs/SECURITY_LIMITATIONS.md`.
- Auditoria transversal: **Parcial**. A matriz contém 26 grupos (23 auditáveis e 3 exceções), mas várias variantes de cada grupo seguem sem assertion própria. RB-06 permanece aberto; não tratar contagem de grupos como cobertura individual.
- Firefox: **Bloqueado pelo ambiente**, antes de iniciar a aplicação (`Could not find profile folder`). RB-01 permanece.


## Sprint 01.4 — encerramento do RB-06 (7 de dezembro de 2026)

- Requisitos cobertos: arquivamento de contato/empresa; estados de atividade; status de contrato; edição/arquivo de campanha; edição/exclusão de segmento e vínculos de audiência; merge de leads/contatos; falhas nas cinco ações de automação existentes; marcação coletiva de notificações; transições SLA operacionais e temporais.
- Evidência: testes de integração em `src/__tests__/domain.test.ts` (90/90 Vitest), com snapshots, ator/perfil, referências, transação, persistência e falha injetada quando aplicável. Os fluxos E2E existentes mantêm a verificação real de atendimento/SLA e demais módulos; a regressão final foi: Vitest 90/90; Chromium 21/21; Playwright completo 23 aprovados + 1 Firefox bloqueado antes do app.
- RB-06: resolvido funcionalmente. RB-07 permanece resolvido funcionalmente. RB-01 permanece bloqueado pelo ambiente Firefox. Isso não encerra as demais fases nem critérios de release.

## Auditoria UX/UI — tipografia e semântica (7 dez 2026)

- Escala e tokens estão em `src/style.css`; cabeçalhos de tabela com `scope="col"` nos TSX. Inventário detalhado e limitações em `docs/DESIGN_SYSTEM.md`.
- Dashboard pós-ajuste inspecionado visualmente em `docs/evidence/typography/dashboard-after.png`; DOM computado em Chromium: root 14px, H1 28px, H2/card 20/18px, menu/botão/célula 14px. 21 E2E Chromium passaram.
- Dashboard testado nas 16 larguras definidas, altura 900px; houve overflow residual até 390px. Isso é pendência responsiva, não critério de semântica tipográfica já corrigido. Demais rotas, contraste e zoom 200% não auditados nesta execução.
