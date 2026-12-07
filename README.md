# TP CRM — Customer Relationship Management

[![Licença: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Status: Online](https://img.shields.io/badge/Status-Online-brightgreen)](https://thiago-pereira79.github.io/tp-crm/)
![Status: em desenvolvimento](https://img.shields.io/badge/Status-Em%20desenvolvimento-orange)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=FFD62E)
![Persistência: IndexedDB](https://img.shields.io/badge/Database-IndexedDB-005571)
![Arquitetura: local-first](https://img.shields.io/badge/Architecture-Local--first-00A86B)
![Testes: Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)
![E2E: Playwright](https://img.shields.io/badge/E2E-Playwright-2EAD33?logo=playwright&logoColor=white)
[![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-222222?logo=github&logoColor=white)](https://thiago-pereira79.github.io/tp-crm/)

Uma aplicação demonstrativa de CRM B2B que conecta processos comerciais, Customer Success, atendimento e análise de dados em uma base local no navegador.

🔗 **Acesse a aplicação:** [thiago-pereira79.github.io/tp-crm](https://thiago-pereira79.github.io/tp-crm/)

---

## Sobre o projeto

O TP CRM é um projeto independente de portfólio profissional, criado para explorar como um sistema de Customer Relationship Management pode apoiar o acompanhamento do relacionamento com clientes e a tomada de decisões operacionais.

Reúne módulos de aquisição, vendas, atendimento, Customer Success, inteligência comercial e governança em uma aplicação web local-first.

O problema de negócio que orienta o projeto é a fragmentação das informações e dos processos de relacionamento: leads, contatos, oportunidades, atividades e histórico de atendimento precisam manter relações coerentes para que as equipes consigam acompanhar a jornada do cliente.

O TP CRM demonstra essa conexão desde a estruturação dos registros até a consulta de indicadores e trilhas de auditoria.

O projeto relaciona análise de CRM com desenvolvimento de software. Seu foco profissional é exercitar, em um produto demonstrativo, conceitos de Customer Relationship Management, Customer Service, Customer Success, Customer Experience, processos de negócio, sistemas corporativos, gestão de dados, inteligência comercial, automação, engenharia de software e UX Engineering.

Os clientes, registros e resultados comerciais apresentados na aplicação são fictícios.

A aplicação está disponível publicamente no GitHub Pages e permanece em desenvolvimento contínuo, recebendo melhorias funcionais, técnicas e de experiência do usuário.

### Objetivos

- Centralizar informações demonstrativas de relacionamento.
- Organizar etapas comerciais e acompanhar oportunidades.
- Relacionar leads, contatos, empresas, atividades, atendimento e carteira.
- Aplicar regras de negócio explícitas e indicadores calculados a partir dos registros locais.
- Explorar campanhas, segmentação, Lead Scoring, RFM e Curva ABC.
- Automatizar tarefas demonstrativas durante o uso da aplicação.
- Identificar problemas cadastrais e demonstrar importação, exportação e governança.
- Aplicar rastreabilidade, autorização demonstrativa e práticas de desenvolvimento web.
- Explorar a integração entre processos de negócio, dados e tecnologia.
- Evoluir continuamente o produto por meio de atualizações incrementais.

Todos os registros incluídos no seed são fictícios. O projeto não é um serviço comercial de CRM.

---

## Acesso demonstrativo

O TP CRM está disponível online e pode ser acessado diretamente pelo navegador, sem necessidade de instalação.

🔗 **Demonstração online:** [Acessar TP CRM](https://thiago-pereira79.github.io/tp-crm/)

O login não cria uma conta real. É possível escolher um dos seis perfis e entrar pelo botão **Explorar demonstração**.

As credenciais públicas de demonstração são:

| Campo | Valor |
| --- | --- |
| E-mail | `demo@example.com` |
| Senha | `Demo@123` |

Não reutilize essa senha em outros serviços.

Os perfis e suas permissões são simulações locais; consulte a [Matriz de permissões](docs/PERMISSIONS_MATRIX.md).

A aplicação utiliza dados fictícios e armazenamento local no navegador. Não é necessário fornecer informações pessoais ou criar uma conta externa.

**Status do projeto:** disponível online, em desenvolvimento contínuo.

---

## Capturas da aplicação

As imagens abaixo são capturas reais de execuções locais documentadas no repositório. Os dados exibidos são demonstrativos.

As capturas representam diferentes etapas do desenvolvimento e podem apresentar diferenças em relação à versão atualmente publicada.

O repositório ainda não contém uma série completa de capturas verificadas para todos os módulos. Novas evidências visuais poderão ser adicionadas conforme a evolução do projeto.

### Visão geral

![Dashboard do TP CRM após revisão tipográfica, renderizado em Chromium](docs/evidence/typography/dashboard-after.png)

*Dashboard do build compilado, após a auditoria de tipografia. A imagem não representa uma validação de todas as rotas ou tamanhos de tela.*

### Configurações no tema escuro

![Configurações do TP CRM no tema escuro, servidas em um subdiretório](docs/evidence/production-build/settings-dark-subpath.png)

*Interação local com o build estático sob um caminho de subdiretório.*

### Demonstração guiada e auditoria

![Jornada guiada demonstrativa do TP CRM](docs/evidence/production-build/guided-journeys.png)

*Jornadas guiadas que navegam para módulos existentes.*

![Trilha de auditoria consultada no build de produção local](docs/evidence/production-build/audit-trail-interaction.png)

*Consulta local de uma operação auditada; a trilha é demonstrativa e não imutável.*

---

## Módulos e situação funcional

“Implementado” descreve recursos presentes e operacionais nos fluxos registrados, sem significar que todo o requisito de produto ou toda a matriz de validação esteja encerrada.

A situação geral continua **em desenvolvimento**. Detalhes e evidências estão na [Matriz de rastreabilidade](docs/TRACEABILITY_MATRIX.md) e no [Relatório de QA](docs/QA_REPORT.md).

| Área da navegação | Recursos disponíveis | Situação documentada |
| --- | --- | --- |
| **Visão geral** | Indicadores e gráficos do dashboard calculados a partir da base demonstrativa. | Parcial; nem todos os indicadores do escopo original estão cobertos. |
| **Leads** | Cadastro, edição, conversão, origem, Lead Scoring determinístico, importação CSV e exportação. | Implementado nos fluxos cobertos. |
| **Contatos** | Cadastro, edição, arquivamento e relacionamentos com empresas e atividades. | Implementado nos fluxos cobertos. |
| **Empresas** | Cadastro e edição de empresas e relacionamento com carteira e Customer Success. | Implementado nos fluxos cobertos. |
| **Oportunidades** | Criação, atribuição, etapas, motivos de perda e histórico de reabertura. | Implementado; indicadores e drill-down de vendas cobrem um subconjunto documentado. |
| **Pipeline** | Visualização Kanban e movimentação de oportunidades com validação de perda. | Implementado nos fluxos cobertos. |
| **Customer Success** | Carteira, Customer 360, Health Score demonstrativo, contratos, pedidos, onboarding e renovação. | Parcial; os cálculos e fluxos disponíveis não equivalem a todos os requisitos de retenção histórica. |
| **Atividades** | Tarefas, follow-ups e transições de status relacionadas aos registros. | Implementado nos fluxos cobertos. |
| **Atendimento** | Chamados, primeira resposta, pausa, retomada e resolução. | Implementado com política local de SLA; cobertura histórica e cross-browser incompletas. |
| **Campanhas** | Cadastro, edição, arquivamento, custos e atribuição single-touch; público de segmento materializado por ação explícita. | Implementado nos fluxos existentes; relatórios de campanha são parciais. |
| **Inteligência** | Segmentos dinâmicos, RFM e Curva ABC baseados nos dados locais. | Implementado; não substitui uma central completa de BI. |
| **Insights** | Recomendações determinísticas com evidências locais e criação confirmada de tarefas nos casos disponíveis. | Parcial; nem todas as regras originalmente solicitadas estão cobertas. |
| **Relatórios** | Relatórios locais de vendas, aquisição, campanhas, atendimento e governança; exportação e alguns drill-downs. | Parcial; filtros, comparações e drill-down não abrangem todos os indicadores e domínios. |
| **Automações** | Regras de domínio e temporais, condições tipadas AND/OR, simulação, execução manual e por evento, histórico e seis ações locais. | Funcional para o escopo da Sprint 02. |
| **Auditoria** | Eventos de domínio e registros locais com ator demonstrativo e snapshots; consulta e filtros. | Auditoria transversal da Sprint 01 validada funcionalmente; não oferece imutabilidade de produção. |
| **Notificações** | Central persistente, filtros, contador e leitura individual ou coletiva. | Implementado para notificações locais disponíveis; não envia push ou mensagens externas. |
| **Qualidade de dados** | Indicadores de qualidade, duplicidades, mesclagem controlada e importação CSV para Leads, Contatos e Empresas. | Implementado nos fluxos cobertos; importação não atualiza silenciosamente registros existentes. |
| **Busca global** | Pesquisa normalizada por acentos e caixa, agrupamento e navegação para registros suportados. | Parcial; abertura direta não é uniforme para todas as entidades e estados de tela. |
| **Demonstração guiada** | Seis jornadas com avançar, voltar, reiniciar, sair e navegação aos módulos reais. | Implementado; validação de todos os pares perfil/jornada e acessibilidade do overlay permanece pendente. |
| **Configurações** | Perfil demonstrativo, tema, preferência de idioma, backup, restauração e reset confirmado da demonstração. | Parcial; várias configurações de negócio centralizadas ainda não estão disponíveis. |

### Recursos em evolução

- Business Intelligence e insights completos.
- Ampliação dos relatórios, filtros e drill-down.
- Tradução integral para português, inglês e espanhol.
- Cobertura completa dos temas em todos os módulos.
- Configurações administrativas e de negócio.
- Auditoria geral de UX, responsividade e acessibilidade.
- Validação cross-browser.
- Validação do Firefox.
- Lighthouse e análise aprofundada de performance.
- Refinamentos de Design System e tipografia.

A preferência de idioma está disponível, mas não equivale à interface traduzida integralmente.

Veja o [Roadmap](docs/ROADMAP.md) e os [Bloqueadores de release](docs/RELEASE_BLOCKERS.md).

---

## Áreas da navegação

Os nomes abaixo correspondem à navegação real.

**Demonstração guiada** e **Configurações** ficam na parte inferior da barra lateral; as demais áreas são agrupadas em Workspace, Relacionamento e Análise.

| Área | Finalidade |
| --- | --- |
| Visão geral | Consultar um resumo operacional do CRM. |
| Leads | Acompanhar aquisição, qualificação e conversão de potenciais clientes. |
| Contatos | Manter pessoas associadas a empresas e ao relacionamento comercial. |
| Empresas | Consultar contas e seus dados de relacionamento. |
| Oportunidades | Gerenciar negócios e seus valores, responsáveis e etapas. |
| Pipeline | Visualizar e movimentar oportunidades por etapa. |
| Customer Success | Consultar carteira, Customer 360, contratos e pedidos relacionados. |
| Atividades | Registrar e acompanhar tarefas e follow-ups. |
| Atendimento | Acompanhar chamados e prazos demonstrativos de SLA. |
| Campanhas | Registrar campanhas e consultar resultados de atribuição local. |
| Inteligência | Explorar segmentação, RFM e Curva ABC. |
| Insights | Consultar sinais determinísticos calculados a partir da base. |
| Relatórios | Consultar relatórios e exportações implementados. |
| Automações | Configurar regras locais e consultar suas execuções. |
| Auditoria | Consultar eventos e alterações registrados localmente, conforme permissão demonstrativa. |
| Notificações | Consultar alertas locais gerados pelo CRM. |
| Qualidade de dados | Revisar inconsistências, importar CSV e mesclar duplicidades de forma controlada. |
| Demonstração guiada | Percorrer seis jornadas de apresentação. |
| Configurações | Ajustar preferências, fazer backup, restaurar dados e restaurar a demonstração. |

---

## Jornada de relacionamento

O produto conecta áreas ao longo desta jornada conceitual.

As etapas não significam automação completa de todos os processos nem sincronização com sistemas externos.

```mermaid
flowchart LR
    A[Captação] --> B[Qualificação]
    B --> C[Negociação]
    C --> D[Conversão]
    D --> E[Onboarding]
    E --> F[Atendimento]
    F --> G[Retenção]
    G --> H[Expansão]
```

---

## Perfis demonstrativos e autorização

O TP CRM apresenta seis perfis.

A [Matriz de permissões](docs/PERMISSIONS_MATRIX.md) é a referência detalhada de áreas acessíveis e operações especiais.

| Perfil | Responsabilidade demonstrativa | Permissões principais |
| --- | --- | --- |
| Administrador | Administrar o ambiente demonstrativo. | Acesso às áreas operacionais e configurações; automações, política de SLA, importação, mesclagem, backup, restauração, reset e auditoria conforme a matriz. |
| Gestor comercial | Acompanhar a operação comercial. | Áreas de vendas, atividades, campanhas, inteligência, insights, relatórios e notificações; exportação dos dados acessíveis. |
| Analista de CRM | Analisar e governar dados e processos do CRM. | Core, campanhas, inteligência, insights, relatórios, qualidade, notificações e auditoria; importação, mesclagem e exportação conforme a matriz. |
| Consultor comercial | Trabalhar registros de prospecção e oportunidades. | Visão geral, leads, contatos, oportunidades, pipeline, atividades e notificações. |
| Analista de Customer Success | Acompanhar carteira e relacionamento pós-venda. | Visão geral, contatos, empresas, Customer Success, atividades, atendimento, inteligência, insights, relatórios e notificações. |
| Analista de atendimento | Registrar e acompanhar atendimento ao cliente. | Visão geral, contatos, atividades, atendimento e notificações. |

O controle é RBAC demonstrativo executado no navegador, com negação por padrão nos serviços protegidos.

Não é autenticação de servidor nem uma fronteira real de segurança; o visitante controla o navegador e pode alterar código, sessão e IndexedDB.

---

## Indicadores e regras de cálculo

Os indicadores disponíveis são calculados sobre registros locais.

Dados insuficientes não devem ser interpretados como resultado zero quando o cálculo é indefinido.

As definições, fontes, períodos e denominadores estão no [Dicionário de indicadores](docs/KPI_DICTIONARY.md) e nas [Regras de negócio](docs/BUSINESS_RULES.md).

| Indicador | Para que serve | Limite documentado |
| --- | --- | --- |
| Win rate | Comparar ganhos e perdas entre oportunidades encerradas. | Os relatórios usam a data de criação, pois não há data de fechamento no modelo documentado. |
| Pipeline aberto | Somar valores de oportunidades fora de Ganha/Perdida. | Representa o valor comercial das oportunidades em aberto, não receita financeira realizada. |
| Forecast ponderado | Aplicar pesos demonstrativos ao valor em aberto por etapa. | Não é previsão estatística; pesos estão documentados nas regras. |
| Ticket médio ganho | Relacionar o valor de oportunidades ganhas à quantidade de negócios ganhos no período. | Usa as oportunidades na janela definida. |
| Motivos de perda | Agrupar razões informadas ao marcar oportunidade como perdida. | Registros antigos sem motivo permanecem identificados como legados. |
| Lead Score | Priorizar leads por fatores determinísticos de perfil, interesse, engajamento, recência e completude. | Não usa inteligência artificial generativa. |
| Health Score | Sinalizar a condição demonstrativa do relacionamento com a conta. | Cálculo local; não constitui previsão de churn. |
| NPS e CSAT | Resumir respostas de satisfação registradas. | Dados insuficientes permanecem sem valor calculado. |
| Churn | Consultar indicadores calculados a partir de contratos e cancelamentos disponíveis. | Não há histórico completo para uma série real de retenção. |
| CPL, CPA e ROAS | Comparar custo e receita comercial atribuída a campanhas. | Atribuição single-touch; quando o denominador necessário é zero ou insuficiente, o cálculo permanece indefinido. |
| RFM | Segmentar clientes por recência, frequência e valor de pedidos concluídos. | Critérios e período estão documentados; base pequena e empates recebem tratamento determinístico. |
| Curva ABC | Observar concentração acumulada da receita histórica dos clientes. | O cliente que cruza um limite permanece na classe em que entrou. |
| SLA | Acompanhar prazo, risco e estado dos chamados. | Há política por horas corridas e modalidade comercial demonstrativa configurável. |
| Qualidade de dados | Acompanhar completude, unicidade, validade, consistência e atualização. | Denominadores e exclusões estão definidos no dicionário. |

---

## Automações, notificações e auditoria

O motor local segue o fluxo:

**Gatilho → Condição → Ação → Resultado → Auditoria**

```mermaid
flowchart LR
    A[Gatilho] --> B[Condição]
    B --> C[Ação]
    C --> D[Resultado]
    D --> E[Auditoria]
```

Regras podem ser criadas, editadas, duplicadas, ativadas, desativadas e arquivadas.

A configuração escolhe campos compatíveis com a entidade e o gatilho, operadores adequados ao tipo de dado e combinação AND/OR. Valores cadastrados não são executados como código.

A simulação mostra o alvo, as ações e a autorização prevista sem gravar efeitos de negócio.

A execução manual respeita o perfil ativo e a execução por evento respeita o ator associado.

O histórico distingue sucesso, falha e ações aplicadas.

### Gatilhos disponíveis

O catálogo inclui gatilhos relacionados a:

- Criação de lead.
- Qualificação.
- Conversão.
- Alteração de Lead Score.
- Criação de oportunidade.
- Alteração de etapa.
- Proposta.
- Oportunidade ganha.
- Oportunidade perdida.
- Oportunidade estagnada.
- Atividade vencida.
- SLA.
- Health Score.
- Risco de cliente.
- Renovação de contrato.
- Ausência de interação.

### Regras demonstrativas

| Regra | Finalidade |
| --- | --- |
| Primeiro contato | Criar atividade de acompanhamento de novos leads. |
| Lead prioritário | Notificar o responsável sobre leads classificados como prioritários. |
| Acompanhamento de proposta | Criar follow-up relacionado à etapa de proposta. |
| Oportunidade estagnada | Identificar oportunidades sem avanço no período definido. |
| Onboarding após venda | Criar atividades relacionadas ao início do relacionamento pós-venda. |
| Retenção | Gerar atividades de acompanhamento de clientes em risco. |
| Renovação | Identificar contratos próximos do vencimento. |
| SLA em risco | Gerar notificações relacionadas a chamados próximos do prazo. |
| Escalonamento | Registrar escalonamento demonstrativo diante de violações de SLA. |

### Ações disponíveis

- Criar atividade.
- Gerar notificação.
- Adicionar tag.
- Atribuir responsável.
- Alterar campos permitidos.
- Registrar escalonamento local.

Atividades genéricas configuradas como follow-up, onboarding ou retenção reutilizam a mesma ação de criação.

Gatilhos, operadores, campos editáveis, limiares e tentativas estão detalhados nas [Regras de negócio](docs/BUSINESS_RULES.md).

### Execução temporal

As automações temporais são avaliadas ao abrir a aplicação e a cada minuto enquanto ela permanece aberta.

O principal temporal local é `Sistema TP CRM` e só pode criar atividades e notificações para os gatilhos temporais permitidos; não recebe privilégios administrativos.

As ações de automação persistem em transação IndexedDB, usam identificadores por regra/evento, permitem até três tentativas após falha e limitam encadeamento a três níveis.

A Sprint 02 validou o motor de automações nos fluxos cobertos pelos testes unitários, de integração e Chromium. WebKit desktop e Chromium mobile emulado passaram smoke tests, sem representar cobertura funcional completa.

Firefox ainda não inicia no ambiente de testes documentado.

Não há servidor em segundo plano e nenhuma tarefa, notificação, e-mail ou mensagem é enviada com o navegador fechado.

Notificações são persistidas localmente.

A auditoria é um histórico local demonstrativo, mutável e sem garantias de imutabilidade ou não repúdio equivalentes a um sistema de produção.

---

## Qualidade e governança de dados

- Validação local de campos e relacionamentos nos fluxos suportados.
- Indicadores explicados de qualidade cadastral e ocorrências que podem ser abertas para correção.
- Detecção de duplicidades confirmadas e suspeitas, sem mesclagem automática.
- Mesclagem controlada com seleção do registro principal, escolha de campos, preservação de relacionamentos suportados e trilha de auditoria transacional.
- Importação CSV para Leads, Contatos e Empresas, com mapeamento, prévia, validação e confirmação.
- Registros duplicados são ignorados.
- Registros inválidos são rejeitados.
- Registros existentes não são atualizados silenciosamente.
- Exportação CSV protege valores contra interpretação como fórmula.
- Eventos de domínio e auditoria são gravados nas operações instrumentadas.
- Testes de falha confirmam rollback nos caminhos cobertos.

A [Matriz de cobertura de auditoria](docs/AUDIT_COVERAGE_MATRIX.md) lista o escopo das operações e evidências existentes.

---

## Arquitetura e tecnologias

A aplicação é uma SPA React/TypeScript servida pelo Vite.

Componentes React apresentam os módulos; serviços TypeScript concentram cálculos e mutações de domínio; Dexie.js organiza o acesso ao IndexedDB.

A política demonstrativa centralizada de autorização é reutilizada pelos serviços e pela navegação.

Eventos, auditoria e execuções locais alimentam workflows e notificações.

Os gráficos usam Recharts, com o módulo principal de gráficos carregado sob demanda.

```mermaid
flowchart TD
    UI[Interface React] --> S[Serviços e regras TypeScript]
    UI --> P[Política RBAC demonstrativa]
    S --> P
    S --> DB[Dexie.js / IndexedDB]
    S --> EV[Eventos de domínio]
    EV --> AU[Auditoria local]
    EV --> WF[Motor de workflows local]
    WF --> N[Notificações e atividades locais]
    ANA[Cálculos e relatórios] --> DB
```

### Tecnologias utilizadas

| Tecnologia | Finalidade |
| --- | --- |
| React e React DOM | Componentes e interface da aplicação. |
| TypeScript | Tipagem da interface, serviços e regras locais. |
| Vite | Servidor de desenvolvimento, build estático e preview. |
| CSS | Estilização, temas, tipografia e responsividade. |
| Dexie.js e dexie-react-hooks | Persistência IndexedDB e consultas reativas. |
| IndexedDB | Armazenamento principal dos dados locais. |
| LocalStorage | Persistência de preferências. |
| SessionStorage | Armazenamento da sessão demonstrativa. |
| Lucide React | Ícones vetoriais inline. |
| Recharts | Gráficos da aplicação, com carregamento lazy do módulo de gráficos. |
| Vitest e fake-indexeddb | Testes de unidade, integração e IndexedDB isolado em testes. |
| Playwright | Testes end-to-end e projetos de navegador configurados. |
| ESLint | Verificações estáticas de código. |
| Git | Versionamento e histórico de desenvolvimento. |
| GitHub | Hospedagem e gerenciamento do código-fonte. |
| GitHub Actions | Automação de verificações, build e publicação estática. |
| GitHub Pages | Hospedagem da aplicação web. |

### Estrutura do repositório

```text
tp-crm/
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── docs/
│   ├── evidence/
│   ├── ARCHITECTURE.md
│   ├── BUSINESS_RULES.md
│   ├── DATA_MODEL.md
│   ├── KPI_DICTIONARY.md
│   ├── QA_REPORT.md
│   └── ... documentação de produto, testes e release
│
├── e2e/
│
├── public/
│   └── reference-dashboard.svg
│
├── src/
│   ├── __tests__/
│   ├── App.tsx
│   ├── ... módulos React
│   ├── ... serviços e regras de negócio TypeScript
│   └── style.css
│
├── .gitignore
├── .nvmrc
├── CHANGELOG.md
├── IMPLEMENTATION_STATUS.md
├── LICENSE
├── README.md
├── THIRD_PARTY_NOTICES.md
├── package.json
├── package-lock.json
├── playwright.config.ts
├── vite.config.ts
└── vitest.config.ts
```

| Caminho | Responsabilidade |
| --- | --- |
| `src/` | Aplicação React, módulos, serviços de domínio e persistência. |
| `src/__tests__/` | Testes unitários e de integração. |
| `e2e/` | Cenários end-to-end e smoke de navegador. |
| `public/` | Recursos estáticos; o SVG de referência é conceitual e não substitui a interface. |
| `docs/` | Requisitos, regras, arquitetura, QA, release e evidências. |
| `.github/workflows/` | Workflow versionado para verificar e publicar no GitHub Pages. |
| `dist/` | Saída gerada pelo build; não é fonte do projeto. |

As pastas `node_modules/` e `dist/` são geradas durante a instalação e compilação e não devem ser adicionadas ao versionamento do código-fonte.

---

## Modelo e persistência

O IndexedDB local, acessado por Dexie, utiliza o banco `tp-crm-local` no schema versão 6.

As entidades documentadas incluem:

- Leads.
- Contatos.
- Empresas.
- Oportunidades.
- Atividades.
- Chamados.
- Customer Success.
- Contratos.
- Pedidos.
- Campanhas.
- Segmentos.
- Eventos.
- Auditoria.
- Automações.
- Notificações.

IDs e referências relacionam os registros; transações são usadas nos fluxos multi-store documentados.

Migrações v4/v5 para v6 preservam dados anteriores nos testes de fixture.

O seed fictício inicial é carregado sem substituir registros de visitante já persistidos.

Consulte:

- [Modelo de dados](docs/DATA_MODEL.md).
- [Dicionário de dados](docs/DATA_DICTIONARY.md).
- [Arquitetura](docs/ARCHITECTURE.md).

Esses documentos apresentam o inventário completo e os limites de integridade.

### Armazenamento local

O IndexedDB persiste após recarregar a mesma origem e perfil de navegador.

Preferências de tema e idioma usam LocalStorage; a sessão demonstrativa usa SessionStorage.

Esses mecanismos não sincronizam dados entre navegadores ou dispositivos.

Os dados podem ser perdidos quando o visitante:

- Limpa o armazenamento do site.
- Utiliza uma sessão privada ou anônima.
- Troca de navegador.
- Troca de dispositivo.
- Acessa a aplicação por outra origem ou domínio.

Sessões privadas podem descartar armazenamento ao fechar e possuem limites próprios.

Faça backup local quando necessário.

---

## Backup e restauração

A tela de Configurações oferece exportação de JSON versionado e restauração após validação e confirmação.

A validação verifica:

- Versão.
- Tabelas.
- Identificadores.
- Referências conhecidas.
- Estrutura dos registros.

As gravações de IndexedDB são transacionais nos caminhos documentados.

A restauração do seed também exige confirmação e substitui intencionalmente os registros e o histórico demonstrativo do CRM.

Preferências visuais ficam fora do backup.

IndexedDB e LocalStorage não oferecem uma transação conjunta; o reset usa compensação das preferências conhecidas, mas uma falha persistente no LocalStorage não pode ser tratada como rollback distribuído.

Consulte as [Limitações de segurança e privacidade](docs/SECURITY_LIMITATIONS.md) e as [Regras de negócio](docs/BUSINESS_RULES.md).

---

## Privacidade e limitações

- Use somente os dados fictícios do projeto; não insira dados pessoais, empresariais, financeiros, de saúde ou informações confidenciais reais.
- O armazenamento principal é local, sem sincronização obrigatória em nuvem, backend, cadastro real de usuário ou login de servidor.
- Uma busca estática no código do aplicativo não encontrou chamadas explícitas a `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` ou `sendBeacon`.
- Essa busca não é uma garantia universal sobre o navegador, dependências futuras ou ferramentas de desenvolvimento.
- Os badges Shields.io do README são imagens externas carregadas pelo visualizador Markdown; não fazem parte do runtime do CRM.
- A autorização, autenticação e sessão demonstrativas são executadas no cliente e podem ser alteradas por quem controla o navegador.
- O projeto não é adequado para proteger dados confidenciais.
- A auditoria local é mutável e não oferece garantia de imutabilidade.
- As automações temporais dependem da aplicação aberta, em uso ou de sua abertura; não executam em servidor com o navegador fechado.
- O armazenamento tem limites próprios do navegador e pode ser apagado pelo usuário.
- Backup é responsabilidade do visitante.
- O comportamento pode variar por navegador.
- Firefox ainda está bloqueado durante a inicialização Playwright com `Could not find profile folder`; não está validado.
- Os smoke tests de WebKit e Chromium mobile registrados não equivalem a uma matriz funcional completa.
- O aviso de bundle acima de 500 kB permanece pendente de análise de performance.
- Não há resultado Lighthouse documentado.
- A acessibilidade, contraste, responsividade completa e compatibilidade de todos os idiomas e temas permanecem em validação.
- A auditoria tipográfica documentou overflow horizontal no Dashboard em larguras de 320–390 px, ainda sujeito a correções e novas verificações.

Mais detalhes:

- [Limitações de segurança](docs/SECURITY_LIMITATIONS.md).
- [Bloqueadores de release](docs/RELEASE_BLOCKERS.md).
- [Status de implementação](IMPLEMENTATION_STATUS.md).

---

## Interface, idiomas e acessibilidade

### Design System

O Design System existente utiliza tokens CSS de cores, espaçamento e tipografia, cabeçalho compartilhado de módulo, tabelas, formulários, modais e estados de interação.

A auditoria tipográfica registrou a escala, semântica HTML, títulos e limites de verificação no documento [Design System](docs/DESIGN_SYSTEM.md).

Ela não concluiu a auditoria semântica de todas as listas, contraste, leitor de tela, zoom de 200% ou todas as rotas.

### Interface e experiência do usuário

Entre as decisões e recursos existentes estão:

- Interface organizada por módulos.
- Navegação lateral.
- Componentes compartilhados.
- Hierarquia visual.
- Indicadores e gráficos.
- Tabelas para consulta de registros.
- Formulários de cadastro e edição.
- Confirmação de operações destrutivas.
- Feedback de operações.
- Estados de erro.
- Preferências visuais.
- Demonstração guiada.
- Busca global.

O projeto considera princípios de UX Engineering, consistência visual, clareza das informações e redução de fricção durante a navegação.

A revisão completa de todas as telas permanece no roadmap de desenvolvimento.

### Idiomas

Há preferências selecionáveis para:

- Português — Brasil (`pt-BR`).
- English (`en`).
- Español (`es`).

As preferências são persistidas no navegador.

A tradução integral e a validação de layout com textos traduzidos ainda não estão concluídas.

### Temas

A aplicação oferece:

- Tema claro.
- Tema escuro.
- Preferência do sistema.

O tema escuro ainda não cobre uniformemente todas as superfícies.

### Acessibilidade

WCAG 2.2 AA é uma referência para a validação, não uma certificação ou declaração de conformidade.

Há suporte existente a:

- Labels associados a campos.
- Nomes acessíveis para controles de ícone.
- Foco visível.
- Algumas interações por teclado.
- Elementos HTML semânticos.
- Estrutura de títulos.
- Feedback de interação.

A cobertura completa de acessibilidade e responsividade segue pendente.

---

## Desenvolvimento local

### Pré-requisitos

- Node.js 22, indicado por `.nvmrc`.
- npm, usando `package-lock.json` para instalação reproduzível.
- Navegador moderno para desenvolvimento.
- Git para clonar e versionar o projeto.

Playwright requer os navegadores e dependências correspondentes para executar cada projeto configurado.

O projeto Firefox está presente, mas sua inicialização está bloqueada no ambiente documentado.

O campo `private: true` no `package.json` evita a publicação acidental como pacote npm; ele não impede a disponibilização pública do código em um repositório GitHub.

### 1. Clone o repositório

```bash
git clone https://github.com/thiago-pereira79/tp-crm.git
```

### 2. Acesse a pasta do projeto

```bash
cd tp-crm
```

### 3. Instale as dependências

```bash
npm ci
```

### 4. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

### 5. Abra no navegador

O Vite informa no terminal o endereço e a porta efetivamente disponíveis.

Não há uma porta de desenvolvimento fixa documentada para uso manual.

### Build de produção

Para compilar a aplicação:

```bash
npm run build
```

Para visualizar localmente o build:

```bash
npm run preview
```

O build estático é gravado em `dist/`.

### Scripts disponíveis

| Comando | Finalidade |
| --- | --- |
| `npm ci` | Instalar as dependências exatas do lockfile. |
| `npm run dev` | Iniciar o servidor local Vite. |
| `npm run typecheck` | Verificar tipos TypeScript sem gerar build. |
| `npm run lint` | Executar ESLint no projeto. |
| `npm run test` | Executar a suíte Vitest uma vez. |
| `npm run test:e2e` | Executar a configuração Playwright completa. |
| `npm run build` | Executar `tsc -b` e gerar o build Vite de produção. |
| `npm run preview` | Servir localmente o build de `dist/` para inspeção. |
| `npm audit --audit-level=low` | Consultar avisos de vulnerabilidade reportados pelo npm para a árvore de dependências. |

---

## Testes e qualidade

Vitest cobre:

- Regras de negócio.
- Autorização demonstrativa.
- Mutações.
- Snapshots de auditoria.
- Migrações.
- Importação CSV.
- Mesclagem de registros.
- Automações.
- SLA.
- Persistência em IndexedDB de teste.
- Idempotência.
- Tratamento de falhas.
- Rollback.

Playwright cobre fluxos reais da interface em Chromium e possui testes configurados para Firefox, WebKit desktop e Chromium mobile emulado.

### Resultados do checkpoint da Sprint 02

| Verificação | Resultado |
| --- | --- |
| Vitest | 103/103 aprovados |
| Playwright — Chromium | 22/22 aprovados |
| Playwright — suíte completa | 24/25 aprovados |
| WebKit desktop | Smoke test aprovado |
| Chromium mobile emulado | Smoke test aprovado |
| Firefox | Bloqueado durante a inicialização |
| Typecheck | Aprovado |
| ESLint | Aprovado |
| Build de produção | Aprovado |
| `git diff --check` | Aprovado |
| npm audit | Zero vulnerabilidades reportadas |

O único teste reprovado da suíte completa Playwright ocorreu durante a inicialização do Firefox, antes de a aplicação abrir, com o erro:

```text
Could not find profile folder
```

WebKit desktop e Chromium mobile tiveram smoke tests aprovados.

Esses resultados não representam cobertura percentual do código nem validação completa de todos os navegadores.

### Executar os testes

Testes unitários e de integração:

```bash
npm run test
```

Testes end-to-end:

```bash
npm run test:e2e
```

Executar exclusivamente o projeto Chromium:

```bash
npx playwright test --project=chromium
```

Verificação de tipos:

```bash
npm run typecheck
```

Análise estática:

```bash
npm run lint
```

Auditoria de dependências:

```bash
npm audit --audit-level=low
```

Consulte o [Relatório de QA](docs/QA_REPORT.md) para comandos, resultados, evidências e ressalvas por etapa.

Os resultados apresentados correspondem ao checkpoint documentado e poderão mudar conforme novas atualizações do projeto.

---

## Performance

Entre os mecanismos existentes estão:

- Build otimizado pelo Vite.
- Carregamento sob demanda do módulo de gráficos.
- Consultas reativas ao IndexedDB.
- Componentes e serviços compartilhados.
- Separação de responsabilidades entre interface e regras de negócio.
- Persistência local sem dependência obrigatória de um servidor remoto.

### Métricas do build

O build documentado na Sprint 02 transformou 2.208 módulos e apresentou os seguintes resultados:

| Bundle | Minificado | Gzip |
| --- | --- | --- |
| Principal | 519,90 kB | 148,99 kB |
| Gráficos — lazy loading | 409,71 kB | 116,99 kB |

O aviso do chunk principal acima de 500 kB permanece registrado para a etapa de performance.

As métricas representam um checkpoint de compilação, não medições completas de velocidade de carregamento ou experiência real dos visitantes.

Não há resultados Lighthouse documentados neste momento.

A análise aprofundada de performance, otimização de bundles e carregamento de módulos permanece no roadmap.

---

## Dependências e licenças de terceiros

O código original do TP CRM está sob MIT.

Dependências e recursos de terceiros não recebem automaticamente essa licença.

As licenças declaradas no lockfile incluem:

- MIT.
- Apache-2.0.
- ISC.
- BSD-2-Clause.
- BSD-3-Clause.
- BlueOak-1.0.0.
- MPL-2.0.
- Uma combinação `MIT AND ISC AND BSD-3-Clause`.

Não há fontes ou imagens raster de terceiros empacotadas em `src/` ou `public/` segundo o inventário documentado.

Lucide React fornece ícones SVG inline.

O aviso de terceiros lista as dependências diretas e suas licenças declaradas, bem como a situação do recurso SVG de referência.

Consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) e mantenha os avisos das distribuições originais.

A lista de identificadores do lockfile é um inventário de metadados, não uma conclusão jurídica de compatibilidade de todas as combinações de licença.

---

## Publicação

O TP CRM está publicado no **GitHub Pages**.

| Informação | Endereço |
| --- | --- |
| Aplicação | [thiago-pereira79.github.io/tp-crm](https://thiago-pereira79.github.io/tp-crm/) |
| Código-fonte | [github.com/thiago-pereira79/tp-crm](https://github.com/thiago-pereira79/tp-crm) |
| GitHub Actions | [Acompanhar workflows](https://github.com/thiago-pereira79/tp-crm/actions) |

### Configuração de publicação

```text
Framework: React
Build Tool: Vite
Build Command: npm run build
Output Directory: dist
Hosting: GitHub Pages
Deployment: GitHub Actions
Base Path: ./
```

O Vite gera os arquivos estáticos em `dist/`, e o workflow `.github/workflows/deploy.yml` verifica instalação, lint, typecheck, testes unitários e build antes do job de publicação.

A configuração utiliza assets relativos e roteamento por módulos no App Shell.

A aplicação não exige um backend remoto para executar suas funcionalidades demonstrativas.

A publicação online não representa a conclusão de todos os requisitos do projeto.

Validações adicionais de compatibilidade, deep links, responsividade, acessibilidade e performance permanecem no roadmap.

Consulte as [Instruções de implantação](docs/DEPLOYMENT.md).

### Atualizações contínuas

O projeto permanece em desenvolvimento após sua primeira publicação.

As próximas etapas incluem correções, melhorias funcionais, refinamentos de interface, ampliação dos indicadores, acessibilidade, internacionalização e otimização de desempenho.

As atualizações integradas à branch principal podem acionar novas publicações por meio do workflow do GitHub Actions.

O objetivo é evoluir o produto incrementalmente, preservando seu endereço público e histórico de desenvolvimento.

---

## Roadmap

O TP CRM segue um processo de desenvolvimento contínuo.

A disponibilização pública permite apresentar as funcionalidades existentes enquanto os requisitos restantes são implementados, testados e documentados.

| Etapa | Situação |
| --- | --- |
| Fundação e arquitetura da aplicação | Implementada |
| Gestão de leads, contatos e empresas | Implementada nos fluxos cobertos |
| Oportunidades e pipeline comercial | Implementada nos fluxos cobertos |
| Customer Success e atendimento | Parcialmente consolidada |
| Marketing e inteligência | Parcialmente consolidada |
| Auditoria transversal e autorização | Encerrada funcionalmente |
| Automações e workflows | Encerrada funcionalmente |
| Business Intelligence e insights | Em evolução |
| Busca global e governança | Em evolução |
| Configurações e backup | Em evolução |
| Internacionalização completa | Pendente de conclusão |
| Design System, tipografia e temas | Em evolução |
| Demonstração guiada | Implementada, com validações pendentes |
| UX/UI e responsividade | Em evolução |
| Acessibilidade | Pendente de validação completa |
| Compatibilidade cross-browser | Em evolução |
| Performance e otimização | Pendente de conclusão |
| Primeira publicação no GitHub Pages | Realizada |
| Release estável 1.0 | Planejada |

Consulte o [Roadmap completo](docs/ROADMAP.md) e o [Status de implementação](IMPLEMENTATION_STATUS.md).

---

## Documentação do projeto

| Documento | Conteúdo |
| --- | --- |
| [Prompt mestre](docs/MASTER_PROMPT.md) | Requisitos originais disponíveis no repositório. |
| [Arquitetura](docs/ARCHITECTURE.md) | Organização e limites da aplicação. |
| [Modelo de dados](docs/DATA_MODEL.md) | Entidades, relações e persistência. |
| [Dicionário de dados](docs/DATA_DICTIONARY.md) | Campos e conceitos de dados. |
| [Regras de negócio](docs/BUSINESS_RULES.md) | Fórmulas, condições e políticas implementadas. |
| [Dicionário de indicadores](docs/KPI_DICTIONARY.md) | Fórmulas, fontes e denominadores. |
| [Matriz de permissões](docs/PERMISSIONS_MATRIX.md) | Acesso dos seis perfis demonstrativos. |
| [Cobertura de auditoria](docs/AUDIT_COVERAGE_MATRIX.md) | Operações, eventos, trilha e evidências. |
| [Limitações de segurança](docs/SECURITY_LIMITATIONS.md) | Privacidade, autenticação e autorização locais. |
| [Design System](docs/DESIGN_SYSTEM.md) | Tokens, tipografia, semântica e pendências da auditoria visual. |
| [Plano de testes](docs/TEST_PLAN.md) | Cenários executados e ainda necessários. |
| [Relatório de QA](docs/QA_REPORT.md) | Resultados observados por sprint e ambiente. |
| [Rastreabilidade](docs/TRACEABILITY_MATRIX.md) | Requisitos, implementação e status. |
| [Checklist de release](docs/RELEASE_CHECKLIST.md) | Critérios e evidências de release. |
| [Bloqueadores de release](docs/RELEASE_BLOCKERS.md) | Bloqueios atuais registrados. |
| [Status de implementação](IMPLEMENTATION_STATUS.md) | Estado geral e pendências. |
| [Changelog](CHANGELOG.md) | Evolução registrada do produto. |
| [Case de portfólio](docs/PORTFOLIO_CASE_STUDY.md) | Contexto e competências demonstradas. |
| [Requisitos do produto](docs/PRODUCT_REQUIREMENTS.md) | Escopo e requisitos registrados. |
| [Jornadas de usuário](docs/USER_JOURNEYS.md) | Fluxos e jornadas do sistema. |
| [Notas da versão 1.0](docs/RELEASE_NOTES_1.0.md) | Estado e limites da preparação da futura versão estável. |
| [Roadmap](docs/ROADMAP.md) | Planejamento e evolução do projeto. |
| [Implantação](docs/DEPLOYMENT.md) | Estratégia e configuração de publicação no GitHub Pages. |
| [Evidências](docs/evidence/README.md) | Inventário de capturas e evidências locais. |
| [Licenças de terceiros](THIRD_PARTY_NOTICES.md) | Dependências, recursos e avisos de licenciamento. |

---

## Contribuições

O TP CRM é um projeto de código aberto disponibilizado sob a licença MIT.

Interessados podem propor melhorias por meio de fork, branch e pull request.

Para alterações relevantes:

- Documente o comportamento implementado.
- Preserve as funcionalidades existentes.
- Execute os testes pertinentes.
- Mantenha a consistência das regras de negócio.
- Respeite os avisos de copyright.
- Preserve as licenças de terceiros.

Não há política adicional de contribuição estabelecida neste momento.

---

## 📄 Licença

Este projeto está disponível sob a licença **MIT**.

Copyright © 2026 Thiago Pereira.

A licença permite a utilização, cópia, modificação e distribuição do software, inclusive para fins comerciais, desde que sejam preservados o aviso de copyright e os termos da licença.

O software é disponibilizado sem garantias, conforme as condições estabelecidas na licença MIT.

As bibliotecas, fontes, ícones e demais recursos de terceiros permanecem sujeitos às suas respectivas licenças.

Consulte o arquivo [LICENSE](./LICENSE) para conhecer os termos completos.

---

## 💻 Autor

**Thiago Pereira**

Projeto independente desenvolvido para explorar, na prática, a integração entre Customer Relationship Management, processos de negócio, inteligência de dados, desenvolvimento de software e UX Engineering.