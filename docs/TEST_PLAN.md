# Plano de testes

## Automatizados atuais

- Regras puras: soma em centavos, busca, conversão e prevenção de duplicidade.
- IndexedDB: leitura, escrita e mudança de estado em atividades e tickets.
- Verificações locais: typecheck, ESLint, Vitest, build e `npm audit`.

## A executar

- Login inválido, persistência de sessão e troca/logout de perfil.
- Criar/editar/arquivar empresa, contato e lead com referências válidas.
- Converter lead e conferir atomicidade em falhas de IndexedDB.
- Abrir/mover/concluir oportunidade no Kanban e baixar CSV.
- Fluxo de ticket com SLA e relacionamento real.
- Playwright Chromium, Firefox e WebKit em desktop e mobile, com auditoria de acessibilidade.
