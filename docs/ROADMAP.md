# Roadmap e pendências

Este documento resume os itens ainda registrados nas matrizes de rastreabilidade e release. Não representa cronograma, percentual de conclusão ou promessa de publicação. Estados detalhados e evidências estão em [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md), [TRACEABILITY_MATRIX.md](TRACEABILITY_MATRIX.md) e [QA_REPORT.md](QA_REPORT.md).

## Em desenvolvimento ou pendente

- Completar a cobertura funcional de Business Intelligence: definições consistentes, comparação entre períodos, filtros, agrupamentos e drill-down para os domínios ainda parciais.
- Completar os insights comerciais solicitados e validar todos os vínculos e ações disponíveis.
- Tornar uniforme a navegação direta da busca global para registros de todas as entidades e estados de tela.
- Completar a cobertura de gatilhos, ações, permissões e falhas do motor de automações.
- Concluir a centralização das configurações de negócio, sem controles sem efeito.
- Completar a tradução integral pt-BR, en e es; a preferência de idioma existe, mas não equivale a tradução de toda a interface.
- Completar a cobertura do tema claro/escuro em todos os módulos e superfícies.
- Validar as seis jornadas guiadas por perfis, incluindo seus limites de acessibilidade.
- Concluir auditorias sistemáticas de UX, semântica, acessibilidade, contraste e ampliação/reflow.
- Corrigir e validar responsividade para as rotas e larguras exigidas; o Dashboard apresentou overflow horizontal a 320–390 px na medição documentada.
- Executar a matriz funcional cross-browser. Firefox está bloqueado antes da abertura do app por `Could not find profile folder`; WebKit e mobile têm apenas smoke tests registrados.
- Analisar o aviso do bundle principal acima de 500 kB e medir performance; Lighthouse ainda não possui resultado documentado.
- Completar a validação local de build estático sob subdiretório para rotas e deep links. O workflow remoto do GitHub Pages não foi executado e a publicação depende de autorização e configuração do repositório remoto.
- Confirmar autoria/origem e autorização de redistribuição de `public/reference-dashboard.svg`, que é um recurso conceitual e não carregado pelo runtime.

## Concluído funcionalmente nesta etapa do histórico

- Auditoria transversal residual da Sprint 01 foi validada funcionalmente nos nove grupos enumerados na matriz, incluindo evidências de mutações e rollback aplicável.
- A autorização demonstrativa centralizada por papel permanece funcional conforme a matriz de permissões.
- Auditoria de tipografia e semântica textual foi realizada no Dashboard e nos componentes listados no relatório; ela não encerra a auditoria geral de acessibilidade ou responsividade.

Consulte os documentos de rastreabilidade para separar implementação, validação e bloqueios ambientais. Não se considera a Fase 4, a Fase 5 ou a Release Candidate global concluída.
