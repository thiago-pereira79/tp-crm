# Dicionário de KPIs do dashboard

| KPI | Definição atual | Fonte |
|---|---|---|
| Leads ativos | Leads que não estão convertidos nem arquivados | IndexedDB `leads` |
| Receita fechada | Soma dos valores de oportunidades na etapa Ganha | IndexedDB `opportunities` |
| Pipeline aberto | Soma de oportunidades não ganhas/perdidas | IndexedDB `opportunities` |
| Conversão de encerrados | Ganhas ÷ (Ganhas + Perdidas); zero se não há encerrados | IndexedDB `opportunities` |
| Funil | Contagem de oportunidades por etapa | IndexedDB `opportunities` |
| Oportunidades cadastradas | Valor somado por mês de criação, últimos oito meses | IndexedDB `opportunities` |
| Atividades pendentes | Atividades cujo status é Pendente | IndexedDB `activities` |
| Chamados em aberto | Tickets cujo status não é Resolvido | IndexedDB `tickets` |

Os registros do seed são fictícios. Não há comparação com período anterior nem metas nessa etapa.
