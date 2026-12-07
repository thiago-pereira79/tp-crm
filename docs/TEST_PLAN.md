# Plano de testes

## Executados nesta etapa

### Sprint 02 — automações e workflows (7 dez 2026)

- Vitest: 103/103 passaram. Abrange condições tipadas (texto, número, data e presença), AND/OR, validação de configuração, simulação sem escrita, seis ações implementadas com falha controlada, snapshots, idempotência, profundidade máxima e sinais temporais.
- Playwright Chromium: 22/22 aprovados na execução isolada; a regressão completa também passou os 22 casos Chromium.
- Suíte completa Playwright: 24 aprovados de 25; um teste Firefox falhou antes da página abrir (`Could not find profile folder`). WebKit desktop e Chromium mobile emulado passaram smoke, sem equivaler a paridade funcional.
- Teste isolado corrigido: pipeline agora espera o snapshot real `Proposta` → `Ganha` na auditoria e passou após a correção da expectativa do teste.
- Preview de produção: fluxo de login, criação de lead e workflow, configuração de condição, simulação, execução, atividade resultante, reload e histórico persistido passou sem `pageerror`.
- A suíte não é uma permutação individual de todo gatilho, ação e perfil. Firefox continua bloqueado antes de iniciar a aplicação; WebKit desktop e Chromium mobile são smoke tests.

- Vitest (23): domínio de leads/conversão e persistência; Customer Success/Health Score/churn; SLA; Lead Score; campanhas; RFM/ABC/segmentos; CSV escaping/import parsing; qualidade; merge/transações; migrações v4/v5; sanitização de auditoria; simulação sem mutação; idempotência e eventos temporais.
- Playwright Chromium (12): perfis/permissões; busca global por teclado com acentos e filtro de perfil; relatório com domínio/período/exportação; conversão/persistência; oportunidades/dashboard; ticket/SLA; Customer 360; campanha/scoring/conversão; segmentos/RFM/ABC; lead quente→atividade/notificação→reload→auditoria; CSV import e dedupe; merge e trilha.
- Build de produção e compatibilidade de `base: './'`.

## Ainda necessários

- Fluxos completos de importação CSV e merge para cada entidade; duplicados CSV apenas ignorados na política atual.
- Automações/idempotência, notificações, auditoria e busca para cada módulo/perfil.
- Migração IndexedDB em banco legado real e restauração de backup.
- Falhas simuladas no meio de transações e integridade referencial completa.
- Browser matrix Firefox/WebKit, viewports móveis/tablet, acessibilidade WCAG e performance em hardware modesto.
- Testes para SLA em limites temporais e integração de eventos de SLA com notificações/auditoria.
- Matriz E2E para cada gatilho/ação da automação, falha transacional/retry, limite diário e profundidade máxima.


## Revisão Fase 4.3

- Vitest passou 26/26; adicionados cálculos SLA comercial para expediente, sexta-feira, fim de semana, feriado, pausa/retomada e limite exato.
- Chromium Playwright passou 15/15; E2E adicional de campanha/snapshot, configuração SLA persistente, pausa com notificação, primeira resposta auditada, lead aberto via busca e drill-down de oportunidades.
- Smoke adicional passou em WebKit desktop e Chromium com dispositivo Pixel 7 para criar/persistir atividade e navegar ao resultado pesquisado. Firefox não iniciou no ambiente (`Could not find profile folder`), repetido isoladamente; permanece não validado.
- O preview de produção foi aberto com Chromium headless; verificados login, configuração de SLA, busca global e ausência de erros de página/console.
- Matriz completa de viewports, fluxos E2E para todas as entidades, teste temporal controlado de SLA, WCAG 2.2 AA, Lighthouse e subpath mounting real continuam pendentes.

## Release Candidate — 2026-12-06

- `npm ci`: aprovado (183 adicionados, 184 auditados); aviso de script opcional `fsevents@2.3.3` não autorizado.
- Typecheck e lint: passaram após a entrega de backup/configurações.
- Vitest: 29/29 passaram; inclui exportar/restaurar stores, rejeitar relacionamento inexistente antes de mutar a base e restaurar o seed original.
- Playwright release: 21/22 passaram. Os cenários Chromium funcionais e smoke WebKit desktop/Chromium mobile emulado passaram; Firefox falhou no launch, antes de `page.goto`, com `Could not find profile folder`. A repetição isolada com `TMPDIR=/tmp` e reinstalação forçada do Firefox Playwright reproduziram o erro.
- Nenhum Firefox, WebKit mobile, dispositivo físico, matriz completa de viewports, axe/WCAG ou Lighthouse foi validado. Um fluxo parcial foi exercitado em subpath com build estático, mas não todas as rotas/deep links.
- Resultado da última suíte completa `npm run test:e2e`: 21 aprovados / 1 falha antes da aplicação no Firefox. A falha é a mesma limitação documentada no QA Report.

## Demonstração guiada

- Teste Chromium direcionado: gestão comercial inicia em Leads, avança para Pipeline, retorna, reinicia e sai; todas as seis jornadas são exibidas.
- Teste Chromium direcionado e Vitest: restauração da demonstração pede confirmação, remove registro de visitante e repõe os dados seed do CRM, preservando o restante do navegador.
- Perfis/jornadas restantes e acessibilidade do overlay não foram validados; o teste direcionado não substitui a suíte E2E completa.
- A aplicação buildada, npm audit e `git diff --check` aguardam a rodada final pós-edições.

## Sprint de encerramento 01 — auditoria transversal

- Unit/integration: criação e edição Core; snapshots before/after; evento qualificado; ator demonstrativo, ID derivado e perfil; falha injetada na gravação do audit reverte negócio e evento. Backup e reset verificam que o registro das operações acompanha a restauração.
- E2E Chromium: conversão de lead depois de criação, persistência após reload e consulta de detalhe mostrando valores antes/depois e usuário ativo; os fluxos preexistentes cobrem alteração de oportunidade, atividade/ticket/SLA, Customer 360, campanha, segmentos, importação, mesclagem, automação e leitura de auditoria.
- Preview do build de produção em `127.0.0.1:4175`: criou lead, abriu registro `lead.created`, conferiu snapshot do email, recarregou e encontrou o registro persistido; zero `pageerror`. Screenshot: `docs/evidence/production-build/audit-trail-interaction.png`.
- Limite: nem cada mutação e cada perfil possui caso E2E/falha isolado; os caminhos cobertos e exceções estão enumerados em `docs/AUDIT_COVERAGE_MATRIX.md`. Firefox está bloqueado antes da inicialização da aplicação no ambiente atual.

## Sprint 01.1 — validação transversal da auditoria

- Vitest: 44 casos aprovados nesta rodada; inclui mapeamento dos seis usuários→perfis, snapshots, rollback de persistCoreMutation, falha em evento/auditoria durante restore, reset, merge, CSV e automação, e compensação de preferências do reset em falha.
- Playwright Chromium: 20/20 aprovados. Fluxos abrangem seis menus/permissões de navegação, restauração/reset (incluindo cancelamento e auditoria), comercial com snapshots/ator, oportunidade ganha, atendimento com pausa/retomada/primeira resposta/resolução, Customer Success com pedido/contrato/interação/satisfação, campanhas, segmentação, automação/configuração/histórico/notificação, CSV e merge.
- Suíte Playwright completa: 22 aprovados; Firefox falhou no launch antes de abrir a página com `Could not find profile folder`; WebKit desktop e Chromium mobile emulado passaram smoke. Não declarar Firefox validado.
- O teste de permissão demonstra ocultação de módulos e acesso de auditoria por perfil na UI. Ele não prova uma barreira de autorização de serviço nem segurança real; RB-07 permanece.
- Build de produção preview: Chromium criou lead, filtrou auditoria por perfil, comparou snapshot/ator e confirmou persistência após reload; 0 `pageerror`. Build atual 493,49 kB min / 142,67 kB gzip; gráfico lazy 409,71 / 116,99 kB. `npm audit` 0 findings; `git diff --check` passou no fechamento.
- A matriz de cobertura contém 26 grupos: 23 que exigem auditoria e 3 exceções (preferências/sessão, seed e migração). Mesmo quando há teste no grupo, verbos/variantes pendentes ficam listados na coluna de status.
