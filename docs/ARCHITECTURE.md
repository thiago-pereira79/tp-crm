# Arquitetura

SPA React + TypeScript compilada com Vite, sem backend obrigatório. O estado persistente fica no IndexedDB via Dexie. Componentes usam live queries para refletir mudanças locais; funções puras de domínio concentram cálculos de scoring, atribuição, segmentação, RFM, ABC e exportação. `base: './'` mantém assets relativos para subdiretórios, inclusive GitHub Pages.

O schema Dexie evolui por versões sem apagar tabelas existentes. A versão 4 adiciona relações de campanha e lead de origem e cria campanhas; a versão 5 cria segmentos salvos. Seeds são inseridos por metadados idempotentes e não reatribuem leads com uma campanha já definida. Pedidos e contratos do Customer Success permanecem fonte de dados do RFM/ABC e do Health Score.

## Fluxos e fontes

- Leads e atividades: `src/core.ts`, `src/CoreModule.tsx`, `src/leadScoring.ts`.
- Campanhas e atribuição: `src/campaigns.ts`, `src/CampaignModule.tsx`; métricas derivadas de leads e oportunidades.
- Segmentos, RFM e ABC: `src/intelligence.ts`, `src/IntelligenceModule.tsx`; pedidos, empresas, contratos, atividades, tickets e pesquisas locais.
- CSV: `src/csv.ts`, serialização com BOM e neutralização de fórmulas.
- Persistência/migração: `src/database.ts`.

## Limitações

Não existe autenticação ou autorização real; perfis e permissões são demonstrativos no cliente. A persistência é local ao navegador/dispositivo. O registro de seed não equivale a backup. Não há garantias transacionais distribuídas ou imutabilidade de auditoria. A arquitetura ainda tem componentes consultando Dexie diretamente; a separação completa em repositórios por domínio continua pendente. Nenhuma chamada de comunicação externa é executada.
