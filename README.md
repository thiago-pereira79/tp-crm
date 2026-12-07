# TP CRM — Customer Relationship Management

[![Licença: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
![Status: em desenvolvimento](https://img.shields.io/badge/Status-Em%20desenvolvimento-orange)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=FFD62E)
![Persistência: IndexedDB](https://img.shields.io/badge/Database-IndexedDB-005571)
![Arquitetura: local-first](https://img.shields.io/badge/Architecture-Local--first-00A86B)
![Testes: Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)
![E2E: Playwright](https://img.shields.io/badge/E2E-Playwright-2EAD33?logo=playwright&logoColor=white)
![GitHub Pages: planejado](https://img.shields.io/badge/GitHub%20Pages-Publica%C3%A7%C3%A3o%20planejada-222222?logo=github&logoColor=white)

Uma aplicação demonstrativa de CRM B2B que conecta processos comerciais, Customer Success, atendimento e análise de dados em uma base local no navegador.

## Sobre o projeto

O TP CRM é um projeto independente de portfólio profissional, criado para explorar como um sistema de Customer Relationship Management pode apoiar o acompanhamento do relacionamento com clientes e a tomada de decisões operacionais. Reúne módulos de aquisição, vendas, atendimento, Customer Success, inteligência comercial e governança em uma aplicação web local-first.

O problema de negócio que orienta o projeto é a fragmentação das informações e dos processos de relacionamento: leads, contatos, oportunidades, atividades e histórico de atendimento precisam manter relações coerentes para que as equipes consigam acompanhar a jornada do cliente. O TP CRM demonstra essa conexão desde a estruturação dos registros até a consulta de indicadores e trilhas de auditoria.

O projeto relaciona análise de CRM com desenvolvimento de software. Seu foco profissional é exercitar, em um produto demonstrativo, conceitos de Customer Relationship Management, Customer Service, Customer Success, Customer Experience, processos de negócio, sistemas corporativos, gestão de dados, inteligência comercial, automação, engenharia de software e UX Engineering. Não representa experiência comercial, clientes ou resultados reais.

### Objetivos

- Centralizar informações demonstrativas de relacionamento.
- Organizar etapas comerciais e acompanhar oportunidades.
- Relacionar leads, contatos, empresas, atividades, atendimento e carteira.
- Aplicar regras de negócio explícitas e indicadores calculados a partir dos registros locais.
- Explorar campanhas, segmentação, Lead Scoring, RFM e Curva ABC.
- Automatizar tarefas demonstrativas durante o uso da aplicação.
- Identificar problemas cadastrais e demonstrar importação, exportação e governança.
- Aplicar rastreabilidade, autorização demonstrativa e práticas de desenvolvimento web.

Todos os registros incluídos no seed são fictícios. O projeto não é um serviço comercial de CRM.

## Acesso demonstrativo

O login não cria uma conta real. É possível escolher um dos seis perfis e entrar pelo botão **Explorar demonstração**. As credenciais públicas confirmadas no código são:

| Campo | Valor |
| --- | --- |
| E-mail | `demo@example.com` |
| Senha | `Demo@123` |

Não reutilize essa senha em outros serviços. Os perfis e suas permissões são simulações locais; consulte [Matriz de permissões](docs/PERMISSIONS_MATRIX.md).

**Demonstração online:** publicação planejada no GitHub Pages. Ainda não há endereço público; a publicação depende da configuração de um repositório remoto e de autorização. O workflow remoto não foi executado.

## Capturas da aplicação

As imagens abaixo são capturas reais de execuções locais documentadas no repositório. Os dados exibidos são demonstrativos.

O checkout não contém capturas verificadas para cada tela. Em particular, não há aqui uma série completa de evidências para Login, Pipeline, Leads, Customer 360, Customer Success, Relatórios, Automações e Qualidade de dados; a cobertura visual desses módulos fica pendente.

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

## Módulos e situação funcional

“Implementado” descreve recursos presentes e operacionais nos fluxos registrados, sem significar que todo o requisito de produto ou toda a matriz de validação esteja encerrada. A situação geral continua **em desenvolvimento**; detalhes e evidências estão na [matriz de rastreabilidade](docs/TRACEABILITY_MATRIX.md) e no [relatório de QA](docs/QA_REPORT.md).

| Área da navegação | Recursos disponíveis | Situação documentada |
| --- | --- | --- |
| **Visão geral** | Indicadores e gráficos do dashboard calculados a partir da base demonstrativa. | Parcial; nem todos os indicadores do escopo original estão cobertos. |
| **Leads** | Cadastro, edição, conversão, origem, Lead Scoring determinístico, importação CSV e exportação. | Implementado nos fluxos cobertos; auditoria integral por variante permanece limitada. |
| **Contatos** | Cadastro, edição, arquivamento e relacionamentos com empresas e atividades. | Implementado nos fluxos cobertos. |
| **Empresas** | Cadastro e edição de empresas e relacionamento com carteira e Customer Success. | Implementado nos fluxos cobertos. |
| **Oportunidades** | Criação, atribuição, etapas, motivos de perda e histórico de reabertura. | Implementado; indicadores e drill-down de vendas cobrem um subconjunto documentado. |
| **Pipeline** | Visualização Kanban e movimentação de oportunidades com validação de perda. | Implementado nos fluxos cobertos. |
| **Customer Success** | Carteira, Customer 360, Health Score demonstrativo, contratos, pedidos, onboarding e renovação. | Parcial; os cálculos e fluxos disponíveis não equivalem a todos os requisitos de retenção histórica. |
| **Atividades** | Tarefas, follow-ups e transições de status relacionadas aos registros. | Implementado nos fluxos cobertos. |
| **Atendimento** | Chamados, primeira resposta, pausa/retomada e resolução. | Implementado com política local de SLA; cobertura histórica e cross-browser incompletas. |
| **Campanhas** | Cadastro, edição, arquivamento, custos e atribuição single-touch; público de segmento materializado por ação explícita. | Implementado nos fluxos existentes; relatórios de campanha são parciais. |
| **Inteligência** | Segmentos dinâmicos, RFM e Curva ABC baseados nos dados locais. | Implementado; não substitui uma central completa de BI. |
| **Insights** | Recomendações determinísticas com evidências locais e criação confirmada de tarefas nos casos disponíveis. | Parcial; nem todas as regras originalmente solicitadas estão cobertas. |
| **Relatórios** | Relatórios locais de vendas, aquisição/campanhas, atendimento e governança; exportação e alguns drill-downs. | Parcial; filtros, comparações e drill-down não abrangem todos os indicadores/domínios. |
| **Automações** | Regras de domínio e temporais, condições tipadas AND/OR, simulação, execução manual e por evento, histórico e seis ações locais. | Funcional para o escopo da Sprint 02; Firefox permanece sem validação por bloqueio de inicialização externo. |
| **Auditoria** | Eventos de domínio e registros locais com ator demonstrativo e snapshots; consulta e filtros. | Auditoria transversal da Sprint 01 validada funcionalmente; não oferece imutabilidade de produção. |
| **Notificações** | Central persistente, filtros, contador e leitura individual/coletiva. | Implementado para notificações locais disponíveis; não envia push ou mensagens externas. |
| **Qualidade de dados** | Indicadores de qualidade, duplicidades, mesclagem controlada e importação CSV para Leads, Contatos e Empresas. | Implementado nos fluxos cobertos; importação não atualiza silenciosamente registros existentes. |
| **Busca global** | Pesquisa normalizada por acentos e caixa, agrupamento e navegação para registros suportados. | Parcial; abertura direta não é uniforme para todas as entidades e estados de tela. |
| **Demonstração guiada** | Seis jornadas com avançar, voltar, reiniciar, sair e navegação aos módulos reais. | Implementado; validação de todos os pares perfil/jornada e acessibilidade do overlay permanece pendente. |
| **Configurações** | Perfil demonstrativo, tema, preferência de idioma, backup/restauração e reset confirmado da demonstração. | Parcial; várias configurações de negócio centralizadas ainda não estão disponíveis. |

**Recursos parcialmente disponíveis ou pendentes:** tradução integral pt-BR/en/es; cobertura completa do tema em todos os módulos; auditoria total de UX, responsividade e acessibilidade; BI e insights completos; validação Firefox; Lighthouse e análise de performance aprofundada. A preferência de idioma está disponível, mas não equivale à interface traduzida integralmente. Veja o [roadmap](docs/ROADMAP.md) e os [bloqueadores de release](docs/RELEASE_BLOCKERS.md).

## Áreas da navegação

Os nomes abaixo correspondem à navegação real. **Demonstração guiada** e **Configurações** ficam na parte inferior da barra lateral; as demais áreas são agrupadas em Workspace, Relacionamento e Análise.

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
| Configurações | Ajustar preferências, fazer backup/restaurar e restaurar a demonstração. |

## Jornada de relacionamento

O produto conecta áreas ao longo desta jornada conceitual. As etapas não significam automação completa de todos os processos nem sincronização com sistemas externos.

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

## Perfis demonstrativos e autorização

O TP CRM apresenta seis perfis. A matriz de [permissões](docs/PERMISSIONS_MATRIX.md) é a referência detalhada de áreas acessíveis e operações especiais.

| Perfil | Responsabilidade demonstrativa | Permissões principais |
| --- | --- | --- |
| Administrador | Administrar o ambiente demonstrativo. | Acesso às áreas operacionais e configurações; automações, política de SLA, importação/mesclagem, backup, restauração, reset e auditoria conforme a matriz. |
| Gestor comercial | Acompanhar a operação comercial. | Áreas de vendas, atividades, campanhas, inteligência, insights, relatórios e notificações; exportação dos dados acessíveis. |
| Analista de CRM | Analisar e governar dados e processos do CRM. | Core, campanhas, inteligência, insights, relatórios, qualidade, notificações e auditoria; importação/mesclagem e exportação conforme a matriz. |
| Consultor comercial | Trabalhar registros de prospecção e oportunidades. | Visão geral, leads, contatos, oportunidades, pipeline, atividades e notificações. |
| Analista de Customer Success | Acompanhar carteira e relacionamento pós-venda. | Visão geral, contatos, empresas, Customer Success, atividades, atendimento, inteligência, insights, relatórios e notificações. |
| Analista de atendimento | Registrar e acompanhar atendimento ao cliente. | Visão geral, contatos, atividades, atendimento e notificações. |

O controle é RBAC demonstrativo executado no navegador, com negação por padrão nos serviços protegidos. Não é autenticação de servidor nem uma fronteira real de segurança; o visitante controla o navegador e pode alterar código, sessão e IndexedDB.

## Indicadores e regras de cálculo

Os indicadores disponíveis são calculados sobre registros locais; dados insuficientes não devem ser interpretados como resultado zero quando o cálculo é indefinido. As definições, fontes, períodos e denominadores estão no [Dicionário de indicadores](docs/KPI_DICTIONARY.md) e nas [Regras de negócio](docs/BUSINESS_RULES.md).

| Indicador | Para que serve | Limite documentado |
| --- | --- | --- |
| Conversão de oportunidades | Comparar ganhos e perdas entre oportunidades encerradas. | Os relatórios usam a data de criação, pois não há data de fechamento no modelo. |
| Pipeline aberto | Somar valores de oportunidades fora de Ganha/Perdida. | Receita é comercial contratada, não receita financeira reconhecida. |
| Forecast ponderado | Aplicar pesos demonstrativos ao valor em aberto por etapa. | Não é previsão estatística; pesos estão documentados nas regras. |
| Ticket médio ganho | Relacionar o valor de oportunidades ganhas à quantidade de negócios ganhos no período. | Usa as oportunidades na janela definida. |
| Motivos de perda | Agrupar razões informadas ao marcar oportunidade como perdida. | Registros antigos sem motivo permanecem identificados como legados. |
| Lead Score | Priorizar leads por fatores determinísticos de perfil, interesse, engajamento, recência e completude. | Não usa inteligência artificial generativa. |
| Health Score | Sinalizar a condição demonstrativa do relacionamento com a conta. | Cálculo local; não constitui previsão de churn. |
| NPS e CSAT | Resumir respostas de satisfação registradas. | Dados insuficientes permanecem sem valor calculado. |
| Churn | Consultar indicadores calculados a partir de contratos/cancelamentos disponíveis. | Não há histórico completo para uma série real de retenção. |
| CPL, CPA e ROAS | Comparar custo e receita comercial atribuída a campanhas. | Atribuição single-touch; sem gasto zero ou denominador suficiente, o valor é indefinido. |
| RFM | Segmentar clientes por recência, frequência e valor de pedidos concluídos. | Critérios e período estão documentados; base pequena e empates recebem tratamento determinístico. |
| Curva ABC | Observar concentração acumulada da receita histórica dos clientes. | O cliente que cruza um limite permanece na classe em que entrou. |
| SLA | Acompanhar prazo, risco e estado dos chamados. | Há política por horas corridas e modalidade comercial demonstrativa configurável. |
| Qualidade de dados | Acompanhar completude, unicidade, validade, consistência e atualização. | Denominadores e exclusões estão definidos no dicionário. |

## Automações, notificações e auditoria

O motor local segue o fluxo **Gatilho → Condição → Ação → Resultado → Auditoria**. Regras podem ser criadas, editadas, duplicadas, ativadas, desativadas e arquivadas. A configuração escolhe campos compatíveis com a entidade e o gatilho, operadores adequados ao tipo de dado e combinação AND/OR; valores cadastrados não são executados como código. A simulação mostra o alvo, as ações e a autorização prevista sem gravar efeitos de negócio. A execução manual respeita o perfil ativo e a execução por evento respeita o ator associado. O histórico distingue sucesso, falha e ações aplicadas.

O catálogo inclui gatilhos de lead (criação, qualificação, conversão, Lead Score), oportunidades (criação, etapa, proposta, ganho, perda e estagnação), atividade vencida, SLA, Health Score, risco de cliente, renovação e ausência de interação. As regras demonstrativas cobrem primeiro contato, lead prioritário, acompanhamento de proposta, oportunidade estagnada, onboarding após venda, retenção, renovação, risco de SLA e escalonamento. Atividades genéricas configuradas como follow-up, onboarding ou retenção reutilizam a mesma ação de criação. As ações disponíveis são criar atividade, gerar notificação, adicionar tag, atribuir responsável, alterar campos permitidos e registrar escalonamento local. Gatilhos, operadores, campos editáveis, limiares e tentativas estão detalhados em [Regras de negócio](docs/BUSINESS_RULES.md).

As automações temporais são avaliadas ao abrir a aplicação e a cada minuto enquanto ela permanece aberta. O principal temporal local é `Sistema TP CRM` e só pode criar atividades/notificações para os gatilhos temporais permitidos; não recebe privilégios administrativos. As ações de automação persistem em transação IndexedDB, usam identificadores por regra/evento, permitem até três tentativas após falha e limitam encadeamento a três níveis. A execução foi verificada em Chromium, WebKit desktop e Chromium mobile emulado; Firefox ainda não inicia neste ambiente. Não há servidor em segundo plano e nenhuma tarefa, notificação, e-mail ou mensagem é enviada com o navegador fechado. Notificações são persistidas localmente. A auditoria é um histórico local demonstrativo, mutável e sem garantias de imutabilidade ou não repúdio equivalentes a um sistema de produção.

## Qualidade e governança de dados

- Validação local de campos e relacionamentos nos fluxos suportados.
- Indicadores explicados de qualidade cadastral e ocorrências que podem ser abertas para correção.
- Detecção de duplicidades confirmadas e suspeitas, sem mesclagem automática.
- Mesclagem controlada com seleção do registro principal, escolha de campos, preservação de relacionamentos suportados e trilha de auditoria transacional.
- Importação CSV para Leads, Contatos e Empresas, com mapeamento, prévia, validação e confirmação. Duplicados são ignorados; registros inválidos são rejeitados; registros existentes não são atualizados silenciosamente.
- Exportação CSV protege valores contra interpretação como fórmula.
- Eventos de domínio e auditoria são gravados nas operações instrumentadas. Testes de falha confirmam rollback nos caminhos cobertos; a matriz lista o escopo exato.

## Arquitetura e tecnologias

A aplicação é uma SPA React/TypeScript servida pelo Vite. Componentes React apresentam os módulos; serviços TypeScript concentram cálculos e mutações de domínio; Dexie.js organiza o acesso ao IndexedDB; a política demonstrativa centralizada de autorização é reutilizada pelos serviços e pela navegação. Eventos, auditoria e execuções locais alimentam workflows e notificações. Os gráficos usam Recharts, com o módulo principal de gráficos carregado sob demanda.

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

| Tecnologia | Finalidade |
| --- | --- |
| React e React DOM | Componentes e interface da aplicação. |
| TypeScript | Tipagem da interface, serviços e regras locais. |
| Vite | Servidor de desenvolvimento, build estático e preview. |
| Dexie.js e dexie-react-hooks | Persistência IndexedDB e consultas reativas. |
| Lucide React | Ícones vetoriais inline. |
| Recharts | Gráficos da aplicação, com carregamento lazy do módulo de gráficos. |
| Vitest e fake-indexeddb | Testes de unidade/integração e IndexedDB isolado em testes. |
| Playwright | Testes end-to-end e projetos de navegador configurados. |
| ESLint | Verificações estáticas de código. |
| Git e GitHub Actions | Versionamento e workflow planejado de verificação/publicação estática. |

### Estrutura do repositório

```text
.
├── .github/workflows/deploy.yml
├── docs/
│   ├── evidence/
│   ├── ARCHITECTURE.md
│   ├── BUSINESS_RULES.md
│   ├── DATA_MODEL.md
│   ├── KPI_DICTIONARY.md
│   ├── QA_REPORT.md
│   └── ... documentação de produto, testes e release
├── e2e/
├── public/reference-dashboard.svg
├── src/
│   ├── __tests__/
│   ├── App.tsx e módulos React
│   ├── serviços e regras de negócio TypeScript
│   └── style.css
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
| `.github/workflows/` | Workflow versionado para verificar e publicar Pages após configuração no GitHub. |
| `dist/` | Saída gerada pelo build; não é fonte do projeto. |

### Modelo e persistência

O IndexedDB local, acessado por Dexie, utiliza o banco `tp-crm-local` no schema versão 6. As entidades documentadas incluem leads, contatos, empresas, oportunidades, atividades, chamados e entidades relacionadas a Customer Success, campanhas, segmentos, eventos, auditoria, automações e notificações. IDs e referências relacionam os registros; transações são usadas nos fluxos multi-store documentados. Migrações v4/v5 para v6 preservam dados anteriores nos testes de fixture. O seed fictício inicial é carregado sem substituir registros de visitante já persistidos.

Consulte [Modelo de dados](docs/DATA_MODEL.md), [Dicionário de dados](docs/DATA_DICTIONARY.md) e [Arquitetura](docs/ARCHITECTURE.md) para o inventário completo e os limites de integridade.

O IndexedDB persiste após recarregar a mesma origem e perfil de navegador. Preferências de tema/idioma usam LocalStorage; a sessão demonstrativa usa SessionStorage. Esses mecanismos não sincronizam dados entre navegadores ou dispositivos. Limpar os dados do navegador pode apagar a base; sessões privadas podem descartar armazenamento ao fechar e possuem limites próprios. Faça backup local quando necessário.

### Backup e restauração

Configurações oferece exportação de JSON versionado e restauração após validação e confirmação. A validação verifica versão, tabelas, identificadores e referências conhecidas; as gravações de IndexedDB são transacionais nos caminhos documentados. A restauração do seed também exige confirmação e substitui intencionalmente os registros e o histórico demonstrativo do CRM.

Preferências visuais ficam fora do backup. IndexedDB e LocalStorage não oferecem uma transação conjunta; o reset usa compensação das preferências conhecidas, mas uma falha persistente no LocalStorage não pode ser tratada como rollback distribuído. Consulte [limitações de segurança e privacidade](docs/SECURITY_LIMITATIONS.md) e [regras de negócio](docs/BUSINESS_RULES.md).

## Privacidade e limitações

- Use somente os dados fictícios do projeto; não insira dados pessoais, empresariais, financeiros, de saúde ou informações confidenciais reais.
- O armazenamento principal é local, sem sincronização obrigatória em nuvem, backend, cadastro real de usuário ou login de servidor.
- Uma busca estática no código do aplicativo não encontrou chamadas explícitas a `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` ou `sendBeacon`. Isso não é uma garantia universal sobre o navegador, dependências futuras ou ferramentas de desenvolvimento. Os badges Shields.io do README são imagens externas carregadas pelo visualizador Markdown; não fazem parte do runtime do CRM.
- A autorização, autenticação e sessão demonstrativas são executadas no cliente e podem ser alteradas por quem controla o navegador. Não são adequadas para proteger dados confidenciais.
- A auditoria local é mutável e não imutável. As automações temporais dependem da aplicação aberta/em uso ou de sua abertura; não executam em servidor com o navegador fechado.
- O armazenamento tem limites próprios do navegador e pode ser apagado pelo usuário. Backup é responsabilidade do visitante.
- O comportamento pode variar por navegador. Firefox ainda está bloqueado durante a inicialização Playwright com `Could not find profile folder`; não está validado. Os smokes WebKit e Chromium mobile registrados não equivalem a uma matriz funcional completa.
- O aviso de bundle acima de 500 kB permanece pendente de análise de performance. Não há resultado Lighthouse documentado.
- A acessibilidade, contraste, responsividade completa e compatibilidade de todos os idiomas/temas permanecem em validação; o Dashboard apresentou overflow horizontal em larguras de 320–390 px na auditoria mais recente.

Mais detalhes: [Limitações de segurança](docs/SECURITY_LIMITATIONS.md), [bloqueadores](docs/RELEASE_BLOCKERS.md) e [status](IMPLEMENTATION_STATUS.md).

## Interface, idiomas e acessibilidade

O Design System existente usa tokens CSS de cores, espaçamento e tipografia, cabeçalho compartilhado de módulo, tabelas, formulários, modais e estados de interação. A auditoria tipográfica recente registrou a escala, semântica HTML, títulos e limites de verificação em [Design System](docs/DESIGN_SYSTEM.md). Ela não concluiu a auditoria semântica de todas as listas, contraste, leitor de tela, zoom de 200% ou todas as rotas.

Há preferências selecionáveis para português do Brasil (`pt-BR`), inglês (`en`) e espanhol (`es`), persistidas no navegador. A tradução integral e a validação de layout com textos traduzidos ainda não estão concluídas. Tema claro, escuro e preferência do sistema estão disponíveis, mas o tema escuro ainda não cobre uniformemente todas as superfícies.

WCAG 2.2 AA é uma referência para a validação, não uma certificação ou declaração de conformidade. Há suporte existente a labels, nomes acessíveis para controles de ícone, foco visível e algumas interações por teclado; a cobertura completa de acessibilidade e responsividade segue pendente.

## Desenvolvimento local

### Pré-requisitos

- Node.js 22, indicado por `.nvmrc`.
- npm, usando `package-lock.json` para instalação reproduzível.
- Navegador moderno para desenvolvimento; Playwright requer os navegadores e dependências correspondentes para executar cada projeto configurado. O projeto Firefox está presente, mas sua inicialização está bloqueada neste ambiente.

O campo `private: true` no `package.json` evita a publicação acidental como pacote npm; ele não impede a disponibilização pública do código em um repositório GitHub.

### Instalar e executar

No diretório do repositório:

```bash
cd TP-CRM
npm ci
npm run dev
```

O Vite informa no terminal o endereço/porta efetivamente disponíveis. Não há uma porta de desenvolvimento fixa documentada para uso manual.

Para compilar e visualizar o build local:

```bash
npm run build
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
| `npm audit --audit-level=low` | Consultar avisos de vulnerabilidade reportados pelo npm para a árvore de dependências. Não é uma garantia integral de segurança. |

## Testes e qualidade

Vitest cobre regras de negócio, autorização demonstrativa, mutações, snapshots de auditoria, migrações, importação CSV, mesclagem, automações, SLA e persistência em IndexedDB de teste. Playwright cobre fluxos reais da interface em Chromium e possui smoke tests configurados para Firefox, WebKit desktop e Chromium mobile emulado.

O último checkpoint registrado na [QA Report](docs/QA_REPORT.md), após a auditoria de tipografia, reportou 90 testes Vitest e 21 testes Chromium aprovados; typecheck, lint e build passaram. Na suíte completa, o relatório Sprint 01.4 registrou 23 testes aprovados e bloqueio de inicialização do Firefox (`Could not find profile folder`) antes de a aplicação abrir. WebKit desktop e Chromium mobile tiveram apenas smoke tests aprovados naquele checkpoint. Isso não representa cobertura percentual nem validação completa desses navegadores.

O build mais recente documentado gerou bundle principal de 503,82 kB minificado (145,35 kB gzip) e módulo lazy de gráficos de 409,71 kB (116,99 kB gzip); permanece o aviso do chunk principal acima de 500 kB. A última execução documentada de `npm audit --audit-level=low` reportou zero vulnerabilidades; ela não garante ausência de riscos. Consulte a [QA Report](docs/QA_REPORT.md) para comandos, resultados e ressalvas por etapa.

## Dependências e licenças de terceiros

O código original do TP CRM está sob MIT. Dependências e recursos de terceiros não recebem automaticamente essa licença. As licenças declaradas no lockfile incluem MIT, Apache-2.0, ISC, BSD-2-Clause, BSD-3-Clause, BlueOak-1.0.0, MPL-2.0 e uma combinação `MIT AND ISC AND BSD-3-Clause`. Não há fontes ou imagens raster de terceiros empacotadas em `src/` ou `public/`; Lucide React fornece ícones SVG inline.

O aviso de terceiros lista as dependências diretas e suas licenças declaradas, bem como a situação do recurso SVG de referência. Consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) e mantenha os avisos das distribuições originais. A lista de identificadores do lockfile é um inventário de metadados, não uma conclusão jurídica de compatibilidade de todas as combinações de licença.

## Publicação planejada

O projeto está preparado para uma publicação estática planejada no GitHub Pages: Vite usa `base: './'`, gera os arquivos em `dist/`, e o workflow `.github/workflows/deploy.yml` verifica instalação, lint, typecheck, testes unitários e build antes do job de Pages. A configuração local inclui roteamento por módulos no App Shell e assets relativos.

A publicação ainda não ocorreu. Nenhum remoto está configurado e o workflow não foi executado no GitHub. A validação local de build/subdiretório não prova a execução remota nem substitui testes de deep links na hospedagem final. Consulte [Instruções de implantação](docs/DEPLOYMENT.md); não há URL pública a informar.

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
| [Release checklist](docs/RELEASE_CHECKLIST.md) | Critérios e evidências de release. |
| [Release blockers](docs/RELEASE_BLOCKERS.md) | Bloqueios atuais registrados. |
| [Status de implementação](IMPLEMENTATION_STATUS.md) | Estado geral e pendências. |
| [Changelog](CHANGELOG.md) | Evolução registrada do produto. |
| [Case de portfólio](docs/PORTFOLIO_CASE_STUDY.md) | Contexto e competências demonstradas. |
| [Requisitos do produto](docs/PRODUCT_REQUIREMENTS.md) | Escopo e requisitos registrados. |
| [Jornadas de usuário](docs/USER_JOURNEYS.md) | Fluxos e jornadas do sistema. |
| [Notas da versão 1.0](docs/RELEASE_NOTES_1.0.md) | Estado e limites da preparação de release. |
| [Implantação](docs/DEPLOYMENT.md) | Estratégia planejada para GitHub Pages. |
| [Evidências](docs/evidence/README.md) | Inventário de capturas e evidências locais. |

## Contribuições

Após a publicação do repositório, interessados poderão propor mudanças por meio de fork, branch e pull request. Para alterações relevantes, documente o comportamento, execute os testes pertinentes e preserve avisos de copyright de terceiros. Não há política adicional de contribuição estabelecida neste momento.

## 📄 Licença

Este projeto está disponível sob a licença **MIT**.

Copyright © 2026 Thiago Pereira.

A licença permite a utilização, cópia, modificação e distribuição do software, inclusive para fins comerciais, desde que sejam preservados o aviso de copyright e os termos da licença.

O software é disponibilizado sem garantias, conforme as condições estabelecidas na licença MIT.

As bibliotecas, fontes, ícones e demais recursos de terceiros permanecem sujeitos às suas respectivas licenças.

Consulte o arquivo [LICENSE](./LICENSE) para conhecer os termos completos.

---

## 👨‍💻 Autor

**Thiago Pereira**

Projeto independente desenvolvido para explorar, na prática, a integração entre Customer Relationship Management, processos de negócio, inteligência de dados, desenvolvimento de software e UX Engineering.

---

💻 Desenvolvido por **Thiago Pereira**.

© 2026 Thiago Pereira — MIT License.
