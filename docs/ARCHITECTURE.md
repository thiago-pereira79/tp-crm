# Arquitetura

SPA React + TypeScript compilada com Vite, sem backend obrigatório. O estado persistente fica no IndexedDB via Dexie. Componentes usam live queries para refletir mudanças locais; funções puras de domínio concentram cálculos de scoring, atribuição, segmentação, RFM, ABC e exportação. `base: './'` mantém assets relativos para subdiretórios, inclusive GitHub Pages.

O schema Dexie evolui por versões sem apagar tabelas existentes. A versão 4 adiciona relações de campanha e lead de origem e cria campanhas; a versão 5 cria segmentos salvos. Seeds são inseridos por metadados idempotentes e não reatribuem leads com uma campanha já definida. Pedidos e contratos do Customer Success permanecem fonte de dados do RFM/ABC e do Health Score.

## Fluxos e fontes

- Leads e atividades: `src/core.ts`, `src/CoreModule.tsx`, `src/leadScoring.ts`.
- Campanhas e atribuição: `src/campaigns.ts`, `src/CampaignModule.tsx`; métricas derivadas de leads e oportunidades.
- Segmentos, RFM e ABC: `src/intelligence.ts`, `src/IntelligenceModule.tsx`; pedidos, empresas, contratos, atividades, tickets e pesquisas locais.
- CSV: `src/csv.ts`, serialização com BOM e neutralização de fórmulas.
- Persistência/migração: `src/database.ts`.
- Eventos e auditoria: `src/governance.ts`; evento e registro de auditoria são gravados em transação local.
- Workflows: `src/automationEngine.ts` avalia regras sobre eventos, aplica ações locais em transação e guarda histórico; `src/AutomationModule.tsx` configura e consulta.
- Notificações: store `notifications` com `dedupeKey` único, lida pelo shell e apresentada por `src/NotificationsModule.tsx`.
- Consulta de auditoria: `src/AuditModule.tsx` pesquisa, filtra, pagina e detalha alterações.
- Governança e CSV: `src/dataQuality.ts`, `src/DataQualityModule.tsx` e `src/csvImport.ts` calculam métricas, identificam suspeitas, mesclam com confirmação e importam em transação.
- Relatórios: `src/ReportsModule.tsx` deriva tabelas por domínio de leads, oportunidades, campanhas, pedidos, atividades, tickets, workflows e auditoria; `src/IntelligenceModule.tsx` calcula segmentos, RFM e ABC.
- Insights: `src/InsightsModule.tsx` aplica regras transparentes aos dados de aquisição, vendas, carteira e qualidade. Criar tarefa requer confirmação e grava atividade/evento/auditoria atomicamente.
- Busca: `src/GlobalSearch.tsx` consulta stores locais, normaliza acentos/caixa, agrupa por módulo, restringe categorias conforme o perfil demonstrativo e suporta Ctrl/Cmd+K e Escape.

## Limitações

Não existe autenticação ou autorização real; perfis e permissões são demonstrativos no cliente. A persistência é local ao navegador/dispositivo. O registro de seed não equivale a backup. A auditoria é demonstrativa, local e não inviolável. Eventos/auditoria de operações preexistentes são emitidos depois da transação de negócio; workflows, importação, mesclagem e tarefas criadas por insight usam transações locais em seus respectivos escopos. A arquitetura ainda tem componentes consultando Dexie diretamente; separação completa em repositórios por domínio continua pendente. Nenhuma chamada de comunicação externa é executada. Os relatórios e insights cobrem conjuntos definidos de métricas/regras, não todos os requisitos do MASTER PROMPT. Busca navega para o módulo, sem selecionar automaticamente a linha em todas as telas.


## Fase 4.3 — integrações acrescentadas

`persistDomainMutation` grava a alteração indicada, evento de domínio e trilha de auditoria na mesma transação Dexie. Esta sessão aplicou o helper a atividades, tickets, campanhas, segmentos, configurações de SLA, regras e notificações; o restante da aplicação ainda tem operações instrumentadas depois da gravação e deve ser migrado gradualmente. `slaSettings.ts` persiste a configuração local de expediente, e `ticketSla.ts` calcula minutos comerciais usando `Intl`/IANA timezone sem dependência externa. Tickets novos guardam a política aplicada para que mudanças posteriores não recalcularem prazos antigos. O público de campanha usa cálculo dinâmico de elegibilidade e uma lista materializada de participantes, atualizada apenas mediante ação explícita.

## Backup e preferências de interface

`backup.ts` serializa todas as stores conhecidas pelo schema Dexie corrente em JSON com `app`, versão própria e timestamp. O parser impõe tamanho máximo, verifica versão, presença de stores, registros, chaves primárias únicas e referências conhecidas; a restauração substitui somente tabelas da instância `tp-crm-local` numa transação multi-store. A camada não executa upgrade de versões de backup antigas: formato incompatível é rejeitado sem alteração. Idioma e tema ficam em localStorage namespaced, fora do backup; `html.lang` acompanha a preferência. A camada de idioma ainda não provê catálogo completo de traduções. Tema escuro aplica tokens no shell/settings e não foi validado em todas as telas.

`demoGuides.ts` descreve seis jornadas locais em passos sem mutação automática. `DemoGuideModule.tsx` apresenta contexto do projeto e percursos; o estado do app mantém a jornada ativa enquanto a navegação passa por módulos existentes. A demonstração é explicativa e não simula operação em servidor.

`restoreOriginalDemoDatabase` em `backup.ts` limpa somente as stores declaradas na instância Dexie `tp-crm-local`, recria os seeds existentes dentro de transação e redefine preferências namespaced de tema/locale. Chaves legadas que podem ser lidas durante seed são removidas temporariamente e restauradas se a operação falhar. Não apaga storage genérico do navegador nem encerra a sessão demonstrativa.

## Auditoria transversal — sprint 01

Mutação Core usa `persistCoreMutation` em `src/governance.ts`, que calcula deltas e grava cada registro, evento de domínio e auditoria na mesma transação Dexie. O caminho substitui os helpers antigos de `clear`/`bulkPut` para CRUD. Oportunidades também usam mutação por registro via `persistDomainMutation`; seu estado de UI só é atualizado após a transação confirmar. Demais operações aplicáveis reutilizam `persistDomainMutation` ou transação local com stores de evento e auditoria explicitamente incluídas.

O hook `auditLogs.creating` adiciona `actorId` derivado da identidade demonstrativa e `profile` conhecido sem acrescentar store, índice ou versão; usuários não reconhecidos são marcados explicitamente. Operações automatizadas carregam `automationId` quando disponível. Backup restaurado preserva os logs importados e acrescenta seu próprio evento/audit na transação; reset limpa o histórico anterior explicitamente e grava `demo.reset` na transação do reset. Seed/migração e preferências/session ficam fora de auditoria de negócio. O log local é editável pelo visitante e não possui garantia de imutabilidade.

Inventário de caminhos e exceções: [AUDIT_COVERAGE_MATRIX.md](AUDIT_COVERAGE_MATRIX.md). Teste transacional injeta falha ao gravar a auditoria de mutação Core e verifica rollback do registro e evento.

## Sprint 02 — workflow local

`automationRules.ts` mantém o catálogo de gatilhos, campos condicionais por entidade, operadores compatíveis com tipo e allowlist de mutações. `AutomationModule.tsx` apresenta o resumo Gatilho → Condições → Ações e usa o motor em simulações/execuções manuais. `automationEngine.ts` processa eventos e sinais temporais, confere RBAC do ator, executa cada ação numa transação multi-store com run/evento/auditoria e só depois processa eventos derivados de Lead Score.

O motor reconhece 3 níveis de profundidade, deduplica por chave de evento/regra e limita retries de falha a três. Avaliações temporais são iniciadas após a inicialização e repetidas a cada 60 s pelo App enquanto ativo; o avaliador cria eventos com o principal demonstrativo `Sistema TP CRM`, que pode criar somente atividades/notificações nos gatilhos temporais permitidos. `OperationsModule` permanece responsável pela atualização visual do estado SLA, sem duplicar a produção dos sinais temporais. Isso não é um worker em background: navegador fechado interrompe as avaliações.

Não houve migração IndexedDB; `metadata` guarda o último snapshot de Health Score como JSON em seu campo string existente. Testes no banco fake-indexeddb cobrem ações, snapshots, deduplicação, falha, condição e relógio controlado. O teste Chromium usa a UI real para salvar uma condição, simular, executar, confirmar atividade, recarregar e consultar execução. O bloqueio de início Firefox é ambiental e fica em RB-01.
## Sprint 01.1 — audit and reset recovery

IndexedDB mutations continue to persist their domain event and audit record in the same Dexie transaction where applicable. `restoreOriginalDemoDatabase(actor)` must additionally reset the app-owned LocalStorage keys; IndexedDB and LocalStorage cannot be one atomic transaction. The reset snapshots the four TP CRM-owned legacy/preference keys, applies the desired preferences before the IndexedDB transaction, and compensates them if either phase fails. If browser storage remains unavailable during compensation, recovery cannot be guaranteed. It does not clear unrelated origin storage.

Audit actor metadata maps the six demo names to their profile in the Dexie creating hook. `roleAccess` is a client-side navigation matrix only; it does not create a security boundary or centrally guard service calls. See RB-07.
