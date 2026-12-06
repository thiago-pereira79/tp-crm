# Regras de negócio

## Implementadas

- Conversão reutiliza empresa por nome normalizado, evita contato duplicado por e-mail e marca lead convertido.
- Oportunidades e campanhas usam centavos inteiros. Um lead tem no máximo uma campanha de aquisição (`campaignId`). Uma oportunidade recebe uma origem (`sourceLeadId`); não se faz atribuição por contato, influência ou último toque.
- Métricas de campanha contam leads atribuídos únicos, oportunidades distintas originadas desses leads e apenas oportunidades ganhas para receita. CPL = investimento realizado / leads atribuídos; CPA = investimento / clientes com oportunidade ganha atribuída; conversão = clientes convertidos / leads atribuídos; ROAS = receita comercial ganha atribuída / investimento. Divisão por zero ou dados insuficientes resultam em “—”/null. Receita é comercial contratada, não receita financeira reconhecida.
- Lead Score é determinístico e totaliza 100: adequação de segmento até 20; porte até 15; cargo/decisor até 10; interesse até 20; engajamento (número de atividades relacionadas) até 15; recência até 10; completude cadastral até 10. Recência usa a data mais recente entre interação cadastrada e atividade concluída; faixas 0–7, 8–30, 31–90 e >90 dias recebem 10, 7, 4 e 1 pontos. Ausente recebe 0. Perfil de cliente ideal é o conjunto demonstrativo Tecnologia/Serviços e porte médio/grande. Classe: Frio 0–39, Morno 40–69, Quente 70–100. A próxima ação é recomendação fixa conforme score, não geração por IA.
- Segmentos avaliam critérios atuais na consulta. “Todas” aplica AND; “Qualquer” aplica OR. Critérios incluem segmento, porte, origem/campanha, responsável, estado, Lead Score, Health Score, compras/receita, recência de interação e proximidade de renovação, conforme tipo do segmento.
- RFM considera pedidos concluídos. Recency é dias desde a última compra até a data de referência; Frequency e Monetary consideram a janela selecionada (padrão 365 dias). Pontos de 1 a 5 são ranking de quantis com ordenação estável por valor e ID; empates recebem o mesmo ponto. Se todos os valores forem iguais ou a base for pequena, não se divide artificialmente os empates (valor uniforme recebe 3). Coortes combinam os scores: Campeões (R5/F5), Fiéis (F≥4), Alto valor (M≥4), Novos (R5/F≤2), Promissores (R4/F≥3), Atenção (R≤3/F≥2), Em risco (R≤2/F≥3), Inativos (R1); desempate de rótulos segue essa ordem de avaliação.
- ABC ordena clientes por receita concluída decrescente e nome em empate. Participação acumulada inclui o cliente inteiro; o cliente que cruza 80% permanece A, o que cruza 95% permanece B; demais C. Base com receita zero não tem percentual calculável.
- Exportações CSV protegem células de formula injection; operações de campanha e segmento não enviam comunicação externa.

## Pendentes

Automações idempotentes, notificações persistentes, auditoria transversal, mesclagem de duplicados com preservação de FKs, importação CSV transacional, busca global, insights e fórmulas de BI consolidadas continuam por implementar. SLA permanece em horas corridas.
