# Modelo de dados

```mermaid
erDiagram
  COMPANY ||--o{ CONTACT : groups
  LEAD o|--o| CAMPAIGN : attributed_to
  LEAD o|--o{ ACTIVITY : engagement
  LEAD o|--o{ OPPORTUNITY : source
  COMPANY ||--o{ OPPORTUNITY : relates
  COMPANY ||--o{ ORDER : purchases
  COMPANY ||--o| CUSTOMER_PROFILE : success
  CAMPAIGN ||--o{ LEAD : single_touch
  LEAD { string id PK; string name; string company; string email; string source; string campaignId FK; string stage; number score_derived }
  CAMPAIGN { string id PK; string name; string channel; number budgetCents; number spendCents; date startDate; date endDate; string status }
  OPPORTUNITY { number id PK; string sourceLeadId FK; string companyName; number valueCents; string stage }
  SAVED_SEGMENT { string id PK; string target; string logic; json rules }
  DOMAIN_EVENT { string id PK; string type; string entity; string recordId; date occurredAt; string origin; string correlationId }
  AUDIT_LOG { string id PK; string entity; string recordId; string action; date occurredAt; string actor; string result; json before; json after }
  NOTIFICATION { string id PK; string dedupeKey UK; string category; string priority; string status; string relatedId }
  AUTOMATION_RULE { string id PK; string trigger; boolean active; json conditions; json actions }
  AUTOMATION_RUN { string id PK; string ruleId; string eventId; string status; date startedAt; string correlationId }
  ORDER { string id PK; string companyId FK; number totalCents; date orderDate; string status }
  ACTIVITY { string id PK; string leadId FK; string companyId FK; date dueAt; date completedAt; string status }
```

No schema Dexie v4, `leads.campaignId`, `opportunities.sourceLeadId`, tabela `campaigns` e índices de consulta são adicionados. No v5, `segments` armazena critérios, não resultados; portanto os membros são recalculados contra os registros correntes. No v6 são criadas stores de eventos, auditoria, notificações, regras e execuções, preservando stores anteriores. A chave composta de execução é um índice não único para permitir histórico de tentativas; idempotência confere execuções bem-sucedidas/ignoradas antes de aplicar ação. `notifications.dedupeKey` é única.

RFM, ABC e indicadores de Data Quality são derivados, sem snapshots. Lead Score também é derivado em tempo de consulta. Importação registra resumo como evento/auditoria compartilhados; arquivo e detalhe da prévia não são persistidos. IDs e usuários locais são demonstrativos, sem identidade autenticada. Fixture de migração v4/v5 foi aberta pelo schema v6 e preservou registros de lead/segmento; um banco real de produção ainda requer verificação antes de uso operacional.


## Campos Fase 4.3

`Campaign` acrescenta `audienceSegmentId`, `audienceLeadIds` e `audienceUpdatedAt`: referência ao critério dinâmico e snapshot dos participantes. `Ticket` acrescenta `slaMode`, snapshot de `timezone`, dias, horário, feriados, minutos restantes durante pausa e `firstResponseAt` registrado na primeira transição para atendimento. A configuração global atual reside como JSON validado em `metadata['sla-policy']`; não exige nova versão de schema e não apaga os dados v6. Eventos e auditoria permanecem nas stores existentes.

## Campos opcionais de oportunidade (Sprint 01.3)

`Opportunity.lossReason`, `lossReasonDetails` e `lossHistory[]` são propriedades não indexadas acrescentadas sem migração. Registros v6 preexistentes continuam válidos e sem motivo. O backup JSON preserva os campos; restauração mantém a validação referencial existente. O pipeline aberto continua definido como toda oportunidade cujo estágio não seja `Ganha` nem `Perdida`.
