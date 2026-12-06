# Modelo de dados atual

```mermaid
erDiagram
  COMPANY ||--o{ CONTACT : groups
  USER ||--o{ LEAD : owns
  USER ||--o{ CONTACT : owns
  USER ||--o{ COMPANY : owns
  USER ||--o{ OPPORTUNITY : owns
  COMPANY ||--o{ OPPORTUNITY : relates
  LEAD {
    string id PK
    string name
    string company_name
    string email
    string source
    string stage
    string owner
  }
  COMPANY {
    string id PK
    string name
    string segment
    string owner
  }
  CONTACT {
    string id PK
    string name
    string email
    string company_id FK
    string role
    string owner
  }
  ACTIVITY {
    string id PK
    string title
    string kind
    date due_at
    string status
  }
  TICKET {
    string id PK
    string title
    string customer
    string priority
    string status
  }
  OPPORTUNITY {
    number id PK
    string company_name
    number value_cents
    string stage
    date created_at
  }
  USER {
    string id PK
    string display_name
    string demo_role
  }
```

`USER` representa o proprietário fictício exibido, sem entidade de autenticação. O banco IndexedDB atual contém leads, empresas, contatos, oportunidades, atividades, chamados e metadados de migração. Relações completas de empresa/oportunidade, histórico, atividades, tickets e demais entidades serão expandidas nas próximas fases.
