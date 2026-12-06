# Dicionário de dados

| Entidade | Campos relevantes | Origem / regra |
|---|---|---|
| Lead | `id`, `name`, `company`, `email`, `source`, `owner`, `stage`, `segment`, `companySize`, `role`, `interest`, `campaignId`, `createdAt`, `lastInteractionAt` | Registro local; score é calculado, não armazenado |
| Campaign | `id`, `name`, `channel`, `budgetCents`, `spendCents`, `startDate`, `endDate`, `owner`, `status`, `archived` | Valores financeiros em centavos; status demonstrativo |
| Opportunity | `id`, `companyName`, `valueCents`, `stage`, `sourceLeadId` | `sourceLeadId` mantém uma única origem de atribuição |
| Activity | `id`, `leadId`, `companyId`, `dueAt`, `completedAt`, `status` | Atividade vinculada atualiza engajamento/recência do lead |
| SavedSegment | `id`, `name`, `target`, `logic`, `rules`, timestamps | Regras serializadas; resultado dinâmico recalculado |
| Order | `companyId`, `totalCents`, `orderDate`, `status` | RFM e ABC consideram pedidos concluídos |

Montantes usam centavos inteiros de BRL. CSV é UTF-8 com BOM; células cujo conteúdo começa, após whitespace/controles, com `=`, `+`, `-` ou `@` recebem apóstrofo protetor contra execução como fórmula.
