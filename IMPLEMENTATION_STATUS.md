# Status de implementação

## Sprint 02 — encerramento funcional de automações e workflows (7 dez 2026)

- O motor existente foi evoluído sem alterar o schema v6: gatilhos de lead, oportunidades, atividades, SLA, Health Score/risco, renovação e inatividade possuem campos/condições configuráveis tipados; comparação de datas, texto e números usa operadores validados, com AND/OR.
- Ações disponíveis: criar atividade (inclui follow-up, onboarding e retenção conforme a configuração), gerar notificação, adicionar tag, atribuir responsável, atualizar campos permitidos e escalonar demonstrativamente. Campos fora da allowlist são rejeitados.
- UI de workflows: criar, editar, duplicar, ativar/desativar, arquivar, simular e executar manualmente; resumo legível, alvo previsto, autorização e histórico. Simulação não grava estado de negócio.
- Eventos reais de lead quente e alteração de Lead Score numérico, mudanças de atividades associadas, Health Score e risco foram conectados. Estagnação usa o último evento real de mudança de etapa (fallback para criação) e limite de 14 dias.
- Avaliação temporal na abertura e a cada 60 segundos enquanto o CRM está aberto. Principal local limitado (`Sistema TP CRM`) não recebe privilégios administrativos; somente ações temporais permitidas são aceitas. Não há processamento com navegador fechado.
- Idempotência, prevenção de loops/profundidade, transações de ação, registro de sucesso/falha e notificação persistente mantidos/validados. Não houve migração.
- Validação desta sprint: Vitest 103; lint/typecheck aprovados; Chromium e regressão completa registrados na seção Sprint 02 de `docs/QA_REPORT.md`. O preview de produção foi exercitado com fluxo de configuração, simulação, execução, persistência e histórico.
- O bloqueio Firefox RB-01 continua aberto. A Sprint 02 não encerra pendências globais de i18n, temas, BI, acessibilidade, responsividade e performance (RB-02). Consulte `docs/RELEASE_BLOCKERS.md`.

## Continuidade da Fase 4 — 6 de dezembro de 2026

Baseline real: HEAD `5cb4247`; o histórico local contém `eb1e960`, `5ca27f6`, `4c71523`, `c62aa7f` e `5cb4247`. O diretório de trabalho foi limpo antes das alterações desta sessão. Não há remoto configurado, push ou publicação.

## Fase 4.2 — blocos A e B implementados; evidências funcionais executadas

- Camada local de eventos de domínio e auditoria, com dados anteriores/posteriores, campos alterados, origem, usuário demonstrativo, correlação e filtragem de chaves sensíveis.
- Motor de workflows com regras demonstrativas editáveis, AND/OR, operadores tipados, múltiplas ações, ativar/desativar/duplicar/arquivar, simulação sem efeitos, execução manual e histórico.
- Ações suportadas: atividade/follow-up, notificação, tag, responsável e escalonamento local. Ação + execução + auditoria são gravadas em transação IndexedDB; repetição do mesmo evento é idempotente. Falhas são registradas, podem ser tentadas de novo até três vezes e operações das ações são transacionais.
- Notificações locais com deduplicação, categorias, prioridades, contador, filtros, leitura individual/coletiva e navegação relacionada.
- Gatilhos integrados para criação/alteração/conversão de lead e mudança/fechamento de oportunidade, atividades, chamados, ações de SLA e avaliação temporal na abertura. Signals temporais deduplicados: atividade vencida, SLA em risco/violado, oportunidade aberta há 14 dias, cliente em risco/sem interação recente e renovação em até 30 dias.
- IndexedDB schema v6 adiciona eventos, auditoria, notificações, regras e execuções; sem remover tabelas v4/v5.
- Eventos de domínio e auditoria são locais e demonstrativos, não imutáveis. O log do evento ocorre após a persistência do registro nas telas existentes; ações automatizadas com run/auditoria/notificação/atividade são transacionais.
- O padrão do SLA continua em horas corridas (alta 4h, normal 8h, baixa 24h); risco é a última hora antes do prazo. A Fase 4.3 adiciona modalidade comercial configurável, com política congelada no chamado quando aberto.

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
- Limites mantidos: BI e insights cobrem apenas subconjuntos documentados; instrumentação de auditoria em Customer Success, oportunidades e outros módulos ainda não é transversal; busca direta foi validada para atividade e lead, mas não em todas as entidades/perfis. A Fase 4.3 adiciona audiências de campanhas, SLA comercial e drill-down de vendas.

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

## Preparação de Release Candidate — 6 de dezembro de 2026

O baseline desta sessão foi `f64912d` (árvore limpa, branch `main`, sem remoto), com os seis commits solicitados confirmados. Não reiniciei o produto. O MASTER PROMPT original anexado não está disponível no checkout; a auditoria usa prompts recebidos nesta conversa e a matriz existente, e essa limitação está registrada no checklist.

### Entrega funcional desta sessão

- Configurações deixou de ser um toast informativo e passou a abrir uma central real.
- Preferências de tema claro/escuro/sistema e idioma pt-BR/en/es persistem no localStorage; o tema aplica tokens na estrutura principal e na área de configurações. O seletor de idioma apenas persiste e define `html.lang`; a tradução integral está pendente. O tema escuro ainda não cobre todas as superfícies dos módulos.
- Backup JSON schema v1 exporta todas as stores Dexie v6 atuais; importação valida JSON, tamanho, versão, tabelas, chaves únicas e referências conhecidas antes de apresentar prévia. A restauração exige confirmação e substitui as stores do TP CRM em transação Dexie; em sucesso a aplicação recarrega os dados persistidos.
- Dados de sessão e credenciais não são exportados. Preferências visuais/idioma permanecem locais e fora do backup.
- A área Demonstração guiada agora apresenta seis jornadas por módulos reais, permite avançar, voltar, reiniciar e sair e inclui Sobre o projeto. Teste Chromium direcionado aprovou a jornada comercial; validação em todos os perfis e acessibilidade do overlay permanecem pendentes.
- A restauração do seed demonstrativo ficou disponível em Configurações com confirmação, transação nas stores do TP CRM e redefinição do locale/tema. Vitest e Playwright Chromium direcionado passaram; falha injetada durante seed/rollback continua não testada.

### Validação executada nesta sessão

- `npm ci`: passou (183 pacotes instalados, 184 auditados; 0 vulnerabilidades no resumo de instalação). O npm avisou que o script opcional de `fsevents@2.3.3` não está aprovado; não foi autorizado.
- `npm run typecheck`: passou.
- `npm run lint`: passou.
- `npm run test`: passou, 29/29 (inclui roundtrip do backup, rejeição de referência inválida e restauração do seed demonstrativo).
- `npm run test:e2e`: 21 passaram, 1 falhou em Firefox antes da aplicação abrir. Todos os testes Chromium, incluindo reset seed e jornada guiada, e smoke WebKit/Chromium Pixel emulado passaram. Firefox 159 build 1572 falhou com `Could not find profile folder`; `TMPDIR=/tmp` e reinstalação forçada do browser Playwright não alteraram o erro.
- Build de produção: passou com 2.204 módulos; bundle principal 487,46 kB min / 141,15 kB gzip; gráfico lazy 409,71 kB / 116,99 kB. `npm audit`: zero vulnerabilidades reportadas. `git diff --check`: passou.
- Preview compilado sob `/projects/tp-crm/`: login, Configurações sem vazamento do dashboard, tema escuro, backup export/import, reload e busca passaram; sem erros de página/requisição. Na tela Configurações, 320/375/768/1366 × 900 passaram sem overflow horizontal. Screenshots reais inspecionados em `docs/evidence/production-build/`.

### Estado real

Fase 4 e Fase 5 permanecem incompletas. A lista item a item e os bloqueadores estão em `docs/RELEASE_CHECKLIST.md` e `docs/RELEASE_BLOCKERS.md`. Não apto para auditoria final ou release candidate publicável até fechar requisitos obrigatórios.

## Validação desta etapa

- `npm ci`: passou; 184 pacotes auditados, aviso informativo de install-script bloqueado para `fsevents`.
- `npm run typecheck`: passou no conjunto final.
- `npm run lint`: passou no conjunto final.
- `npm run test`: passou, 1 arquivo / 23 testes Vitest, incluindo auditoria, automação, qualidade, mesclagem, CSV e migrações v4/v5.
- `npm run test:e2e`: última execução, 12 testes Playwright Chromium aprovados, cobrindo lead quente→atividade/notificação, importação CSV, mesclagem manual, auditoria, busca global, filtros de permissão e relatório/exportação.
- `npm run build`: passou em ES2020; entrada JS 449,07 kB minificada (130,72 kB gzip); gráfico lazy 409,71 kB (116,99 kB gzip).
- `npm audit`: 0 vulnerabilidades.
- `git diff --check`: passou. Preview de produção em `http://127.0.0.1:4174/` respondeu HTTP 200; JS/CSS referenciados também HTTP 200 com caminhos relativos. O workflow remoto do GitHub Pages não foi executado.
- Commit local: `5cb4247` — `feat: add data governance and CRM intelligence`.

Resultados e limites estão registrados em `docs/QA_REPORT.md`; implementação e validação permanecem estados distintos.


## Fase 4.3 — consolidação funcional executada

- Blocos trabalhados: integração de público de campanha com segmentos dinâmicos; SLA comercial opcional, pausa/retomada com notificações e primeira resposta auditada; mutações de atividade/chamado e gestão de regras/notificações com evento e auditoria transacionais; busca direta para registro em módulos compatíveis; drill-down de alguns relatórios de vendas.
- Campanhas: elegibilidade é recalculada sobre os leads correntes; participantes ficam materializados na criação/edição que altera o segmento ou após atualização explícita. O snapshot não muda a atribuição single-touch nem os resultados históricos. E2E validou 3 elegíveis/participantes, base alterada para 4 elegíveis sem alterar snapshot, atualização confirmada e trilha.
- SLA: padrão segue corrido; modo comercial configurável permite fuso IANA, dias da semana, expediente e feriados. Chamados novos guardam modalidade/calendário e prazo; chamados anteriores preservam modo legado e prazo. Eventos de risco/violação temporais são deduplicados e avaliados na abertura e enquanto o módulo está aberto, sem serviço em background. E2E validou persistência da configuração; Vitest validou sexta-feira, fim de semana, feriado, pausa/retomada e limite de violação.
- Busca: resultados selecionados agora passam a abrir/filtrar/realçar registro nos módulos Core, Operações, Campanhas, Segmentos e Pipeline; E2E validou abertura de lead e linhas de atividade. Não há drawer em todos os módulos.
- BI: drill-down em vendas lista oportunidades efetivamente incluídas por etapa/período e permite navegar ao registro; não cobre todos os indicadores/domínios nem todas as permissões solicitadas.
- Auditoria: operações de campanha, atualização de segmento, configurações de SLA, regras de automação, leitura coletiva/individual de notificações e CRUD/status de atividades/chamados estão registradas na mesma transação da alteração. Outros módulos ainda persistem mudanças antes de emitirem eventos, portanto auditoria global permanece parcial.
- Validação corrente: `npm ci` passou (183 pacotes adicionados, 184 auditados); typecheck passou; lint passou após repetição sequencial (a primeira execução em paralelo com Playwright falhou ao percorrer `test-results` temporário); Vitest 26/26; Chromium E2E 16/16; execução multi-browser: 18 passaram e Firefox bloqueou antes da aplicação por `Could not find profile folder`; WebKit e Chromium mobile smoke passaram; build passou (JS principal 470,32 kB minificado/135,92 kB gzip, gráfico lazy 409,71 kB/116,99 kB); npm audit 0 vulnerabilidades; `git diff --check` passou. Preview de produção verificado por navegador em `127.0.0.1:4174`: login, configuração de SLA, busca global e console sem erros.
- A suíte multi-browser completa permanece bloqueada pelo launch do Firefox do ambiente; não declarar Firefox validado. O build principal cresceu em relação ao checkpoint anterior (449,07 kB → 470,32 kB min; 130,72 kB → 135,92 kB gzip). Não foi feita otimização específica nesta etapa.
- Commit local desta sessão: `fix: consolidate CRM integrations and business-hour SLA`; árvore limpa. Sem remoto, push ou publicação.
- Pendente: cobertura BI e insights total, auditoria transversal completa, testes de acesso direto para todas as entidades, internacionalização pt-BR/en/es, temas, backup/restauração, configuração central completa, demo guiada, WCAG 2.2 AA, matriz de viewports, performance/Lighthouse e Firefox. A Fase 4 e Fase 5 não estão concluídas.

## Sprint de encerramento 01 — auditoria transversal (6 de dezembro de 2026)

### Implementação desta sessão

- Copiado sem edição o anexo original disponível para `docs/MASTER_PROMPT.md`.
- Inventariadas as escritas IndexedDB em código de aplicação; detalhes e exceções em `docs/AUDIT_COVERAGE_MATRIX.md`.
- Core (leads, contatos, empresas, arquivamento e conversão) passou a persistir deltas por registro junto com evento e auditoria na mesma transação. Removidos os antigos helpers de substituição de store (`saveCoreDatabase`/`saveOpportunityDatabase`) sem auditoria.
- Criação/mudança de etapa de oportunidade passou a ser por registro e transacional com evento/auditoria, sem `clear` e regravação integral para uma operação individual.
- Customer Success: criação/atualização de contrato, pedido, pesquisa, onboarding, interação/última interação e tarefa de retenção passou pelo serviço de mutação auditada.
- Backup restaurado inclui trilha `backup.restored` na transação de substituição. O reset registra `demo.reset` na mesma transação do seed e documenta a substituição do histórico.
- Novos registros de auditoria recebem identificador derivado do usuário demonstrativo e perfil conhecido inferido por hook Dexie. A interface de detalhe mostra esses metadados; filtros cobrem entidade, usuário, ação, origem e período.
- O schema continua v6; metadados opcionais de ator/perfil não exigem índice ou migração.

### Estado de validação

- Typecheck, lint, Vitest e build passaram antes da última pequena ampliação dos metadados de auditoria; resultado pós-alterações está em validação e será registrado no QA Report.
- Chromium isolado: 19/19 aprovados. Suíte completa: Chromium e smoke WebKit desktop/Chromium mobile emulado aprovados; Firefox falhou antes da aplicação com `Could not find profile folder`.
- Preview de produção: interação criou lead, abriu detalhe da auditoria, conferiu snapshot, recarregou e encontrou o lead persistido; zero `pageerror`. Screenshot em `docs/evidence/production-build/audit-trail-interaction.png`.
- Validação final: typecheck, lint, Vitest 31/31, Chromium isolado 19/19, build e npm audit passaram. Suíte completa: 21 aprovados; Firefox falha antes de iniciar a aplicação (`Could not find profile folder`). Preview de produção confirmou criação, snapshot/ator, navegação e persistência após reload.
- Status desta responsabilidade: **Implementado, aguardando validação comportamental exaustiva**. Ainda faltam testes específicos para todas as mutações/perfis e fault injection em cada caminho de backup/reset. A auditoria é local/demonstrativa, não imutável. Fases 4 e 5 não estão concluídas.

## Sprint 01.1 — encerramento e validação da auditoria (6 de dezembro de 2026)

- Baseline confirmado: commit `d8090a9`, árvore limpa no início; `docs/MASTER_PROMPT.md` comparado byte a byte com o anexo disponível e corresponde integralmente.
- Reset demonstrativo agora recebe o ator ativo e atualiza/restaura somente as chaves TP CRM de LocalStorage por compensação se houver falha; a interface de Auditoria permite filtrar por perfil.
- Testes acrescentados: mapeamento usuário/perfil para seis usuários; rollback da restauração na gravação de `domainEvents` ou `auditLogs`; rollback do reset e recuperação de preferências; falha transitória de LocalStorage; rollback da mesclagem, importação CSV e execução de automação.
- Playwright expandido para confirmar perfil e snapshots em conversão, filtros/perfil da auditoria, reset e cancelamento, backup restaurado, pedido de Customer Success, leitura de notificação, alteração de regra e transições SLA.
- Validação após `npm ci`: typecheck, lint, Vitest 44/44, Chromium 20/20, suíte completa 22 aprovados + Firefox launch bloqueado, build, audit (0 vulnerabilidades), diff-check; preview compilado com fluxo de criação/auditoria/filtro/persistência e 0 `pageerror`.
- Inventário: 26 grupos/linhas (23 trilhas de negócio/configuração instrumentadas; 3 exceções justificadas: preferências/sessão, seed, migrações). A matriz registra por grupo quais ações ainda não tiveram assertions próprias; não se interpreta teste representativo como cobertura total de cada verbo.
- Permissões: menus dos seis perfis e acesso ao módulo de Auditoria para Admin/Analista de CRM foram testados. A política permanece demonstrativa e baseada na navegação local; ver RB-07, sem promessa de segurança ou guard central em serviço.
- Reset não oferece atomicidade conjunta IndexedDB+LocalStorage. Compensação é testada em falha IndexedDB e falha transitória de storage; indisponibilidade persistente do próprio LocalStorage continua uma limitação.
- Status Sprint 01.1: **AUDITORIA TRANSVERSAL PARCIAL**. Os principais fluxos e falhas críticas estão exercitados; ainda existem variantes sem teste específico detalhadas na matriz e ausência de autorização central em serviços. Firefox permanece bloqueado no ambiente, mas não bloqueia esta validação funcional Chromium/WebKit.

## Sprint 01.2 — autorização e auditoria (7 de dezembro de 2026)

- Implementada política central `src/authorization.ts`: seis usuários demo mapeados a perfis, RBAC por módulos/operações e negação por padrão para identidade, recurso ou ação desconhecida.
- A matriz alimenta menu e busca. Verificações ocorrem antes das transações Core/domínio e nos caminhos diretos de CSV, mesclagem, backup, restauração/reset, SLA, campanhas, segmentos, insights, notificações e ações de automação. Automação manual restrita ao Administrador; gatilhos respeitam as capacidades do ator e o principal temporal tem escopo limitado.
- Testes unitários/de integração: 62/62 aprovados; incluem matriz parametrizada de perfis e comprovação de que escritas negadas não deixam registro, evento ou auditoria. A autorização é demonstrativa local, nunca uma fronteira de segurança.
- RB-07: **Resolvido funcionalmente**, baseado em implementação e evidência de teste. RB-06: permanece aberto porque variantes de mutação da matriz ainda aguardam assertions específicas. Auditoria transversal: **Parcial**, não encerrada.
- Regressão Sprint 01.2: `npm ci`, typecheck, lint, Vitest, build e `npm audit --audit-level=low` aprovados; Chromium isolado 20/20. Playwright completo: 22 aprovados e Firefox bloqueado antes da página por `Could not find profile folder`. O primeiro Chromium isolado falhou por porta 4173 ocupada durante execução concorrente; reexecutado sozinho, passou 20/20.
- Build atualizado: JS principal 496,74 kB min / 143,69 kB gzip; chunk lazy de gráficos 409,71 kB / 116,99 kB. Schema continua v6; sem migração.

## Sprint 01.3 — RB-06 e perda de oportunidade (7 de dezembro de 2026)

- Confirmado commit inicial `f5f13fa` e árvore limpa.
- Implementado motivo de perda obrigatório e histórico de perdas; “Outros” requer descrição, oportunidades legadas não são preenchidas artificialmente. Relatórios incluem distribuição e drill-down por motivo.
- Pipeline permite atribuição de responsável; mutações de proposta, perda e atribuição gravam snapshots, evento e auditoria atomicamente e verificam o ator pela política central.
- Core preserva campos não editáveis em contato/empresa e bloqueia exclusão de lead com atividade/oportunidade relacionada para evitar órfãos.
- Sem migração; IndexedDB permanece v6 e compatível com backup JSON genérico.
- Validação: `npm ci`; typecheck; lint; Vitest 72/72; Chromium E2E 21/21; suíte completa 23 passou e Firefox bloqueou antes da aplicação; build/audit/diff-check aguardam registro final desta execução.
- **Status:** RB-07 resolvido; RB-01 bloqueado por `Could not find profile folder`; RB-06 **parcial e aberto**. Pendências exatas estão em `docs/AUDIT_COVERAGE_MATRIX.md`, incluindo estados de atividade/contrato/campanha/segmento, merge de lead/contato, falhas de ações de automação, leitura coletiva e snapshots SLA. Sprint 01 não encerrada.


## Sprint 01.4 — 7 de dezembro de 2026

- Foco restrito aos nove grupos residuais de RB-06; nenhum módulo novo ou migração de dados.
- Os componentes agora chamam funções testáveis para transições de atividades, atendimento/SLA, contratos, campanhas, segmentos e leitura coletiva.
- Corrigida exclusão de segmento referenciado: transação limpa `audienceSegmentId` das campanhas e preserva participantes materializados.
- Cobertura ampliada para merge lead/contact, falhas individuais de cada tipo de ação e sinal SLA temporal com relógio controlado.
- Vitest 90/90; typecheck e lint aprovados; Chromium 21/21; suíte completa 23 aprovados + Firefox bloqueado; build e audit aprovados. Preview de produção validado em Chromium: login, criação de chamado e evento de auditoria; 0 erros de página. Tentativa separada pós-reload não localizou a linha e não foi usada como evidência.
- RB-06: funcionalmente concluído; regressão final aprovada nos ambientes disponíveis, com ressalva Firefox. RB-07 resolvido funcionalmente. RB-01 continua bloqueado por inicialização Firefox fora do app.

## Auditoria UX/UI — tipografia e semântica (7 de dezembro de 2026)

- Adicionados tokens tipográficos sem trocar DM Sans/Manrope, reforçada escala de texto-base, títulos, menu, botões, tabelas e campos.
- Cabeçalhos de tabelas TSX agora usam `scope="col"`. Headings seguem h1 do App Shell/Login, com seções h2/h3.
- Chromium E2E 21/21, Vitest 90/90, typecheck, lint e build aprovados. Evidência visual pós-ajuste em `docs/evidence/typography/dashboard-after.png`.
- Escopo validado: DOM renderizado do Dashboard, 16 larguras de 320 a 3440px a 900px de altura. Overflow persiste em 320–390px; será tratado na revisão de responsividade. Não houve validação integral de contraste/WCAG, zoom 200%, leitor de tela nem de todas as rotas em todos os viewports.

## Documentação e licenciamento — 7 de dezembro de 2026

- README reestruturado em pt-BR com funcionalidades e estados parciais alinhados às evidências, credenciais demonstrativas, instalação, scripts, arquitetura, persistência, limitações, tecnologias, capturas disponíveis e documentos existentes.
- `LICENSE` atualizado para o texto MIT integral solicitado com copyright `Copyright (c) 2026 Thiago Pereira`. O aviso anterior `TP CRM contributors` foi preservado como registro em `THIRD_PARTY_NOTICES.md`; package metadata mantém a versão `0.1.0` e `private: true`.
- Inventário de dependências baseado nos metadados declarados em `package-lock.json`. Nenhuma fonte/imagem raster foi encontrada no runtime; a origem/licença de `public/reference-dashboard.svg` não está documentada e sua redistribuição precisa ser confirmada.
- Validação documental: 32 títulos, um H1, 60 links Markdown resolvidos localmente, cercas de código balanceadas, sem caminho privado absoluto. `npm install --package-lock-only --ignore-scripts --offline`, typecheck, lint, Vitest 90/90, build, `npm audit --audit-level=low` (zero vulnerabilidades reportadas) e `git diff --check` passaram.
- Playwright e `npm ci` não foram executados novamente nesta etapa documental. O último resultado Playwright continua sendo o checkpoint de tipografia registrado acima.
- Limitações mantidas visíveis: publicação não realizada, Firefox bloqueado antes da aplicação, BI/i18n/temas/responsividade/acessibilidade ainda parciais e aviso do bundle principal acima de 500 kB.
