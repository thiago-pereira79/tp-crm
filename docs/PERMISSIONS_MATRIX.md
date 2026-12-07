# Matriz de permissões demonstrativas

Esta matriz é a fonte central da política executada em `src/authorization.ts`. As decisões usam os seis papéis existentes em `Login.tsx` e refletem o acesso às áreas do menu. Operações desconhecidas, atores ausentes e identidades não demonstrativas são negados por padrão.

| Perfil | Áreas liberadas | Operações especiais |
|---|---|---|
| Administrador | Todas as áreas operacionais e Configurações | Gerir automações e política SLA; importar/mesclar dados; exportar/restaurar backup; resetar demonstração; consultar auditoria |
| Gestor comercial | Visão geral, Leads, Contatos, Empresas, Oportunidades, Pipeline, Atividades, Campanhas, Inteligência, Insights, Relatórios, Notificações | CRUD operacional nas áreas liberadas; exportação dos dados acessíveis |
| Analista de CRM | Visão geral, Leads, Contatos, Empresas, Oportunidades, Pipeline, Campanhas, Inteligência, Insights, Relatórios, Auditoria, Notificações, Qualidade de dados | CRUD operacional nas áreas liberadas; importar/mesclar dados; exportar backup; consultar auditoria |
| Consultor comercial | Visão geral, Leads, Contatos, Oportunidades, Pipeline, Atividades, Notificações | CRUD operacional nas áreas liberadas |
| Analista de Customer Success | Visão geral, Contatos, Empresas, Customer Success, Atividades, Atendimento, Inteligência, Insights, Relatórios, Notificações | CRUD operacional nas áreas liberadas |
| Analista de atendimento | Visão geral, Contatos, Atividades, Atendimento, Notificações | CRUD operacional nas áreas liberadas |

## Decisões demonstrativas

- CRUD padrão acompanha a área permitida; ações não previstas são negadas.
- Auditoria: somente Administrador e Analista de CRM, como já era apresentado pela navegação.
- Automações: somente Administrador pode configurar ou iniciar execução manual de regras. Gatilhos automáticos só podem efetuar as ações permitidas ao ator do evento; a identidade `Sistema TP CRM` possui uma exceção estreita para criar atividades/notificações nos gatilhos temporais locais explicitamente implementados.
- Qualidade de dados: Administrador e Analista de CRM podem importar e mesclar.
- Backup: Administrador e Analista de CRM podem exportar; somente Administrador pode restaurar ou resetar.
- Configuração de política SLA: somente Administrador.
- A aplicação não tem sessão autenticada por servidor. A política no navegador é comportamento local demonstrativo e pode ser alterada pelo visitante; não é uma fronteira de segurança.
