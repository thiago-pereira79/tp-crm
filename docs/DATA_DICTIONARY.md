# Dicionário de dados

| Entidade | Campos relevantes | Origem / regra |
|---|---|---|
| Lead | `id`, `name`, `company`, `email`, `source`, `owner`, `stage`, `segment`, `companySize`, `role`, `interest`, `campaignId`, `createdAt`, `lastInteractionAt` | Registro local; score é calculado, não armazenado |
| Campaign | `id`, `name`, `channel`, `budgetCents`, `spendCents`, `startDate`, `endDate`, `owner`, `status`, `archived` | Valores financeiros em centavos; status demonstrativo |
| Opportunity | `id`, `companyName`, `valueCents`, `stage`, `sourceLeadId` | `sourceLeadId` mantém uma única origem de atribuição |
| Activity | `id`, `leadId`, `companyId`, `dueAt`, `completedAt`, `status` | Atividade vinculada atualiza engajamento/recência do lead |
| SavedSegment | `id`, `name`, `target`, `logic`, `rules`, timestamps | Regras serializadas; resultado dinâmico recalculado |
| Order | `companyId`, `totalCents`, `orderDate`, `status` | RFM e ABC consideram pedidos concluídos |
| DomainEvent | `id`, `type`, `entity`, `recordId`, `occurredAt`, `origin`, `actor`, `correlationId`, `payload`, `depth` | Evento local; payload remove chaves com nomes relacionados a credencial/token/senha |
| AuditLog | `id`, `entity`, `recordId`, `action`, `occurredAt`, `actor`, `origin`, `result`, `changedFields`, `before`, `after`, `correlationId` | Auditoria ilustrativa, não inviolável; sem credenciais |
| Notification | `id`, `dedupeKey`, `category`, `priority`, `status`, `createdAt`, `relatedEntity`, `relatedId`, `recipient` | `dedupeKey` impede a mesma execução gerar aviso repetido |
| AutomationRule | `trigger`, `logic`, `conditions`, `actions`, `active`, `archived`, `maxRunsPerDay` | Regra local com limites configuráveis por registro |
| AutomationRun | `ruleId`, `eventId`, `status`, `reason`, `actionsApplied`, `correlationId` | Histórico persistido inclui sucesso, falha ou condição ignorada; simulação é somente prévia |
| CSV import | `target`, totais processados/importados/ignorados/rejeitados, erros por linha em memória da sessão | Evento/auditoria agregado é persistido; o arquivo original e dados de prévia não são armazenados |

Montantes usam centavos inteiros de BRL. CSV é UTF-8 com BOM; células cujo conteúdo começa, após whitespace/controles, com `=`, `+`, `-` ou `@` recebem apóstrofo protetor contra execução como fórmula.


## Campos acrescentados nesta revisão

| Entidade | Campos | Significado |
|---|---|---|
| Campaign | `audienceSegmentId`, `audienceLeadIds`, `audienceUpdatedAt` | Segmento selecionado; participantes materiais no instante de criação/atualização explícita; data da última atualização |
| Ticket | `slaMode`, `slaPolicy`, `slaRemainingMinutes`, `firstResponseAt` | Modo e calendário congelados no chamado; saldo guardado durante pausa; instante persistido na primeira transição do chamado para Em atendimento |
| Metadata | chave `sla-policy`, valor JSON validado | Preferência de SLA para chamados novos; padrão permanece elapsed |
