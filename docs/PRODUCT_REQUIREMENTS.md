# Requisitos do produto — backlog inicial

## Escopo

CRM B2B local-first, demonstrativo, em português, com registros fictícios e publicação estática pretendida no GitHub Pages.

## Critérios de aceite do backlog

- A pessoa visitante identifica claramente o contexto de demonstração e pode explorar sem conta real.
- Registros de leads, contatos, empresas, oportunidades e relacionamento compartilham IDs e regras de integridade.
- Criar, editar, arquivar, filtrar e relacionar registros atualiza listas e indicadores derivados.
- O pipeline permite movimentar oportunidades e auditar as mudanças de etapa.
- Recarregar o app preserva mudanças locais e permite restaurar os dados fictícios.
- Valores monetários permanecem em centavos inteiros.
- Interface responsiva, navegação acessível por teclado e avisos explícitos sobre limites de autenticação cliente.
- Build estático relativo funciona em subdiretório e não envia registros para terceiros.

## Backlog priorizado

1. Fundação: domínio, persistência IndexedDB, migrações, seed e layout.
2. CRM core: leads, contatos, empresas, oportunidades, atividades e pipeline conectado.
3. Operações: tickets, SLA, saúde e retenção demonstrativos.
4. Inteligência: campanhas, segmentação, scoring, relatórios, qualidade e auditoria.
5. Refinamento: acessibilidade, responsividade, testes de fluxos e desempenho.
6. Portfólio: documentação, screenshots reais, CI e preparação Pages.

O status executado está em [IMPLEMENTATION_STATUS.md](../IMPLEMENTATION_STATUS.md).

## Regra de conversão já implementada

Ao converter um lead, o sistema procura uma empresa com o mesmo nome (sem diferenciar maiúsculas/minúsculas), cria a empresa se não existir, cria um contato vinculado a essa empresa se o e-mail ainda não estiver cadastrado e marca o lead como Convertido. Um e-mail existente não é duplicado. A regra é executada como função pura do domínio; o resultado é salvo em conjunto numa transação IndexedDB para as três entidades.
