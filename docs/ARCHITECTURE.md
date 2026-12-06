# Arquitetura (fase inicial)

A primeira entrega é uma SPA React + TypeScript compilada pelo Vite. Os registros demonstrativos são mantidos no navegador; `src/domain.ts` concentra operações puras testáveis. O núcleo de leads, contatos, empresas e oportunidades usa IndexedDB via Dexie, com transações para persistir snapshots consistentes. Dados legados de LocalStorage são migrados na primeira abertura. Repositórios por domínio e histórico ainda são próximos passos. Valores de oportunidade são inteiros em centavos. O Vite usa `base: './'` para permitir publicação em subdiretório.

Não há backend, autenticação ou autorização real. A persistência é específica ao navegador e dispositivo. Os números de leads são zero até o módulo de leads existir. Nenhum dado deve sair do navegador.

## Próxima arquitetura pretendida

`features → services/use cases → repositories → IndexedDB (Dexie)`; componentes não consultam banco diretamente. Transações devem manter relações e auditoria consistentes.
