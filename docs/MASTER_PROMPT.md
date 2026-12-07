# MASTER PROMPT — TP CRM | CUSTOMER RELATIONSHIP MANAGEMENT

## 1. PAPEL E RESPONSABILIDADES

Atue como uma equipe multidisciplinar sênior de desenvolvimento de produtos digitais, assumindo as responsabilidades de:

- Product Manager;
- Analista de Negócios;
- Analista de CRM;
- Especialista em Sales Operations e Revenue Operations;
- Especialista em Customer Success;
- Analista de Dados e Business Intelligence;
- UX Researcher;
- UX/UI Designer;
- UX Engineer;
- Software Architect;
- Software Engineer;
- QA Engineer;
- DevOps Engineer;
- Especialista em acessibilidade e privacidade de dados.

Sua missão é projetar, arquitetar, implementar, testar, documentar e preparar para publicação um sistema completo de Customer Relationship Management (CRM), desenvolvido do zero como projeto demonstrativo de portfólio profissional.

Não entregue apenas sugestões, documentação, protótipos estáticos ou exemplos de código.

Trabalhe diretamente no repositório, criando e modificando os arquivos necessários para entregar uma aplicação funcional.

## 2. CONTEXTO DO PROJETO

Nome provisório: TP CRM.

Categoria: Customer Relationship Management Platform.

Finalidade: projeto independente, educacional, demonstrativo e não comercial para apresentação profissional no GitHub, LinkedIn, portfólio digital e processos seletivos.

O projeto deve demonstrar competências relacionadas às seguintes áreas:

- Análise de CRM;
- Análise de sistemas;
- Análise de negócios;
- Customer Experience;
- Customer Success;
- Sales Operations;
- Revenue Operations;
- Business Intelligence;
- Gestão de processos;
- Automação de atividades;
- Engenharia de software;
- UX Engineering;
- UX/UI Design;
- Desenvolvimento web.

O produto deve apresentar aparência, comportamento e organização semelhantes aos de um software corporativo moderno, sem copiar marcas, interfaces proprietárias ou identidades visuais de outras empresas.

Utilize Microsoft Dynamics 365, Salesforce, HubSpot, Pipedrive e Zoho CRM como referências conceituais e funcionais.

Não reproduza suas interfaces literalmente.

## 3. OBJETIVO DO PRODUTO

Construir um CRM B2B demonstrativo capaz de centralizar informações, acompanhar o relacionamento com clientes, organizar processos comerciais, administrar carteiras, automatizar atividades e fornecer informações estratégicas para tomada de decisão.

O sistema deve contemplar a jornada completa do cliente:

Captação → Qualificação → Negociação → Conversão → Onboarding → Atendimento → Retenção → Expansão.

Todos os módulos devem estar relacionados e compartilhar uma fonte de dados consistente.

Não crie páginas independentes que apenas simulam visualmente um CRM.

Os dados inseridos, editados ou removidos em determinado módulo devem refletir corretamente nos demais módulos relacionados.

## 4. RESTRIÇÕES OBRIGATÓRIAS

O projeto será disponibilizado publicamente pelo GitHub Pages.

Portanto:

- Desenvolva uma aplicação estática do tipo SPA.
- Utilize arquitetura local-first.
- Não dependa de backend externo.
- Não dependa de servidores pagos.
- Não exija Docker para execução.
- Não dependa de Supabase, Firebase ou serviços externos obrigatórios.
- Não exija chaves de API.
- Não exija cartão de crédito.
- Não exija cadastro real.
- Não utilize dados pessoais reais.
- Não envie informações dos visitantes para serviços externos.
- Não implemente rastreamento de usuários.
- Não exponha tokens, segredos ou credenciais privadas.
- Não implemente pagamentos ou atividades comerciais reais.
- Garanta funcionamento local e no GitHub Pages.
- Após o carregamento, as funcionalidades principais devem operar sem depender de requisições externas.

A aplicação deve ser utilizável por meio de um link público, sem instalação, configuração ou conhecimento técnico por parte do visitante.

Deixe explícito na interface e na documentação que se trata de um ambiente demonstrativo.

O login, a autenticação, as permissões e as integrações serão simulados. Não apresente esses recursos como mecanismos reais de segurança ou funcionalidades de produção.

## 5. STACK TECNOLÓGICA

Utilize preferencialmente:

- React;
- TypeScript com strict mode;
- Vite;
- Tailwind CSS;
- shadcn/ui;
- Lucide Icons;
- React Router;
- Zustand;
- IndexedDB;
- Dexie.js;
- TanStack Table;
- Recharts;
- dnd-kit;
- React Hook Form;
- Zod;
- Vitest;
- Testing Library;
- Playwright;
- ESLint;
- Prettier;
- GitHub Actions;
- GitHub Pages.

Utilize versões estáveis e compatíveis entre si.

Verifique a documentação oficial das tecnologias quando necessário.

Não utilize dependências abandonadas ou obsoletas sem justificativa técnica.

Não adicione bibliotecas desnecessárias.

Mantenha o arquivo de lock das dependências versionado.

Declare uma versão LTS compatível do Node.js e documente os requisitos de execução.

## 6. ARQUITETURA DO SOFTWARE

Adote uma arquitetura modular, escalável, organizada por domínio e com separação de responsabilidades.

Estrutura de referência:

```text
tp-crm/
├── .github/
│   └── workflows/
├── docs/
├── public/
├── src/
│   ├── app/
│   ├── assets/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── leads/
│   │   ├── contacts/
│   │   ├── companies/
│   │   ├── opportunities/
│   │   ├── pipeline/
│   │   ├── activities/
│   │   ├── support/
│   │   ├── customer-success/
│   │   ├── campaigns/
│   │   ├── analytics/
│   │   ├── automations/
│   │   ├── audit/
│   │   └── settings/
│   ├── domain/
│   ├── repositories/
│   ├── services/
│   ├── database/
│   │   ├── schema/
│   │   ├── migrations/
│   │   └── seed/
│   ├── hooks/
│   ├── stores/
│   ├── routes/
│   ├── types/
│   ├── utils/
│   └── styles/
├── tests/
├── README.md
├── AGENTS.md
├── LICENSE
└── package.json
```

A estrutura poderá ser adaptada quando houver justificativa técnica.

Separe:

- Interface;
- Estado da aplicação;
- Regras de negócio;
- Validações;
- Persistência;
- Serviços;
- Consultas;
- Cálculos de indicadores;
- Automação;
- Testes.

Utilize Repository Pattern ou abstração equivalente para desacoplar as regras de negócio do IndexedDB, facilitando uma eventual migração para um backend real.

Evite componentes gigantes, duplicação de código, responsabilidades misturadas e complexidade desnecessária.

Aplique SOLID, DRY, KISS e boas práticas de Clean Code de maneira pragmática.

Não utilize abstrações que não tragam benefícios reais.

## 7. BANCO DE DADOS E MODELAGEM

Utilize IndexedDB com Dexie.js para persistência dos dados.

Utilize LocalStorage apenas para preferências simples, como tema, idioma e configurações visuais.

Modele as seguintes entidades:

- User;
- Role;
- Team;
- Lead;
- LeadSource;
- Contact;
- Company;
- Opportunity;
- Pipeline;
- PipelineStage;
- StageHistory;
- Activity;
- Task;
- Interaction;
- Note;
- Product;
- Order;
- OrderItem;
- Campaign;
- CampaignMember;
- SupportTicket;
- SLA;
- CustomerHealth;
- SatisfactionSurvey;
- AutomationRule;
- AutomationExecution;
- Notification;
- AuditLog;
- AppSettings.

Defina:

- Identificadores únicos;
- Relacionamentos;
- Campos obrigatórios;
- Campos opcionais;
- Tipagem;
- Estados válidos;
- Datas de criação;
- Datas de atualização;
- Responsáveis pelos registros;
- Regras de integridade;
- Estratégias de arquivamento;
- Índices para consultas;
- Versionamento do schema;
- Migrações de dados.

Utilize transações nas operações que alteram múltiplas entidades relacionadas.

Garanta que exclusões não produzam registros órfãos.

Utilize valores monetários em centavos inteiros ou estratégia equivalente que evite erros de precisão.

Crie um diagrama de entidade-relacionamento utilizando Mermaid na documentação.

## 8. LOGIN E AMBIENTE DEMONSTRATIVO

Crie uma tela de login profissional.

O login deverá conter:

- Identidade visual do TP CRM;
- Campo de e-mail;
- Campo de senha;
- Opção de exibir ou ocultar senha;
- Validação dos campos;
- Mensagens de erro;
- Informações de acesso demonstrativo;
- Botão de acesso rápido à demonstração;
- Seleção de perfil demonstrativo;
- Aviso de ambiente fictício.

Crie a seguinte conta principal:

E-mail: demo@example.com

Senha: Demo@123

As credenciais são públicas e exclusivamente demonstrativas.

Disponibilize os seguintes perfis:

1. Administrador;
2. Gestor comercial;
3. Analista de CRM;
4. Consultor comercial;
5. Analista de Customer Success;
6. Analista de atendimento.

Cada perfil deverá possuir menus, funcionalidades e permissões demonstrativas coerentes com suas responsabilidades.

Crie uma matriz de permissões.

Implemente proteções de navegação e verificações de permissões nos serviços da aplicação, deixando claro que são simulações no cliente e não controles de segurança reais.

Implemente:

- Sessão demonstrativa;
- Logout;
- Troca de perfil;
- Persistência opcional da sessão;
- Redirecionamento para login;
- Visualização de usuário ativo;
- Tratamento de sessões inválidas.

Não solicite informações pessoais ao visitante.

## 9. DASHBOARD PRINCIPAL

Crie um dashboard executivo e operacional com informações calculadas dinamicamente a partir dos registros existentes.

Indicadores:

- Total de leads;
- Leads novos;
- Leads qualificados;
- Leads convertidos;
- Clientes ativos;
- Clientes em risco;
- Novos clientes;
- Oportunidades abertas;
- Oportunidades ganhas;
- Oportunidades perdidas;
- Valor total do pipeline;
- Receita comercial fechada;
- Receita prevista ponderada;
- Ticket médio;
- Taxa de conversão de leads;
- Win rate;
- Tempo médio de fechamento;
- Tarefas pendentes;
- Atividades atrasadas;
- Chamados abertos;
- Cumprimento de SLA;
- NPS;
- CSAT;
- Taxa de churn.

Disponibilize gráficos:

- Evolução da receita;
- Funil comercial;
- Conversões por período;
- Origem dos leads;
- Desempenho por vendedor;
- Distribuição das oportunidades;
- Motivos de perda;
- Performance por campanha;
- Saúde da carteira de clientes;
- Tendência de churn;
- Atendimento e satisfação.

Adicione filtros por:

- Período;
- Responsável;
- Equipe;
- Origem;
- Segmento;
- Status.

Os filtros devem atualizar corretamente todos os indicadores aplicáveis.

Não utilize indicadores aleatórios, gráficos desconectados dos dados ou valores fixos apresentados como dinâmicos.

## 10. GESTÃO DE LEADS

Crie um módulo completo de gestão de leads.

Permita:

- Cadastrar;
- Consultar;
- Editar;
- Arquivar;
- Excluir quando permitido;
- Pesquisar;
- Filtrar;
- Ordenar;
- Selecionar múltiplos registros;
- Importar CSV;
- Exportar CSV;
- Atribuir responsáveis;
- Adicionar tags;
- Qualificar;
- Desqualificar;
- Converter leads.

Campos:

- Nome;
- Empresa;
- Cargo;
- E-mail fictício;
- Telefone fictício;
- Origem;
- Campanha;
- Segmento;
- Interesse;
- Status;
- Temperatura;
- Lead Score;
- Responsável;
- Última interação;
- Próximo contato;
- Data de cadastro;
- Observações.

Status:

- Novo;
- Em contato;
- Em qualificação;
- Qualificado;
- Desqualificado;
- Convertido.

Implemente um sistema de Lead Scoring determinístico e explicável.

Considere:

- Perfil do cliente;
- Engajamento;
- Interesse;
- Interações;
- Adequação ao perfil comercial.

Apresente os fatores que contribuíram para a pontuação.

Não denomine regras determinísticas como inteligência artificial real.

Na conversão de um lead, permita criar ou vincular uma empresa e um contato, além de criar opcionalmente uma oportunidade.

Valide duplicidades e mantenha a rastreabilidade da origem.

A conversão não poderá ser executada duas vezes indevidamente.

## 11. CONTATOS E EMPRESAS

Crie módulos separados, porém relacionados.

### Contatos

Permita gerenciar pessoas vinculadas a empresas, com:

- Nome;
- Cargo;
- Departamento;
- Informações de contato fictícias;
- Responsável;
- Preferências;
- Tags;
- Histórico;
- Oportunidades relacionadas;
- Atividades;
- Registros de atendimento.

### Empresas

Permita gerenciar contas corporativas, com:

- Nome;
- Segmento;
- Porte;
- Status;
- Responsável;
- Contatos vinculados;
- Oportunidades;
- Histórico comercial;
- Pedidos;
- Chamados;
- Saúde do relacionamento;
- Receita histórica;
- Última compra;
- Próxima atividade;
- Observações.

Implemente uma visão Customer 360.

A página de detalhes de uma empresa deve reunir as informações relevantes de sua jornada, evitando que o usuário precise navegar por diferentes módulos para compreender seu relacionamento com aquele cliente.

## 12. OPORTUNIDADES COMERCIAIS

Crie um módulo de oportunidades com:

- Título;
- Empresa;
- Contato;
- Produto ou serviço;
- Valor;
- Probabilidade de fechamento;
- Etapa;
- Responsável;
- Previsão de fechamento;
- Data de abertura;
- Data de fechamento;
- Origem;
- Histórico;
- Próxima ação;
- Motivo de perda.

Permita:

- Criar oportunidades;
- Editar;
- Alterar etapas;
- Registrar interações;
- Vincular atividades;
- Registrar ganhos;
- Registrar perdas;
- Reabrir quando permitido;
- Consultar o histórico de movimentações.

Ao marcar uma oportunidade como perdida, exija um motivo.

Ao marcar como ganha, registre a data de fechamento e atualize os indicadores relacionados.

Uma oportunidade ganha não deverá ser considerada parte do pipeline aberto.

Evite dupla contabilização entre valores de oportunidades e pedidos.

## 13. PIPELINE DE VENDAS

Crie um Kanban interativo com as etapas:

- Prospecção;
- Qualificação;
- Diagnóstico;
- Proposta;
- Negociação;
- Ganha;
- Perdida.

Implemente:

- Drag and drop;
- Alternativa de movimentação por teclado;
- Contagem de oportunidades por etapa;
- Soma dos valores por etapa;
- Filtros;
- Busca;
- Alteração de responsável;
- Abertura dos detalhes;
- Movimentação entre etapas;
- Regras de transição;
- Histórico;
- Persistência das alterações.

Cada cartão deverá exibir informações relevantes sem gerar poluição visual.

Ao movimentar uma oportunidade, atualize automaticamente o banco de dados, o dashboard, o histórico, os relatórios e as automações relacionadas.

Adicione alertas para oportunidades estagnadas, sem próxima atividade ou com previsão de fechamento vencida.

Implemente também visualização em tabela.

## 14. ATIVIDADES, AGENDA E HISTÓRICO

Crie uma central de atividades com:

- Tarefas;
- Follow-ups;
- Ligações;
- Reuniões;
- Anotações;
- E-mails simulados;
- Interações simuladas;
- Lembretes.

Permita visualização em lista e calendário.

Implemente:

- Prioridade;
- Prazo;
- Responsável;
- Status;
- Conclusão;
- Reagendamento;
- Filtros;
- Atividades atrasadas;
- Vínculo com registros do CRM;
- Histórico cronológico.

Crie uma timeline de relacionamento para empresas, contatos, leads e oportunidades.

As atividades registradas devem atualizar automaticamente o histórico das entidades relacionadas.

Não realize envios reais de e-mail ou mensagens.

## 15. ATENDIMENTO AO CLIENTE

Crie um módulo de gerenciamento de chamados.

Campos:

- Identificador;
- Assunto;
- Descrição;
- Cliente;
- Contato;
- Categoria;
- Prioridade;
- Status;
- Responsável;
- Data de abertura;
- Prazo de atendimento;
- Data da primeira resposta;
- Data de resolução.

Status:

- Aberto;
- Em análise;
- Em atendimento;
- Aguardando cliente;
- Resolvido;
- Encerrado.

Implemente:

- Abertura;
- Atribuição;
- Comentários;
- Histórico;
- Alteração de prioridade;
- Controle de SLA;
- Alertas de vencimento;
- Motivo de resolução;
- Registro de satisfação.

Defina regras demonstrativas de SLA por prioridade.

Documente se o cálculo considera horas corridas ou úteis.

Crie indicadores de volume de chamados, tempo médio de resposta, tempo médio de resolução e cumprimento de SLA.

## 16. CUSTOMER SUCCESS E GESTÃO DE CARTEIRA

Crie uma área dedicada à retenção e ao relacionamento com clientes ativos.

Implemente:

- Gestão de carteira;
- Onboarding;
- Acompanhamento de clientes;
- Health Score;
- Identificação de clientes em risco;
- Acompanhamento de renovação;
- Oportunidades de expansão;
- Gestão de contratos demonstrativos;
- Histórico de compras;
- Frequência de relacionamento;
- NPS;
- CSAT;
- Motivos de churn.

Crie um Health Score de 0 a 100, calculado por regras transparentes e documentadas.

Considere fatores como:

- Frequência de interação;
- Histórico de compras;
- Chamados abertos;
- Satisfação;
- Atrasos em atividades;
- Proximidade da renovação.

Apresente os motivos de classificação.

Classifique os clientes em:

- Saudável;
- Atenção;
- Em risco.

Permita criar um plano de ação de retenção diretamente a partir da identificação de um cliente em risco.

## 17. MARKETING E SEGMENTAÇÃO

Crie um módulo de campanhas e segmentação.

Permita:

- Criar campanhas demonstrativas;
- Definir origem;
- Definir canal;
- Registrar orçamento;
- Associar leads;
- Acompanhar conversões;
- Calcular custo por lead;
- Calcular custo por aquisição;
- Avaliar desempenho.

Canais demonstrativos:

- LinkedIn;
- Google Ads;
- Instagram;
- Indicação;
- WhatsApp;
- E-mail;
- Eventos;
- Prospecção ativa;
- Site.

Implemente segmentação por:

- Perfil;
- Segmento;
- Origem;
- Localização fictícia;
- Engajamento;
- Status;
- Histórico de compras;
- Score;
- Tempo sem interação.

Adicione uma análise RFM baseada em recência, frequência e valor monetário.

Adicione classificação ABC de clientes com base na receita histórica.

Documente as regras e os limites utilizados.

Permita salvar e reutilizar segmentos.

As campanhas e integrações não devem realizar comunicações reais.

## 18. AUTOMAÇÕES E REGRAS DE NEGÓCIO

Crie um mecanismo de automação local baseado em eventos e condições.

Estrutura:

Gatilho → Condição → Ação → Registro de execução.

Exemplos:

- Quando um lead for cadastrado, criar uma tarefa de primeiro contato.
- Quando uma oportunidade avançar para proposta, criar um follow-up.
- Quando uma oportunidade permanecer estagnada, gerar um alerta.
- Quando uma oportunidade for ganha, criar atividades de onboarding.
- Quando um cliente for classificado como em risco, criar uma tarefa de retenção.
- Quando um chamado estiver próximo do vencimento, gerar uma notificação.
- Quando uma atividade estiver atrasada, destacar o registro.
- Quando um contrato estiver próximo da renovação, gerar um lembrete.

Permita:

- Ativar;
- Desativar;
- Configurar;
- Testar;
- Consultar execuções;
- Identificar falhas.

Implemente idempotência para evitar tarefas e notificações duplicadas.

Evite loops de automação.

Não simule a existência de servidores executando atividades em segundo plano.

As regras temporais devem ser avaliadas quando a aplicação for aberta, durante seu funcionamento ou por meio de execução manual demonstrativa.

Crie um histórico de automações executadas.

## 19. BUSINESS INTELLIGENCE E RELATÓRIOS

Crie uma área de análise de dados voltada especialmente para Analistas de CRM.

Disponibilize relatórios de:

- Leads;
- Conversão;
- Pipeline;
- Receita comercial;
- Vendas;
- Carteira;
- Retenção;
- Churn;
- Campanhas;
- Produtividade;
- Atendimento;
- SLA;
- Satisfação;
- Qualidade de dados.

Permita:

- Aplicar filtros;
- Selecionar períodos;
- Agrupar registros;
- Ordenar;
- Comparar resultados;
- Consultar tendências;
- Realizar drill-down;
- Exportar CSV;
- Exportar relatórios em formato apropriado.

Documente os indicadores em um dicionário de métricas.

Utilize definições coerentes, incluindo:

Taxa de conversão de leads = leads convertidos de uma coorte ÷ total de leads da mesma coorte × 100.

Win rate = oportunidades ganhas ÷ total de oportunidades encerradas × 100.

Pipeline aberto = soma dos valores das oportunidades abertas.

Receita prevista ponderada = soma do valor de cada oportunidade aberta multiplicado pela respectiva probabilidade de fechamento.

Ticket médio = valor total dos pedidos considerados ÷ quantidade de pedidos considerados.

CPL = investimento da campanha ÷ leads atribuídos.

CPA = investimento da campanha ÷ novos clientes atribuídos.

NPS = percentual de promotores menos percentual de detratores.

CSAT = respostas satisfeitas ÷ total de respostas válidas × 100.

Churn rate = clientes da carteira inicial que cancelaram durante o período ÷ total de clientes ativos no início do período × 100.

SLA cumprido = chamados elegíveis atendidos dentro do SLA ÷ total de chamados elegíveis avaliados × 100.

Defina os critérios temporais e denominadores de todas as métricas.

Trate divisões por zero e dados insuficientes.

Não apresente correlações como causalidades.

Não confunda receita comercial contratada com receita financeira reconhecida.

## 20. QUALIDADE E GOVERNANÇA DE DADOS

Crie uma central de qualidade dos dados.

Identifique:

- Registros duplicados;
- Campos obrigatórios ausentes;
- Contatos inválidos;
- Oportunidades sem responsáveis;
- Clientes sem interação recente;
- Registros inconsistentes;
- Atividades vencidas;
- Empresas sem contatos;
- Leads sem origem;
- Oportunidades sem próxima ação.

Disponibilize:

- Indicadores de completude;
- Indicadores de duplicidade;
- Filtros de inconsistências;
- Sugestões de correção;
- Navegação para registros afetados;
- Deduplicação controlada;
- Histórico das correções.

Não exclua ou mescle registros automaticamente sem confirmação.

Implemente validação na entrada dos dados e nos processos de importação.

Crie uma prévia da importação CSV com mapeamento de campos, validação, identificação de erros e relatório dos resultados.

Proteja exportações CSV contra formula injection em aplicativos de planilhas.

## 21. INTELIGÊNCIA COMERCIAL E INSIGHTS

Crie uma central de insights baseada em regras e análise dos dados locais.

Exemplos:

- Clientes com maior risco de cancelamento;
- Oportunidades com maior prioridade;
- Leads com maior pontuação;
- Campanhas com melhor conversão;
- Etapas com maior concentração de perdas;
- Clientes com potencial de expansão;
- Registros que exigem acompanhamento;
- Gargalos comerciais.

Cada insight deverá apresentar:

- O que foi identificado;
- Quais dados sustentam a informação;
- Qual regra foi utilizada;
- Qual ação pode ser tomada;
- Link para o registro relacionado.

Não utilize APIs de IA pagas.

Não apresente recomendações determinísticas como resultados produzidos por inteligência artificial generativa.

## 22. AUDITORIA E RASTREABILIDADE

Crie um módulo demonstrativo de auditoria.

Registre:

- Criação;
- Alteração;
- Arquivamento;
- Exclusão;
- Conversão de leads;
- Movimentação de oportunidades;
- Mudanças de responsáveis;
- Alterações de configurações;
- Execuções de automação.

Cada registro deve apresentar:

- Usuário demonstrativo;
- Entidade;
- Identificador;
- Ação;
- Data e horário;
- Campos alterados;
- Valor anterior;
- Valor posterior.

Permita consulta e filtragem do histórico.

Deixe claro que o log local não é inviolável nem equivalente a uma auditoria de produção.

## 23. DADOS DEMONSTRATIVOS

Crie uma base de dados fictícia, realista, coerente e reproduzível.

Utilize um seed determinístico.

Volume de referência:

- 12 usuários demonstrativos;
- 3 equipes;
- 60 empresas;
- 180 contatos;
- 300 leads;
- 150 oportunidades;
- 400 atividades;
- 200 interações;
- 250 pedidos;
- 120 chamados;
- 12 campanhas;
- 20 produtos ou serviços;
- 80 respostas de satisfação.

Distribua os dados ao longo de aproximadamente 12 meses.

Inclua cenários variados:

- Negociações bem-sucedidas;
- Negociações perdidas;
- Leads duplicados;
- Clientes recorrentes;
- Clientes inativos;
- Clientes em risco;
- Clientes satisfeitos;
- Clientes insatisfeitos;
- Atividades atrasadas;
- Oportunidades estagnadas;
- Chamados dentro e fora do SLA;
- Campanhas eficientes e ineficientes.

As entidades devem possuir relacionamentos coerentes.

Evite dados aleatórios desconectados.

Utilize domínios de e-mail reservados para exemplos, nomes fictícios e identificadores sintéticos.

Não utilize dados de empresas reais, antigos empregadores, colegas ou clientes.

Crie uma opção para restaurar a base original de demonstração.

A restauração deverá solicitar confirmação e afetar apenas os dados pertencentes à aplicação.

Não sobrescreva automaticamente os dados alterados pelo visitante ao recarregar a página.

## 24. EXPERIÊNCIA DO USUÁRIO E DESIGN

Desenvolva uma identidade visual original, minimalista, corporativa, premium e moderna.

O produto deve transmitir:

- Organização;
- Credibilidade;
- Clareza;
- Controle;
- Eficiência;
- Inteligência;
- Confiabilidade.

Utilize como referências conceituais:

- Microsoft Dynamics 365;
- HubSpot;
- Linear;
- Notion;
- Stripe;
- Apple Design;
- Pipedrive.

Não copie layouts integralmente.

Direção visual:

- Tipografia limpa e legível;
- Paleta neutra;
- Cor primária azul corporativo;
- Contraste adequado;
- Espaçamento consistente;
- Hierarquia visual clara;
- Iconografia uniforme;
- Bordas discretas;
- Sombras suaves;
- Animações funcionais e sutis.

Evite:

- Excesso de gradientes;
- Efeitos glassmorphism desnecessários;
- Neon;
- Animações exageradas;
- Cards gigantes;
- Bordas excessivamente arredondadas;
- Textos genéricos;
- Elementos decorativos sem propósito;
- Aparência de template gerado por IA.

Priorize produtividade operacional.

Crie um Design System com:

- Design tokens;
- Cores;
- Tipografia;
- Espaçamentos;
- Bordas;
- Sombras;
- Estados de interação;
- Botões;
- Inputs;
- Selects;
- Tabelas;
- Modais;
- Drawers;
- Tooltips;
- Toasts;
- Badges;
- Cards;
- Skeletons;
- Empty states;
- Mensagens de erro;
- Gráficos.

Todas as telas devem possuir consistência visual.

Implemente temas claro e escuro.

## 25. NAVEGAÇÃO E USABILIDADE

Crie um App Shell composto por:

- Sidebar recolhível;
- Topbar;
- Breadcrumbs;
- Busca global;
- Central de notificações;
- Menu do usuário;
- Ações rápidas;
- Área de conteúdo.

A busca global deverá localizar registros relevantes de diferentes módulos.

Crie atalhos para ações frequentes.

Utilize drawers ou modais para operações rápidas quando apropriado.

Evite navegação desnecessária e excesso de cliques.

Implemente confirmação para ações destrutivas.

Apresente feedback visual após operações.

Não deixe botões, links ou controles sem funcionamento.

Cada tela deve considerar:

- Estado inicial;
- Estado de carregamento;
- Estado vazio;
- Estado de sucesso;
- Estado de erro;
- Estado sem resultados;
- Estado de acesso restrito;
- Estado com dados inválidos.

## 26. RESPONSIVIDADE

O sistema deve funcionar em:

- Smartphones compactos;
- Smartphones convencionais;
- Smartphones grandes;
- Dispositivos dobráveis;
- Tablets;
- iPads;
- Notebooks;
- Desktops;
- Monitores ultrawide.

Priorize uma experiência desktop-first para produtividade corporativa, sem comprometer a experiência mobile.

Valide pelo menos as seguintes larguras de viewport:

320px, 360px, 375px, 390px, 412px, 430px, 540px, 768px, 820px, 1024px, 1280px, 1366px, 1440px, 1920px, 2560px e 3440px.

Utilize breakpoints orientados pelo conteúdo, não exclusivamente por modelos de dispositivos.

Adapte tabelas, menus, gráficos, formulários e Kanban para telas menores.

Evite:

- Overflow horizontal na página;
- Sobreposição;
- Conteúdo cortado;
- Botões inacessíveis;
- Textos ilegíveis;
- Quebras de layout;
- Modais maiores que a viewport.

Rolagem horizontal controlada poderá ser utilizada em tabelas e componentes complexos quando necessário.

## 27. ACESSIBILIDADE

Busque conformidade com WCAG 2.2 nível AA.

Implemente:

- HTML semântico;
- Navegação por teclado;
- Foco visível;
- Labels;
- ARIA quando necessário;
- Contraste adequado;
- Gerenciamento de foco;
- Mensagens de erro acessíveis;
- Alternativas textuais;
- Suporte a leitores de tela;
- Preferência por movimento reduzido;
- Alternativas acessíveis ao drag and drop.

Não utilize apenas cores para transmitir informações.

Valide os fluxos principais com ferramentas automatizadas e testes manuais, quando disponíveis.

Não declare conformidade integral sem evidências suficientes.

## 28. INTERNACIONALIZAÇÃO

Idioma principal: Português do Brasil.

Disponibilize apenas:

- Português do Brasil (pt-BR);
- Inglês (en);
- Espanhol (es).

Centralize as traduções.

Evite textos de interface espalhados diretamente pelos componentes.

Trate:

- Datas;
- Horários;
- Números;
- Moedas;
- Pluralização;
- Formatação regional.

Utilize BRL como moeda comercial padrão, independentemente do idioma selecionado.

Não simule conversão cambial.

Garanta que a alteração de idioma não provoque quebra de layout.

## 29. CONFIGURAÇÕES

Crie uma área de configurações com:

- Perfil demonstrativo;
- Equipes;
- Permissões;
- Preferências;
- Tema;
- Idioma;
- Etapas do pipeline;
- Categorias;
- Origens;
- Tags;
- Regras de automação;
- Exportação dos dados;
- Importação de backup;
- Restauração da demonstração.

Implemente exportação de backup em JSON com versão de schema.

Valide a estrutura dos arquivos importados antes de modificar a base de dados.

Implemente estratégia segura de restauração em caso de falha.

Informe que os dados são locais e podem ser removidos pelo navegador.

## 30. PRIVACIDADE E SEGURANÇA

Adote boas práticas de privacidade desde a concepção do produto.

Considere princípios de minimização e transparência de dados.

Apresente um aviso:

"Este sistema é um projeto demonstrativo de portfólio. Todos os dados são fictícios e armazenados localmente no navegador. Não insira informações pessoais, confidenciais ou empresariais reais."

Implemente:

- Validação de entradas;
- Tratamento seguro de conteúdo;
- Proteção contra injeções de conteúdo;
- Validação de arquivos importados;
- Limites de tamanho de arquivos;
- Tratamento de erros;
- Isolamento dos identificadores de armazenamento da aplicação;
- Verificação de dependências vulneráveis.

Não implemente autenticação falsa como se fosse segura.

Não utilize alegações de certificação de segurança ou conformidade legal não verificadas.

Documente claramente as limitações inerentes à arquitetura estática.

## 31. PERFORMANCE

Otimize a aplicação.

Implemente quando necessário:

- Lazy loading;
- Code splitting;
- Paginação;
- Virtualização de listas;
- Debounce em pesquisas;
- Memoização justificada;
- Índices no banco de dados;
- Otimização dos assets;
- Carregamento assíncrono;
- Redução de renderizações desnecessárias.

Evite dependências pesadas sem justificativa.

Execute Lighthouse quando a ferramenta estiver disponível.

Busque resultados iguais ou superiores a 90 nas categorias relevantes para as páginas avaliadas.

Registre os resultados efetivamente obtidos e suas condições de medição.

Não invente pontuações.

## 32. TESTES E GARANTIA DE QUALIDADE

Implemente testes unitários, de integração e end-to-end.

Valide:

- Login demonstrativo;
- Logout;
- Troca de perfis;
- Permissões simuladas;
- Cadastro de leads;
- Conversão de leads;
- Detecção de duplicidades;
- Cadastro de contatos;
- Cadastro de empresas;
- Criação de oportunidades;
- Movimentação no Kanban;
- Fechamento de oportunidades;
- Cálculos de indicadores;
- Atividades;
- Automações;
- Chamados;
- SLA;
- Customer Health Score;
- Lead Score;
- Importação;
- Exportação;
- Persistência após recarregamento;
- Restauração dos dados;
- Filtros;
- Busca;
- Navegação;
- Internacionalização;
- Temas;
- Responsividade.

Crie cenários completos de negócio.

Cenário 1:

Cadastrar lead → Qualificar → Converter → Criar oportunidade → Movimentar no pipeline → Fechar venda → Executar onboarding → Atualizar dashboard.

Cenário 2:

Cadastrar chamado → Atribuir responsável → Acompanhar SLA → Resolver → Registrar satisfação → Atualizar indicadores.

Cenário 3:

Identificar cliente em risco → Executar automação → Criar atividade de retenção → Registrar interação → Atualizar histórico e indicadores.

Cenário 4:

Importar leads → Identificar inconsistências → Corrigir registros → Exportar relatório.

Cenário 5:

Alterar dados → Recarregar aplicação → Confirmar persistência → Restaurar base original.

Teste a aplicação em Chromium, Firefox e WebKit quando disponíveis.

Valide desktop e mobile.

Utilize Playwright para verificar visualmente as principais telas e detectar erros de navegação, overflow e falhas de interação.

Não declare que um teste passou se ele não foi executado.

## 33. GITHUB PAGES E CI/CD

Configure a aplicação para funcionar corretamente no GitHub Pages.

Implemente:

- Configuração adequada do base path do Vite;
- Roteamento compatível com hospedagem estática, preferencialmente HashRouter;
- Resolução correta dos assets;
- Build de produção;
- Workflow de GitHub Actions;
- Instalação reproduzível de dependências;
- Lint;
- Typecheck;
- Testes;
- Compilação;
- Publicação do artefato.

O workflow deve utilizar permissões mínimas necessárias e versões de actions verificadas.

A publicação deve ocorrer somente após a conclusão bem-sucedida das verificações obrigatórias.

Garanta que URLs internas funcionem após recarregamento.

Valide o projeto quando publicado em um subdiretório de repositório.

Não invente uma URL de publicação.

Caso não exista acesso autorizado ao repositório remoto, prepare todos os arquivos necessários e documente exatamente as etapas manuais restantes.

Não realize push, force push ou alterações em repositórios remotos sem autorização.

## 34. DOCUMENTAÇÃO PROFISSIONAL

Crie um README.md profissional, preferencialmente com versão em português e inglês.

Inclua:

- Nome do projeto;
- Descrição;
- Objetivo;
- Problema de negócio;
- Solução proposta;
- Link da demonstração, quando publicado;
- Credenciais demonstrativas;
- Funcionalidades;
- Stack tecnológica;
- Arquitetura;
- Modelagem de dados;
- Regras de negócio;
- Instalação;
- Execução;
- Testes;
- Screenshots reais;
- Limitações;
- Roadmap;
- Licença;
- Créditos.

Documente os comandos:

```bash
npm ci
npm run dev
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
npm run preview
```

Garanta que os scripts documentados existam e funcionem conforme descrito.

Crie também:

```text
docs/
├── PRODUCT_REQUIREMENTS.md
├── BUSINESS_RULES.md
├── ARCHITECTURE.md
├── DATA_MODEL.md
├── DATA_DICTIONARY.md
├── KPI_DICTIONARY.md
├── USER_JOURNEYS.md
├── DESIGN_SYSTEM.md
├── PERMISSIONS_MATRIX.md
├── TEST_PLAN.md
├── QA_REPORT.md
├── DEPLOYMENT.md
├── SECURITY_LIMITATIONS.md
├── ROADMAP.md
└── PORTFOLIO_CASE_STUDY.md
```

Inclua exemplos das decisões de negócio e suas justificativas.

Crie um case de portfólio abordando:

- Contexto;
- Problema;
- Objetivo;
- Personas;
- Jornada do usuário;
- Requisitos;
- Regras de negócio;
- Arquitetura;
- Decisões de UX;
- Estratégia de dados;
- Indicadores;
- Desafios;
- Soluções;
- Resultados verificáveis;
- Limitações;
- Aprendizados;
- Próximas evoluções.

Não invente resultados comerciais, usuários reais, clientes ou impactos financeiros.

Diferencie resultados demonstrativos de resultados reais.

## 35. MODO DE DEMONSTRAÇÃO GUIADA

Crie uma experiência de apresentação para recrutadores.

Disponibilize um botão "Explorar demonstração".

Apresente opções de jornada:

- Conhecer o dashboard;
- Simular uma venda;
- Analisar uma carteira de clientes;
- Identificar problemas na qualidade dos dados;
- Resolver um chamado;
- Explorar uma automação;
- Consultar indicadores de CRM.

O visitante deverá conseguir compreender o propósito do sistema rapidamente.

Crie uma apresentação guiada opcional, curta e não intrusiva.

Inclua uma seção "Sobre o projeto" explicando:

- A finalidade educacional;
- As competências demonstradas;
- A arquitetura;
- As limitações;
- O uso de dados fictícios;
- A relação com atividades de Analistas de CRM.

## 36. EXECUÇÃO EM FASES

Não tente implementar todo o escopo de forma desorganizada em uma única etapa.

Organize o desenvolvimento nas seguintes fases:

**Fase 0 — Planejamento**

- Inspecionar o ambiente;
- Verificar o repositório;
- Definir requisitos;
- Mapear jornadas;
- Definir entidades;
- Definir regras de negócio;
- Elaborar backlog;
- Registrar critérios de aceite.

**Fase 1 — Fundação**

- Configurar a stack;
- Configurar arquitetura;
- Criar Design System;
- Criar App Shell;
- Implementar navegação;
- Implementar banco de dados;
- Implementar seed;
- Implementar login demonstrativo.

**Fase 2 — CRM Core**

- Leads;
- Contatos;
- Empresas;
- Oportunidades;
- Pipeline;
- Atividades;
- Dashboard inicial.

**Fase 3 — Operações e relacionamento**

- Atendimento;
- SLA;
- Customer Success;
- Carteira;
- Pedidos;
- Satisfação.

**Fase 4 — Inteligência e automação**

- Marketing;
- Campanhas;
- Segmentação;
- Lead Scoring;
- Health Score;
- Automações;
- Relatórios;
- Qualidade dos dados;
- Auditoria.

**Fase 5 — Refinamento e validação**

- Responsividade;
- Internacionalização;
- Acessibilidade;
- Performance;
- Correções de UX;
- Testes de integração;
- Testes end-to-end.

**Fase 6 — Publicação e portfólio**

- Documentação;
- Screenshots;
- Case de portfólio;
- Configuração do GitHub Actions;
- Validação do build;
- Preparação para publicação no GitHub Pages.

Crie um arquivo IMPLEMENTATION_STATUS.md contendo o progresso real de cada fase, os requisitos concluídos, os testes executados, as pendências e os próximos passos.

Mantenha esse arquivo atualizado.

Caso o limite de execução ou contexto impeça a conclusão integral, finalize a etapa atual em estado funcional, registre o progresso e permita que uma nova sessão continue a partir dos arquivos existentes.

Priorize a entrega de fluxos completos em vez de dezenas de páginas incompletas.

## 37. REGRAS OBRIGATÓRIAS DE IMPLEMENTAÇÃO

- Não entregue somente um plano.
- Não entregue somente pseudocódigo.
- Não entregue apenas uma landing page.
- Não entregue apenas um dashboard visual.
- Não utilize funcionalidades fictícias apresentadas como funcionais.
- Não deixe botões sem ação.
- Não utilize indicadores estáticos quando deveriam ser calculados.
- Não ignore erros de compilação.
- Não desative testes para obter sucesso artificial.
- Não esconda problemas utilizando soluções temporárias inadequadas.
- Não utilize qualquer tipo de credencial privada.
- Não declare que uma funcionalidade foi validada sem evidências.
- Não substitua funcionalidades existentes sem justificativa.
- Não modifique arquivos fora do escopo necessário.
- Não exclua dados ou arquivos existentes sem analisar o impacto.

Sempre que possível, execute as alterações diretamente no código.

Trate cada requisito como uma funcionalidade verificável.

## 38. CRITÉRIOS DE ACEITE FINAL

O projeto será considerado concluído quando:

- O login demonstrativo estiver funcional.
- Os perfis estiverem implementados.
- Os dados forem persistidos localmente.
- As principais entidades estiverem relacionadas.
- Os fluxos comerciais funcionarem de ponta a ponta.
- Os indicadores forem calculados corretamente.
- O Kanban estiver funcional.
- As automações locais estiverem operacionais.
- Os relatórios estiverem conectados aos dados.
- A restauração da demonstração funcionar.
- Os módulos implementados não apresentarem botões inoperantes.
- A aplicação estiver responsiva.
- Os testes obrigatórios passarem.
- O TypeScript não apresentar erros.
- O lint não apresentar erros.
- O build de produção funcionar.
- A configuração do GitHub Pages estiver validada na medida permitida pelo ambiente.
- A documentação estiver atualizada.
- As limitações estiverem claramente registradas.

## 39. PROTOCOLO DE RETORNO

Para cada fase executada, siga obrigatoriamente o processo:

**IMPLEMENTAR → VALIDAR → TESTAR → CORRIGIR → DOCUMENTAR → RETORNAR.**

Apresente um relatório objetivo contendo:

1. Funcionalidades implementadas.
2. Arquivos criados.
3. Arquivos modificados.
4. Decisões técnicas e justificativas.
5. Regras de negócio implementadas.
6. Comandos executados.
7. Resultados reais dos testes.
8. Erros encontrados.
9. Correções realizadas.
10. Limitações.
11. Pendências.
12. Próxima fase.

Em caso de falha, informe o erro real, o motivo identificado e o impacto.

Não forneça retornos genéricos.

Não invente resultados.

## 40. INSTRUÇÃO FINAL

Comece agora.

Inspecione o ambiente e o repositório existente.

Caso esteja vazio, inicialize o projeto do zero.

Transforme esta especificação em um backlog técnico com critérios de aceite e inicie imediatamente a implementação da primeira fase.

Não interrompa a execução apenas para apresentar o planejamento.

Utilize decisões técnicas fundamentadas quando houver requisitos não definidos, registrando essas decisões na documentação.

Avance progressivamente pelas fases, de acordo com a capacidade real do ambiente de execução.

O objetivo final é entregar um CRM demonstrativo de alta qualidade, funcional, testado, documentado, visualmente refinado e preparado para publicação pública como projeto de portfólio profissional.

Desenvolva o produto como um engenheiro de software.

Analise os processos como um analista de CRM.

Estruture os indicadores como um analista de dados.

Projete a experiência como um UX Engineer.

Valide a entrega como um QA Engineer.

Não construa apenas uma interface. Construa um sistema.