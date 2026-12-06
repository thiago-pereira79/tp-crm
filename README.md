# TP CRM

CRM B2B demonstrativo, local-first, para portfólio profissional. Inclui leads, contatos, empresas, oportunidades/pipeline, atividades, chamados/SLA demonstrativo, Customer Success/Customer 360, campanhas com atribuição single-touch, Lead Score determinístico, segmentação dinâmica, RFM, Curva ABC, workflows locais, notificações, auditoria demonstrativa, qualidade/importação CSV, relatórios por domínio, insights por regras e busca global. Os registros são fictícios e persistem no IndexedDB do navegador. Não informe dados pessoais ou confidenciais.

## Execução

Requisitos: Node.js 22 LTS e npm.

```bash
npm ci
npm run dev
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run build
npm run preview
```

A aplicação não exige backend e não envia campanhas ou comunicações externas. O login e os seis perfis são simulações no cliente, não controles de segurança. Consulte `docs/SECURITY_LIMITATIONS.md`. A hospedagem estática usa base relativa para suportar subdiretórios; o workflow remoto não foi validado nesta etapa.

## Métricas e dados

Campanhas atribuem leads uma única vez, e oportunidades são atribuídas via lead de origem. Lead Score usa fatores determinísticos explicados em `docs/BUSINESS_RULES.md`. Segmentos são recalculados da base local; RFM e ABC usam pedidos concluídos. Fórmulas, denominadores e limites estão em `docs/KPI_DICTIONARY.md`. CSV de saída neutraliza células que poderiam ser interpretadas como fórmulas.

Workflows consomem eventos locais, com condições AND/OR, simulação sem gravação, idempotência por evento e histórico. Notificações não enviam mensagens externas. Auditoria é local e não possui imutabilidade de produção.

## Acesso demonstrativo

Credenciais: `demo@example.com` / `Demo@123`. O botão “Explorar demonstração” permite entrar sem digitar.

## Escopo e estado

Consulte [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md), [matriz de rastreabilidade](docs/TRACEABILITY_MATRIX.md) e [relatório QA](docs/QA_REPORT.md). Na Fase 4.3, públicos de campanha, SLA comercial opcional, auditoria transacional para operações selecionadas, busca direta e drill-down de vendas foram ampliados e testados. BI completo, auditoria transversal integral, Firefox, acessibilidade, responsividade sistemática e requisitos da Fase 5 ainda estão pendentes; veja os relatórios para evidências e limites. `public/reference-dashboard.svg` é referência visual, não substitui a interface funcional.
