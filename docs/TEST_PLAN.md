# Plano de testes

## Executados nesta etapa

- Vitest (23): domínio de leads/conversão e persistência; Customer Success/Health Score/churn; SLA; Lead Score; campanhas; RFM/ABC/segmentos; CSV escaping/import parsing; qualidade; merge/transações; migrações v4/v5; sanitização de auditoria; simulação sem mutação; idempotência e eventos temporais.
- Playwright Chromium (12): perfis/permissões; busca global por teclado com acentos e filtro de perfil; relatório com domínio/período/exportação; conversão/persistência; oportunidades/dashboard; ticket/SLA; Customer 360; campanha/scoring/conversão; segmentos/RFM/ABC; lead quente→atividade/notificação→reload→auditoria; CSV import e dedupe; merge e trilha.
- Build de produção e compatibilidade de `base: './'`.

## Ainda necessários

- Fluxos completos de importação CSV e merge para cada entidade; duplicados CSV apenas ignorados na política atual.
- Automações/idempotência, notificações, auditoria e busca para cada módulo/perfil.
- Migração IndexedDB em banco legado real e restauração de backup.
- Falhas simuladas no meio de transações e integridade referencial completa.
- Browser matrix Firefox/WebKit, viewports móveis/tablet, acessibilidade WCAG e performance em hardware modesto.
- Testes para SLA em limites temporais e integração de eventos de SLA com notificações/auditoria.
- Matriz E2E para cada gatilho/ação da automação, falha transacional/retry, limite diário e profundidade máxima.


## Revisão Fase 4.3

- Vitest passou 26/26; adicionados cálculos SLA comercial para expediente, sexta-feira, fim de semana, feriado, pausa/retomada e limite exato.
- Chromium Playwright passou 15/15; E2E adicional de campanha/snapshot, configuração SLA persistente, pausa com notificação, primeira resposta auditada, lead aberto via busca e drill-down de oportunidades.
- Smoke adicional passou em WebKit desktop e Chromium com dispositivo Pixel 7 para criar/persistir atividade e navegar ao resultado pesquisado. Firefox não iniciou no ambiente (`Could not find profile folder`), repetido isoladamente; permanece não validado.
- O preview de produção foi aberto com Chromium headless; verificados login, configuração de SLA, busca global e ausência de erros de página/console.
- Matriz completa de viewports, fluxos E2E para todas as entidades, teste temporal controlado de SLA, WCAG 2.2 AA, Lighthouse e subpath mounting real continuam pendentes.
