# Dicionário de indicadores

| Indicador | Fórmula / denominador | Fonte e observações |
|---|---|---|
| Leads ativos | Leads não convertidos nem arquivados | IndexedDB `leads` |
| Receita comercial ganha | Soma de oportunidades na etapa Ganha | `opportunities`; valor contratado, não receita reconhecida |
| Pipeline aberto | Soma de oportunidades fora de Ganha/Perdida | `opportunities` |
| Conversão de encerrados | Ganha ÷ (Ganha + Perdida) | `opportunities`; nulo/zero quando denominador vazio |
| Leads atribuídos à campanha | Contagem distinta de leads ativos vinculados por `campaignId` | `leads`; atribuição single-touch |
| Receita atribuída | Soma de oportunidades ganhas distintas cujo `sourceLeadId` aponta a lead da campanha | `opportunities`; sem dupla contagem por ID |
| CPL | Investimento realizado ÷ leads atribuídos | `campaigns` + `leads`; indefinido sem leads |
| CPA | Investimento realizado ÷ clientes convertidos com oportunidade ganha atribuída | Campanha; indefinido sem conversões |
| Conversão de campanha | Clientes convertidos ÷ leads atribuídos | Denominador são leads, não oportunidades |
| ROAS | Receita comercial ganha atribuída ÷ investimento realizado | Não é margem nem receita financeira; indefinido com gasto zero |
| Lead Score | Soma dos fatores determinísticos documentados em `BUSINESS_RULES.md` | Lead + atividades |
| Recency RFM | Dias da última compra concluída | Pedido; período selecionado limita Frequency/Monetary |
| Frequency RFM | Quantidade de pedidos concluídos na janela | Pedido |
| Monetary RFM | Soma dos valores dos pedidos concluídos na janela | Pedido, em centavos |
| Classe ABC | Faixa de receita acumulada dos clientes ordenados | Pedido concluído; cliente que cruza limite fica na classe atual |

Os demais KPIs da aplicação continuam como descritos em `src/App.tsx` e não foram uniformizados em um módulo central de BI nesta etapa. Dados vazios não recebem valores estimados.
