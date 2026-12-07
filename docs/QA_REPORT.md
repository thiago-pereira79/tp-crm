# Relatório QA — histórico e execução corrente (Fase 4.2 parcial)

## Fase 4.2 — blocos A e B

- Baseline confirmado antes das alterações: commits `eb1e960`, `5ca27f6`, `4c71523`, `c62aa7f`; 16 unitários e 7 E2E passavam; typecheck/lint/build/audit sem erro; schema Dexie v4/v5 presente.
- Schema v6: eventos, auditoria, notificações, regras e execuções. Migração preserva stores definidas anteriormente. Não foi executada contra cópia real de IndexedDB v5; esta migração precisa de teste explícito com fixture antiga.
- Depois do bloco: 18 testes Vitest passaram; 8 cenários Chromium passaram. Fluxo novo confirma lead quente cria tarefa e notificação, persiste após recarga e consulta `lead.created` na auditoria.
- `npm run typecheck`, `npm run lint`, `npm run test`, `npm run test:e2e` e `npm run build` passaram. Build: entrada JS 400,92 kB (117,85 kB gzip), gráfico 409,71 kB (116,99 kB gzip).
- Evento+auditoria são atômicos um com o outro; eventos de CRUD preexistente são emitidos após a operação business ter sido persistida. Ações do workflow junto com run, audit e atividade/notificação são transacionais. Auditoria segue local e modificável.
- Avaliação temporal está limitada ao app/módulo em uso, conforme requisito; sem servidor/background. Horas corridas; janela de risco até 1h. Horário comercial permanece pendente.
- Pontos encontrados e corrigidos durante esta etapa: imports duplicados no App, seletor E2E ambíguo do sino, limite de overload do Dexie.transaction e parser JSX na tela de edição; validação final passou após correções.

O texto acima registra a execução histórica dos blocos A/B. Os blocos C–E foram acrescentados posteriormente; consulte a execução corrente abaixo.

## Release Candidate 1.0 — execução de 6 de dezembro de 2026

### Baseline e histórico

- HEAD inicial `f64912d`; árvore limpa; branch `main`; nenhum remoto. Os hashes `eb1e960`, `5ca27f6`, `4c71523`, `c62aa7f`, `5cb4247` e `f64912d` foram confirmados no histórico local.
- A pasta continha documentação de rastreabilidade, mas o MASTER PROMPT original não estava armazenado no repo. A checklist usa o conteúdo dos prompts recebidos e a matriz disponível; isso limita a verificação literal de qualquer requisito apenas presente no anexo original.
- `npm ci`: passou; 183 pacotes instalados, 184 auditados. O npm emitiu `install-scripts ... fsevents@2.3.3 (install: (install scripts present))`; o script não foi aprovado, pois não houve evidência de que fosse necessário. `npm audit`: 0 vulnerabilidades reportadas.

### Implementação e testes

- A Configuração agora é uma rota funcional; preferências de tema/idioma persistem. Tema claro/escuro/sistema atualiza a classe do shell e responde à mudança do sistema. A cobertura do dark mode é parcial. Locale persiste e atualiza `html.lang`, mas traduções completas estão pendentes e avisadas na UI.
- Backup JSON schema v1 serializa todas as stores v6; valida tamanho máximo 20 MB, schema, timestamp, tabelas necessárias/desconhecidas, primárias únicas e FKs conhecidas. A prévia pede confirmação; substituição acontece em transação apenas nas stores Dexie do CRM. Não há upgrade entre versões de backup; versão desconhecida é recusada. Sessão e preferências localStorage não são parte do backup.
- `npm run typecheck`: passou. `npm run lint`: passou. `npm run test`: passou 29/29. Cobertura nova: backup roundtrip, rejeição de referência inválida sem alterar base e restauração do seed demonstrativo.
- Demonstração guiada: E2E Chromium direcionado passou para a jornada comercial (início no módulo Leads, avanço para Pipeline, retorno, reinício e saída). As seis jornadas estão presentes e cada etapa leva a um módulo real. Não foi executada a suíte completa após essa adição; a cobertura por perfil permanece pendente.
- Restauração da demonstração original: Vitest comprovou retorno aos três leads seed, quatro oportunidades e quatro pedidos; removeu um registro visitante e restaurou tema/locale padrão. E2E Chromium criou um lead visitante, aceitou a confirmação e verificou que o registro foi substituído pelo seed.
- `npm run test:e2e`: 21 passaram e 1 falhou (22 total). Todos os cenários Chromium (incluindo restauração seed, demonstração guiada, backup/restauração, preferência persistente, busca e fluxos existentes) passaram; smoke WebKit desktop e Chromium mobile emulado passaram. O Firefox falhou antes de a aplicação abrir: `Could not find profile folder.`
- Investigação Firefox: Playwright 1.65.0 usa Firefox 159.0 build 1572; o diretório temporário do macOS tinha permissão de escrita. A execução isolada com `TMPDIR=/tmp` repetiu o erro. `npx playwright install --force firefox` reinstalou o binário gerenciado de 107.6 MB, mas a execução isolada posterior voltou a apresentar o mesmo erro. Nenhum perfil real ou configuração do sistema foi alterado. Causa permanece não determinada; Firefox permanece bloqueado, não aprovado.
- `npm run build`: passou; 2.204 módulos. Entrada principal: 487,46 kB min / 141,15 kB gzip; `PerformanceChart`: 409,71 kB / 116,99 kB. Comparado ao baseline 470,32/135,92 kB, a entrada cresceu 17,14 kB min e 5,23 kB gzip, incluindo configurações/backup, jornadas guiadas e reset seed; sem otimização nesta etapa.
- Build estático montado como symlink em `/projects/tp-crm/` e servido por Python HTTP server local. Chromium carregou o app, fez login, abriu Configurações, alternou tema, exportou/importou backup, resetou a demo seed com confirmação, recarregou, abriu busca global e percorreu início/avanço da jornada guiada. O reset removeu registro visitante e repôs Bruno seed. HTTP 200, sem erros de página nem requests falhos. Screenshots foram inspecionados em `docs/evidence/production-build/`. A captura inicial encontrou dashboard vazando na rota Configurações; corrigido no shell.
- Na auditoria responsiva da tela Configurações, 320 px apresentou overflow de 25 px. Causa localizada no `body` ainda com `min-width:350px` e no layout principal. Foi corrigida para 320 px com largura do `.main` vinculada ao espaço restante e breadcrumb oculto em viewport estreito. Build foi refeito; página compilada testada em 320, 375, 768 e 1366 px (altura 900): `documentElement.scrollWidth` e `body.scrollWidth` ficaram iguais à viewport nas quatro larguras. A captura `docs/evidence/production-build/settings-320.png` foi inspecionada. Essa evidência limita-se à tela Configurações, não a todas as rotas exigidas.
- A restauração de backup, preferências e assets funcionaram no build sob subdiretório. O workflow GitHub Pages remoto não foi executado.
- Lighthouse e axe não estão instalados (`npm ls lighthouse` e `npm ls @axe-core/playwright axe-core` vazios). Não foram adicionadas dependências apenas para essa rodada; métricas Lighthouse/auditoria automatizada não foram feitas. A matriz completa de viewports, WCAG manual, cross-browser funcional total e controles de overflow de cada rota permanecem pendentes.
- `npm audit`: 0 vulnerabilidades; `git diff --check`: passou. Typecheck, lint, unitários, build e suíte E2E foram executados após backup/reset seed; suíte termina 21/22 por Firefox.
- Commits locais desta rodada: `da4e153` (`feat: add local CRM settings and backup recovery`), `c75b59e` (`feat: add guided recruiter journeys`) e `e3fea5a` (`feat: add confirmed demo data restoration`). Sem remoto, push ou publicação.

### Parecer técnico

**NÃO APTO** para auditoria final/publicação. Os requisitos obrigatórios de BI, instrumentação transversal, localização completa, tema completo, demonstração guiada, restauração ao seed, matriz responsiva/acessibilidade e navegação global uniforme não estão encerrados. O Firefox também permanece bloqueado externamente. Ver `RELEASE_CHECKLIST.md` e `RELEASE_BLOCKERS.md`.

Executado em `/Users/thiagopereira/Desktop/TP-CRM`, 6 de dezembro de 2026. O relatório distingue os módulos que esta etapa validou das pendências listadas em `IMPLEMENTATION_STATUS.md` e `TRACEABILITY_MATRIX.md`.

## Comandos e resultados históricos do checkpoint A/B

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

## Limites do checkpoint A/B

Playwright foi executado apenas em Chromium. Firefox/WebKit, mobile/tablet, acessibilidade WCAG e performance em dispositivo modesto não foram executados. Não há cobertura nesta etapa de importação CSV, mesclagem de duplicados, automações, notificações persistentes, auditoria transversal, busca global ou BI completo. O fluxo de SLA permanece o previamente validado, em horas corridas; não foi adicionada integração com automação/notificações. O workflow remoto do GitHub Pages não foi executado e não há publicação.

## Execução corrente — blocos C–E

- Histórico local confirmado no início: `eb1e960`, `5ca27f6`, `4c71523` e `c62aa7f`. A árvore estava limpa antes da implementação. `npm ci` foi executado no início: concluiu, apesar do aviso de script opcional de `fsevents` não aprovado; não foram alteradas dependências depois disso.
- Bloco C: 23 testes Vitest e E2E para CSV/mesclagem/migração v4/v5. O preview CSV trata BOM, delimitador por vírgula/ponto e vírgula/tab, aspas/quebras de linha, tamanho 5 MB e linhas inválidas. Duplicados são ignorados, inválidos rejeitados; atualização de registros existentes não é permitida. Importação + evento/auditoria usa transação. Merge manual e relações conhecidas usam transação local.
- Blocos D/E: relatórios usam stores IndexedDB atuais, filtro de domínio/período e exportação; busca normaliza acento/caixa, Ctrl/Cmd+K, Escape e categoria por perfil; insights são regras locais documentadas. E2E confirmou navegação de busca, restrição de contrato para Analista de CRM, filtro e download CSV do relatório.
- Execução final: `npm run typecheck` passou; `npm run lint` passou; `npm run test` passou (1 arquivo, 23 testes); `npm run test:e2e` passou (12 Playwright Chromium); `npm run build` passou em ES2020 (2197 módulos transformados; entrada JS 449,07 kB min / 130,72 kB gzip; gráfico lazy 409,71 kB / 116,99 kB gzip); `npm audit` encontrou 0 vulnerabilidades; `git diff --check` passou.
- Preview do build em `http://127.0.0.1:4174/`: HTML HTTP 200; paths relativos para JS/CSS carregaram HTTP 200. O build estático usa `base: './'`. `npm ci` havia concluído no início da etapa e o lockfile/dependências não foram modificados depois.
- Commit local criado após validação: `5cb4247` (`feat: add data governance and CRM intelligence`). Árvore limpa após o commit. Sem remoto configurado.
- E2E apenas Chromium; Firefox/WebKit e dispositivos móveis não executados. Nenhuma verificação remota ou publicação foi feita.
- Limitações: migração v4/v5 coberta por fixtures, sem abrir cópia real de IndexedDB de visitante; horário comercial de SLA pendente; busca navega ao módulo sem selecionar todos os registros; relatórios/insights cobrem subconjunto explícito; busca local síncrona sem debounce; perfil é filtro de UI e não autorização de segurança.


## Fase 4.3 — execução final desta sessão (6 de dezembro de 2026)

### Baseline e dependências

- HEAD preexistente `5cb4247`; commits solicitados `eb1e960`, `5ca27f6`, `4c71523`, `c62aa7f`, `5cb4247` encontrados. Sem remoto e sem alterações antes da sessão.
- `npm ci`: passou, 183 pacotes adicionados e 184 auditados. Nesta repetição não houve aviso de execução pendente do script fsevents; as execuções de testes não apresentaram dependência desse script. Nenhum script foi aprovado indiscriminadamente.
- `npm audit`: 0 vulnerabilidades.

### Verificações

- `npm run typecheck`: passou.
- `npm run lint`: passou em execução sequencial. Uma execução paralela com Playwright retornou ENOENT ao tentar percorrer `test-results`, diretório temporário gerado/limpo pelo E2E; não era erro de lint do código. A repetição sequencial passou.
- `npm run test`: 1 arquivo, 26 testes passaram. Inclui deadline comercial por expediente, sexta-feira, fim de semana, feriado, pausa/retomada e igualdade no limite; cobertura unitária não substitui E2E temporal com relógio controlado.
- `npm run test:e2e`: 16/16 casos do projeto Chromium passaram; execução configurada completa teve 18 aprovados e 1 falha antes da aplicação no launch do Firefox (`Could not find profile folder`). E2E verifica campanha/snapshot, SLA persistido, pausa→notificação, primeira resposta auditada, seleção direta de lead e drill-down de oportunidades.
- Playwright extra: WebKit desktop e Chromium Pixel 7 passaram 1 smoke cada para persistência e busca direta de atividade. Firefox foi tentado em execução conjunta e isolada, falhando no launch anterior à página: `Could not find profile folder.` O browser está listado na instalação do Playwright; `npx playwright install firefox` não reparou o problema. Firefox não validado.
- `npm run build`: passou; 2199 módulos transformados. JS principal: 470,32 kB minificado / 135,92 kB gzip; `PerformanceChart`: 409,71 kB / 116,99 kB gzip. Comparado ao baseline documentado, o JS principal cresceu 19,71 kB min e 4,84 kB gzip. Lighthouse não executado.
- `npm audit`: 0 vulnerabilidades; `git diff --check`: passou após a execução final.
- Preview de produção em `http://127.0.0.1:4174/`: HTTP 200 para HTML, JS e CSS. Navegador Chromium abriu login, entrou como administrador, abriu configuração de SLA e busca global; sem `pageerror` ou erros de console nessa interação. Base relativa está presente (`base: './'`); teste de mounting completo em subdiretório não foi executado nesta sessão.

### Limites desta validação

Não foram testadas todas as rotas e larguras pedidas, WCAG 2.2 AA, Lighthouse, todos os perfis em todos os browsers, nem todos os gatilhos de automação. Firefox está bloqueado pelo runtime. Fase 4 e Fase 5 seguem incompletas. Commit local `fix: consolidate CRM integrations and business-hour SLA`; árvore limpa. Não foi configurado remoto nem publicado o produto.

## Sprint de encerramento 01 — rodada final (6 de dezembro de 2026)

### Implementação e rastreabilidade

- Inventário das chamadas IndexedDB de código de aplicação criado em `docs/AUDIT_COVERAGE_MATRIX.md`; seeds/migrações e preferências/session foram distinguidos de escritas de negócio.
- `persistCoreMutation` grava diferenças individuais de lead, contato e empresa, evento e auditoria na mesma transação; falha simulada no `auditLogs.add` reverte registro e evento.
- Oportunidades agora gravam somente o registro alterado junto a evento/auditoria, sem limpar e reescrever a store. Customer Success usa mutação auditada para contratos, pedidos, pesquisas, onboarding, interação/última interação e tarefas de retenção.
- Restauração de backup preserva logs importados e acrescenta `backup.restored` na mesma transação. Reset grava `demo.reset` na transação que restaura o seed e substitui explicitamente o histórico anterior.
- Hook IndexedDB preenche `actorId` derivado e perfil demonstrativo conhecido em novos audit logs; a interface mostra usuário, perfil, correlação e snapshots. Filtros incluem entidade, usuário, ação, origem e período. Registro relacionado navega quando existe módulo compatível.
- Schema permanece IndexedDB v6; não houve alteração de stores/índices nem migração. MASTER PROMPT foi copiado integralmente do anexo para `docs/MASTER_PROMPT.md`.

### Comandos e resultados reais

- `npm ci`: passou; 183 pacotes instalados / 184 auditados. Aviso de script opcional não aprovado `fsevents@2.3.3`; nenhum script foi aprovado.
- `npm run typecheck`: passou.
- `npm run lint`: passou.
- `npm run test`: 31/31 passaram, incluindo snapshots before/after, ator/perfil, backup/reset e rollback quando a escrita de auditoria falha.
- `npm run test:e2e`: 21 passaram; 1 falhou antes da aplicação no launch do Firefox Playwright com `Could not find profile folder`. Chromium funcional, WebKit desktop smoke e Chromium mobile emulado passaram.
- `npx playwright test --project=chromium`: 19/19 passaram isoladamente após as assertivas de auditoria em vendas, Customer Success e automações.
- `npm run build`: passou em ES2020; 2.204 módulos. JS principal 493,09 kB min / 142,57 kB gzip; chunk lazy de gráfico 409,71 kB / 116,99 kB gzip.
- `npm audit`: zero vulnerabilidades reportadas. `git diff --check`: sem erros até a inclusão das anotações finais.
- Preview de produção em `http://127.0.0.1:4175/`: lead criado, detalhe `lead.created` conferido (snapshots, `actorId`/perfil), navegação direta ao lead e persistência após reload passaram; zero `pageerror`. Evidência: `docs/evidence/production-build/audit-trail-interaction.png`.

### Limites e status

- Firefox permanece bloqueado antes de carregar a aplicação e não foi validado; não classificar o problema ambiental como aprovação nem como falha do CRM.
- Nem cada mutação e cada perfil demonstrativo têm E2E próprio de sucesso/falha. A matriz explicita cobertura e lacunas. Eventos derivados de scoring/automation são processados após o commit base; ações próprias do motor mantêm sua transação.
- Reset/backup ainda não têm fault-injection E2E para cada etapa. A auditoria é local e mutável, sem garantias de não repúdio/imutabilidade.
- Status desta sprint: **Implementado, aguardando validação comportamental exaustiva**. Fases 4/5 e release continuam incompletas; RB-01, RB-02 e RB-06 seguem registrados.
## Sprint 01.1 — encerramento da auditoria transversal (6 de dezembro de 2026)

### Baseline e contexto

- HEAD inicial confirmado: `d8090a9` (`feat: strengthen transactional audit coverage`); árvore limpa antes do trabalho. O anexo original e `docs/MASTER_PROMPT.md` correspondem byte a byte (`cmp` exit 0).
- `npm ci` passou (183 pacotes, 184 auditados; 0 vulnerabilidades). Aviso mantido sem autorização: script opcional `fsevents@2.3.3` não aprovado; nenhuma dependência alterada.
- Matriz: 26 grupos/linhas de inventário; 23 grupos auditáveis com evento/trilha descritos; três exceções são preferências/sessão, seed e migrações. As linhas agrupam verbos, então evidência representativa não equivale a teste dedicado de toda variante.

### Implementação e falhas controladas

- Reset passou a receber o usuário demonstrativo ativo. Chaves exclusivas do TP CRM em LocalStorage são snapshotadas; se escrita de preferência ou transação IndexedDB falhar, tenta restaurar os valores anteriores. Não se declara atomicidade conjunta entre LocalStorage e IndexedDB.
- Filtro por perfil adicionado à consulta de auditoria. E2E cobre menus para os seis perfis, acesso ao módulo de auditoria para Admin e Analista de CRM e snapshots com os atores Camila/Mariana.
- Fault injection executada em oito casos/pontos: gravação de audit no Core; evento e audit na restauração (2); audit no reset; falha transitória de LocalStorage no reset; audit em merge; audit em CSV; audit em automação. Transações revertidas sem mutação/evento de sucesso parcial nos casos testados. Reset conserva chave externa não relacionada ao TP CRM.
- Cobertura de navegador expandida para cancelamento/sucesso de reset, backup restaurado com audit histórico, pedido de Customer Success, leitura de notificação, edição de regra, pausa/retomada SLA, identificação de ator/perfil e filtro por perfil.

### Comandos e resultados

| Comando | Resultado |
|---|---|
| `npm ci` | Aprovado; 183 pacotes instalados, 184 auditados; aviso opcional de `fsevents` mantido |
| `npm run typecheck` | Aprovado |
| `npm run lint` | Aprovado |
| `npm run test` | 44/44 Vitest aprovados |
| `npm run test:e2e` | 22 aprovados; Firefox falhou antes da aplicação: `Could not find profile folder` |
| `npx playwright test --project=chromium` | 20/20 aprovados isoladamente |
| WebKit desktop / Chromium mobile | 1 smoke cada aprovado na suíte completa; não é paridade funcional completa |
| `npm run build` | Aprovado; 2.204 módulos; JS principal 493,49 kB min / 142,67 kB gzip; gráfico lazy 409,71 / 116,99 kB |
| `npm audit --audit-level=low` | 0 vulnerabilidades reportadas |
| `git diff --check` | Aprovado após remoção de linha em branco extra no CHANGELOG |

- Preview do build em `http://127.0.0.1:4176/`: Chromium criou lead, filtrou a auditoria pelo perfil, conferiu snapshots/`usuarioDemoId`/perfil, recarregou e confirmou persistência. `pageerror`: 0. Este fluxo não substitui cobertura completa de preview em todas as rotas.
- Firefox manteve exatamente o erro de launch anterior à página: `firefox-1572/.../firefox/Nightly.app/.../MacOS/firefox -no-remote -headless -profile <tmp>/playwright_firefoxdev_profile-* -juggler-pipe -silent`, stderr `Could not find profile folder.` Nenhuma reinstalação repetida nesta rodada; navegador permanece não validado.

### Status e limites

- A responsabilidade funcional fica **parcial**, não concluída: a matriz enumera verbos sem assertions próprias (p.ex. arquivos Core arquivados/excluídos, variantes de editar/cancelar campanha/contrato, transferência de FK de mesclagem de lead/contato e alguns snapshots de falha). O perfil cobre menu e filtro de auditoria, mas os serviços não possuem um guard central baseado na matriz; os menus são somente demonstrações locais, conforme RB-07.
- O MASTER PROMPT foi confirmado integralmente pelo hash/comparação com o anexo disponível; nenhuma limitação de integridade da fonte foi encontrada.
- Nenhum remoto, push, publicação ou alteração de schema. Commit desta rodada será informado depois da criação local.

## Sprint 01.2 — autorização central (7 de dezembro de 2026)

| Verificação | Resultado observado |
|---|---|
| `npm ci` | Aprovado; 183 pacotes instalados, 184 auditados, 0 vulnerabilidades; aviso opcional `fsevents@2.3.3` mantido sem aprovar script |
| `npm run typecheck` | Aprovado |
| `npm run lint` | A primeira execução concorreu com limpeza de `test-results` e falhou ENOENT; execução isolada posterior aprovada |
| `npm run test` | 62/62 aprovados em 2 arquivos |
| `npx playwright test --project=chromium` | Primeira tentativa bloqueada por porta 4173 já ocupada pela suíte concorrente; execução isolada posterior aprovada, 20/20 |
| `npm run test:e2e` | 22 passaram; 1 projeto Firefox falhou antes da aplicação, `Could not find profile folder` |
| WebKit / Chromium mobile | Smokes existentes passaram dentro da suíte completa; não representam paridade funcional completa |
| `npm run build` | Aprovado; principal 496,74 kB min / 143,69 kB gzip; chunk de gráficos 409,71 kB / 116,99 kB |
| `npm audit --audit-level=low` | Aprovado; 0 vulnerabilidades reportadas |
| `git diff --check` | Aprovado na execução inicial; repetir após documentação final |

Testes de autorização adicionados em `src/__tests__/authorization.test.ts` verificam seis perfis e bloqueio por serviços antes de persistir negócio, evento ou auditoria. Testes existentes comprovam rollback de transações isoladas. Firefox continua bloqueado e RB-01 não foi encerrado. A auditoria continua **parcial** devido às variantes individuais ainda listadas em `docs/AUDIT_COVERAGE_MATRIX.md` (RB-06). Nenhuma validação de autorização de servidor é aplicável ou alegada.

### Preview de produção — Sprint 01.2

- Build local preview em `http://127.0.0.1:4177/` foi aberto em Chromium headless. Como Analista de atendimento, o navegador criou atividade pela interface e verificou diretamente no object store `auditLogs` a entrada associada: ator `Pedro Alves`, perfil `Analista de atendimento`, origem manual e resultado success. Na tela Settings o controle de reset estava desabilitado para esse perfil. Erros `pageerror`: 0.
- O script inicial de inspeção foi corrigido após erro de sintaxe na própria chamada Node; execução subsequente foi concluída com os resultados acima. O preview é local e temporário, não publicado.
- Bundle desta compilação: principal 496,80 kB min / 143,74 kB gzip; chunk lazy de gráficos 409,71 kB / 116,99 kB.

## Sprint 01.3 — validação executada (7 de dezembro de 2026)

- Correção funcional: transição para Perdida agora exige motivo cadastrado; “Outros” exige descrição. `lossHistory` preserva cada ocorrência ao reabrir; relatórios agrupam oportunidades legadas sem motivo sem inferir um valor.
- Atribuição de responsável no cartão de Pipeline usa o serviço central de mutação e grava `opportunity.assigned` com snapshots. Proposta/perda também usam `moveOpportunity`, com validação de motivo antes da transação.
- `persistCoreMutation` recusa exclusão de lead associado a atividade ou oportunidade na transação; teste confirma que os registros referenciados e trilha permanecem inalterados. Edição de contato/empresa preserva campos que não pertencem ao formulário.
- Testes novos: 10 Vitest (total atual: 72/72 em dois arquivos); Chromium E2E novo cobrindo atribuição, formulário de perda, requisito de descrição “Outros”, drill-down do relatório, reabertura e snapshot de auditoria.
- Regressão: `npm ci` passou; typecheck e lint passaram; `npm run test` 72/72; `npx playwright test --project=chromium` 21/21; `npm run test:e2e` 23 passaram e Firefox bloqueou antes da aplicação (`Could not find profile folder`). WebKit desktop e Chromium mobile emulado passaram seus smoke tests na suíte.
- `npm run build`: aprovado; 2.206 módulos; JS principal 501,75 kB min / 145,03 kB gzip; gráfico lazy 409,71 / 116,99 kB. O build emite aviso de chunk principal acima de 500 kB.
- Preview do build em `http://127.0.0.1:4178/`: Chromium criou oportunidade, reatribuiu responsável, registrou perda com “Outros”, recarregou, confirmou persistência, consultou o drill-down de motivo e leu snapshots na auditoria; 0 `pageerror`.
- `npm audit --audit-level=low`: 0 vulnerabilidades reportadas. `git diff --check`: aprovado. `npm ci` instalou 183 pacotes/184 auditados e manteve aviso de script opcional `fsevents@2.3.3` não aprovado.
- Schema permanece v6, sem migração.
- **RB-06 continua aberto**: ver variantes exatas ainda pendentes na matriz de cobertura. Sprint 01 não foi encerrada funcionalmente.


## Sprint 01.4 — auditoria comportamental residual

- Baseline confirmado: HEAD `5dd2573` e árvore limpa antes das alterações.
- Extraído `src/auditedMutations.ts` e ligado aos módulos existentes para testar as mesmas funções transacionais que executam mudanças de status de atividade/chamado/SLA/contrato, salvar/arquivar campanhas, salvar/excluir segmentos e marcar notificações em lote.
- Defeito corrigido: `audienceSegmentId` não é índice Dexie; a exclusão de segmento agora procura referências dentro da transação e desassocia campanhas de forma auditada, mantendo audiência materializada.
- Testes direcionados e completos nesta etapa: Vitest 90/90; typecheck aprovado; lint aprovado.
- Novos fault injections: falha da auditoria reverte atividade/ticket/SLA/contrato/campanha/segmento/notificação; automações são injetadas individualmente nas ações existentes.
- Teste temporal usa `vi.spyOn(Date, 'now')` (não timers globais): evento de risco 30 min antes do limite, violação no limite, duas notificações (risco e escalonamento) e reavaliação idempotente.
- Build, E2E, audit e `git diff --check` pós-alterações ainda serão registrados depois da regressão final. Firefox continua bloqueado antes do app pelo erro conhecido `Could not find profile folder`; não foi re-investigado nesta sprint.

- Regressão final: Vitest 90/90, typecheck e lint aprovados; Chromium 21/21; Playwright completo 23 aprovados e 1 falha ambiental Firefox (`Could not find profile folder`, antes do app); build aprovado (principal 502.45 kB min / 145.29 kB gzip; gráfico lazy 409.71/116.99 kB); `npm audit --audit-level=low` 0 vulnerabilidades; `git diff --check` aprovado.
- Preview compilado em `http://127.0.0.1:4193/`: Chromium realizou login demonstrativo, criou chamado, navegou à auditoria e confirmou o evento `ticket.created`; 0 `pageerror`. Uma tentativa adicional de sequência pós-reload não localizou a linha esperada e não foi usada como evidência. Preview permanece disponível temporariamente.

## Auditoria de tipografia, HTML semântico e Design System — 7 dez 2026

- Inspeção estática de 18 componentes TSX de tela/módulo e `src/style.css`; teste renderizado no dashboard compilado em Chromium. O inventário encontrou a escala anterior concentrada em 7–11px (176 declarações de tamanho catalogadas), root 13px, h2/h3 base 12/11px, menu 11.5px, botão 10px, tabela 8/9px e campo normalmente 11px.
- Centralizados tokens de família, escala, pesos e entrelinha. A revisão visual do screenshot pós-ajuste confirmou hierarquia de h1 28px, h2 20px e títulos de card 18px sem redesenho; tabela e controles agora renderizam 14px, cabeçalho 12px, menu 14px.
- Todos os `<th>` dos componentes TSX receberam `scope="col"`. Estrutura encontrada: h1 compartilhado no App Shell por página ativa (Login tem h1 próprio), títulos de diálogo h2, navegação `nav`, região principal `main` e seções/artigos nos módulos. Sidebar usa marca em texto forte, sem título concorrente.
- Playwright Chromium: 21/21 aprovados após os ajustes. Typecheck, lint, Vitest 90/90, build e diff-check aprovados. Bundle principal atualizado 503.82 kB minificado / 145.35 kB gzip; aviso >500 kB permanece registrado para performance. Screenshot renderizado e inspecionado: `docs/evidence/typography/dashboard-after.png`.
- Viewports medidas no Dashboard: 320, 360, 375, 390, 412, 430, 540, 768, 820, 1024, 1280, 1366, 1440, 1920, 2560 e 3440 px × 900. Não foi uma auditoria de todas as rotas. Overflow horizontal permaneceu em 320–390px (320: 362px; 360: 382px; 375: 390px; 390: 397px). Não foi mascarado; encaminhar para auditoria responsiva. Sem overflow de documento observado a partir de 412px no dashboard.
- A inspeção não identificou `<img>` no código React; ícones Lucide são SVG inline. Cabeçalhos de tabelas têm escopo de coluna. Há grupos visuais ainda montados como `div` em listas de contatos/notificações/jornadas; não foi feita conversão ampla para `ul/li`.
- WCAG 2.2 AA, contraste medido, ampliação 200%, leitor de tela, todas as telas em todos os viewports, temas/idiomas e auditoria manual completa não foram validados nesta execução. A screenshot anterior não foi capturada antes da alteração; apenas evidência posterior disponível.

## Documentação e licenciamento — 7 dez 2026

- Estrutura Markdown do README verificada por script local: um H1, níveis sem saltos, 32 títulos, 60 links relativos resolvidos, cercas de código balanceadas e sem caminhos privados absolutos. Não foi criado `README.en.md`, conforme a instrução final de idioma.
- Conteúdo de `LICENSE` comparado com o texto integral MIT solicitado, incluindo copyright 2026 de Thiago Pereira. `package.json` mantém `private: true`, versão `0.1.0`, autor Thiago Pereira e licença MIT; lockfile sincronizado sem alteração de versões de dependências.
- `npm install --package-lock-only --ignore-scripts --offline`: concluído; lockfile atualizado, zero vulnerabilidades reportadas. Não foram executados `npm ci` nem Playwright nesta etapa documental.
- Typecheck aprovado; lint aprovado; Vitest 90/90; build aprovado (503,82 kB JS principal minificado/145,35 kB gzip; chunk de gráfico 409,71 kB/116,99 kB); `npm audit --audit-level=low`: zero vulnerabilidades reportadas; `git diff --check`: aprovado.
- Os metadados de licença conhecidos no lockfile foram inventariados em `THIRD_PARTY_NOTICES.md`. A licença/autoria de origem de `public/reference-dashboard.svg` não está informada no checkout; o arquivo foi mantido e a confirmação de redistribuição permanece pendente. Isso não altera o runtime, que não carrega o SVG como interface.
- Nenhuma publicação, remoto ou push foi configurado. Firefox e limitações de produto permanecem conforme os bloqueadores existentes.

## Sprint 02 — automações e workflows (7 dez 2026)

- Lacunas corrigidas: condição livre foi substituída por campos tipados por gatilho; operadores de texto, número, data e vazio/preenchido foram implementados; adicionada ação `UpdateField` limitada a allowlist; simulação exibe alvo e permissão prevista; execução manual usa o ator ativo.
- Gatilhos conectados: eventos de Lead Score numérico e classificação quente, atividades vinculadas que alteram scoring, Health Score em polling, e oportunidades estagnadas calculadas desde o último evento de etapa. Sinais temporais iniciam na abertura e repetem a cada 60 s enquanto o app está aberto; ações do principal temporal são limitadas a atividade/notificação.
- Regras demonstrativas: primeiro contato, lead prioritário, follow-up de proposta, estagnação por 14 dias, onboarding após ganho, retenção, renovação em até 30 dias, SLA em risco e escalonamento. Períodos são regras locais demonstrativas; não há comunicação externa.
- Vitest: 103/103 aprovados em 2 arquivos. Cobertura inclui condição, seis ações, sucesso/falha, snapshots, idempotência, limite de profundidade, avaliação temporal e falha transacional. Typecheck, lint e build passaram.
- Playwright: Chromium isolado 22/22 aprovados; os 22 casos Chromium também passaram na suíte completa. E2E cria regra com condição, simula sem efeitos, executa manualmente e confirma tarefa/histórico após recarga. Suíte completa: 24 aprovados de 25; um teste Firefox falhou no launch (`Could not find profile folder`) antes de a página abrir. WebKit desktop e Chromium mobile emulado passaram smoke.
- Preview de produção em `http://127.0.0.1:4188/`: lead → criar regra → condição → simular → executar → confirmar atividade → recarregar → consultar `success`; zero `pageerror`. A primeira tentativa voltou ao login porque a sessão não foi marcada para persistir; repetida com “Manter nesta sessão” e passou integralmente.
- Build: 2.208 módulos; entry principal 519,90 kB minificado / 148,99 kB gzip; gráfico lazy 409,71 kB / 116,99 kB gzip. Aviso de chunk >500 kB permanece para performance. `npm audit --audit-level=low`: zero vulnerabilidades reportadas. `git diff --check`: aprovado.
- Limites: não há execução temporal com navegador fechado. Firefox permanece RB-01; automações não encerram as demais pendências globais de BI, responsividade, acessibilidade, i18n/temas e performance.
