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
