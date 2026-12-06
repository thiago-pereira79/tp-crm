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
| Completude cadastral | campos preenchidos ÷ campos requeridos (5/lead, 4/contato, 3/empresa) | Registros core ativos; valores vazios contam como ausentes |
| Unicidade cadastral | e-mails distintos normalizados ÷ e-mails não vazios | Lead convertido excluído do denominador para não penalizar contato criado no próprio fluxo de conversão |
| Validade cadastral | registros ativos de lead/contato com email válido ÷ registros ativos de lead/contato | E-mail vazio fica no denominador e é inválido; regex local@dominio.tld |
| Consistência cadastral | referências válidas ÷ relações verificáveis | FK de contato, FKs presentes de atividade/chamado, lead de origem, campanha do lead e FKs de contrato/pedido/pesquisa/perfil; ausentes opcionais são excluídas |
| Atualização cadastral | leads com atividade/cadastro ≤90 dias + empresas com perfil de interação ≤90 dias ÷ leads+empresas ativos | Datas futuras ou ausentes não são atuais |
| Win rate do relatório | oportunidades ganhas ÷ (ganhas + perdidas) criadas na janela | Janela usa `createdAt`; sem data de fechamento no schema |
| Ticket médio ganho | soma dos valores ganhos na janela ÷ número de ganhos na janela | Valor comercial em centavos; não é receita financeira reconhecida |
| Forecast ponderado | soma de valores abertos × peso da etapa | Pesos demonstrativos: prospecção 15%, qualificação 30%, proposta 50%, negociação 70%; não é previsão estatística |
| Estado SLA no relatório | contagem de tickets criados no período por estado SLA no momento da consulta | Prazos corridos por prioridade; atual estado, não estado histórico na data de criação |
| Atividades realizadas | atividades concluídas na janela pela data de conclusão ou vencimento | `completedAt ?? dueAt` |
| Métricas de campanha em período | leads/oportunidades atribuídos e criados na janela; investimento cadastrado atual | Sem série temporal de investimento; CPL/CPA em janela parcial combinam custo acumulado cadastrado com denominador temporal |
| Comparação de leads | contagem de `createdAt` na janela atual vs janela anterior igual | Só compara volume, não atribui causalidade |

Dados vazios não recebem valores estimados. Os relatórios atuais não cobrem todos os KPIs do MASTER PROMPT, especialmente coortes, tempo em etapa, win rate por representante, retenção/churn históricos e satisfação por período. Métricas com denominador zero aparecem como —.


## Público de campanha e SLA comercial (Fase 4.3)

- **Leads elegíveis:** quantidade de leads ativos e não convertidos que satisfazem agora as condições do segmento associado (combinação AND/OR declarada). Unidade: leads únicos por ID. É calculado dinamicamente.
- **Participantes:** quantidade de IDs de lead materializados na campanha; muda somente em atualização explícita. Não é equivalente a leads atribuídos, conversões nem leads elegíveis atuais.
- **Prazo SLA comercial:** 4/8/24 horas de trabalho conforme prioridade; soma minutos de expediente, ignorando dias não configurados e datas da lista manual de feriados. Horizonte de cálculo limitado a 45 dias. Corrido continua sendo padrão.
- **Drill-down de pipeline:** linhas de oportunidade são filtradas por `createdAt` e etapa (ou status ganho/perdido/aberto, conforme indicador). `createdAt` é proxy temporal pois ainda não há `closedAt`/histórico completo de etapa.
