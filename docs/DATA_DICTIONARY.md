# Dicionário de dados atual

| Entidade | Campo | Tipo | Regra |
|---|---|---|---|
| Lead | id | string | ID local estável |
| Lead | name, company, email, source, owner | string | Identificação demonstrativa |
| Lead | stage | Novo, Qualificado ou Convertido | Estado do fluxo local |
| Company | id, name, segment, owner | string | Empresa fictícia |
| Contact | id, name, email, role, owner | string | `companyId` referencia Companies |
| Opportunity | id | number | Timestamp local como ID |
| Opportunity | value | integer | Centavos de BRL |
| Opportunity | stage | string | Prospecção, Qualificação, Proposta, Negociação, Ganha ou Perdida |
| Activity | id, title, kind, dueAt, related, owner | string | Registro de relacionamento |
| Activity | status | Pendente ou Concluída | Mudança local persistida |
| Ticket | id, title, customer, assignee | string | Cliente e responsável fictícios |
| Ticket | priority/status | enum | Baixa/Normal/Alta; Aberto/Em atendimento/Resolvido |

O schema completo da especificação original (pedidos, CS, campanhas, SLA, auditoria etc.) ainda não foi implementado.
