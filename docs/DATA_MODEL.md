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
  ORDER { string id PK; string companyId FK; number totalCents; date orderDate; string status }
  ACTIVITY { string id PK; string leadId FK; string companyId FK; date dueAt; date completedAt; string status }
```

No schema Dexie v4, `leads.campaignId`, `opportunities.sourceLeadId`, tabela `campaigns` e índices de consulta são adicionados. No v5, `segments` armazena critérios, não resultados; portanto os membros são recalculados contra os registros correntes. As relações existentes são preservadas nas migrações. Campanhas demonstrativas só são semeadas uma vez e leads com atribuição existente não são sobrescritos.

RFM e ABC são cálculos derivados e não persistem snapshots. Lead Score também é derivado em tempo de consulta; seu histórico de alterações ainda não está implementado. IDs locais são fictícios, sem identidade de usuário autenticada.
