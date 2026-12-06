# Status de implementação

## Fase 0 — Planejamento

- [x] Inspecionado o workspace original: repositório Git vazio, sem commits.
- [x] Criada e validada a raiz solicitada: `/Users/thiagopereira/Desktop/TP-CRM`.
- [x] Inicializado Git local no ramo `main`.
- [x] SVG fornecido inspecionado e copiado como referência visual.
- [x] Backlog e critérios iniciais registrados em `docs/PRODUCT_REQUIREMENTS.md`.

## Fase 1 — Fundação (parcial)

- [x] Scaffold React + TypeScript + Vite com base relativo.
- [x] App shell responsivo e dashboard inicial.
- [x] Criação de oportunidade, busca e persistência local.
- [x] KPIs de oportunidades/funil derivados dos registros disponíveis.
- [x] Valores monetários das oportunidades em centavos inteiros.
- [x] Fonte sem dependência de download externo; Google Fonts removidas.
- [x] Lint, typecheck, testes unitários e build configurados.
- [x] Exportação de oportunidades para CSV e filtro por etapa.
- [x] IndexedDB/Dexie com seed, migração de LocalStorage legado e transações para o núcleo e oportunidades.
- [ ] Histórico de etapas e auditoria persistidos; repositórios por domínio ainda pendentes.
- [x] Login demonstrativo, seleção de seis perfis, sessão opcional e logout local.
- [x] Navegação simulada por papel, com aviso explícito de que não é segurança real.
- [x] Workflow GitHub Actions para verificação e GitHub Pages configurado localmente.
- [ ] Rotas, sistema de design e fluxos acessíveis completos.
- [x] Suíte Playwright Chromium: 5 fluxos aprovados (perfis, conversão/persistência, pipeline/receita, atendimento e Customer Success).
- [x] Commit inicial local criado após revisão de arquivos e `.gitignore`: `eb1e960`.

## Fase 2 — CRM Core (parcial)

- [x] Leads, contatos e empresas com busca, criação, edição e arquivamento local.
- [x] Contatos vinculados a empresas; lista de empresas calcula total de contatos.
- [x] Leads com etapas demonstrativas (Novo, Qualificado e Convertido).
- [x] Oportunidades com criação, busca e persistência local.
- [x] Pipeline Kanban com drag and drop e mudança de etapa persistida.
- [x] Dashboard deriva valor em pipeline, etapas, série mensal e conversão dos registros disponíveis.
- [x] Persistir leads, contatos, empresas e oportunidades no IndexedDB, mantendo LocalStorage apenas como fonte de migração.
- [x] Expandir schema IndexedDB para atividades e chamados.
- [x] Customer Success ligado a empresas, contatos, atividades, tickets e histórico de compras.
- [ ] Campanhas, automações, central de notificações e auditoria integrada.
- [x] Conversão de lead em contato e empresa vinculados, evitando duplicidade por e-mail.
- [ ] Criação de oportunidade diretamente na conversão e histórico da mudança de etapa.

## Fase 3 — Operações e relacionamento (parcial)

- [x] Atividades/tarefas locais: criar, pesquisar, concluir e reabrir.
- [x] Chamados locais: criar e atualizar prioridade/status (aberto, atendimento, resolvido).
- [x] Atendimento local: criar chamados fictícios e atualizar prioridade/status.
- [x] SLA demonstrativo com prazo corrido por prioridade, sinalização de risco/estouro, pausa/retomada e resolução registrada.
- [ ] Horário comercial, escalonamento automático e notificações de SLA.
- [x] Carteira de clientes, Customer 360, Health Score explicado por fatores, onboarding, interações e plano de retenção.
- [x] Contratos, renovação demonstrativa, pedidos, NPS e CSAT com persistência local.
- [ ] Horário comercial e escalonamento do SLA, alertas de renovação automatizados, trilha de auditoria e vínculo de tickets por empresa/contato.

## Fases 4–6

Campanhas, automações, relatórios completos, auditoria, importação CSV, segmentação, RFM/ABC, busca global, configurações, backup/restauração, internacionalização, temas e jornadas guiadas seguem pendentes ou parciais. CI ainda precisa ser executado no GitHub; case de portfólio e publicação seguem pendentes. Não há remote configurado, push ou URL pública.

## Validação atual do checkpoint (2026-12-06)

- `npm ci`: passou; lockfile reproduzível.
- `npm audit`: 0 vulnerabilidades.
- `npm run typecheck`: passou.
- `npm run lint`: passou.
- `npm run test`: passou, 1 arquivo / 11 testes, incluindo Customer Success, health score, churn e regras de SLA.
- `npm run test:e2e`: passou, 5 fluxos Chromium; atendimento inclui criação, pausa, retomada e resolução do chamado.
- `npm run build`: passou. Entrada 323,66 kB minificada (99,44 kB gzip); gráfico 409,71 kB (116,99 kB gzip).
- `npm audit`: 0 vulnerabilidades. `npm ci` emitiu aviso de install-script para `fsevents`, sem falha.

## Próximos passos

Ver [TRACEABILITY_MATRIX.md](docs/TRACEABILITY_MATRIX.md) para os estados por requisito. Próximos passos: horário comercial/escalonamento de SLA, importação/qualidade de dados, automações e relatórios, depois testes de interface em múltiplos viewports. O workflow GitHub Actions não foi executado remotamente.
