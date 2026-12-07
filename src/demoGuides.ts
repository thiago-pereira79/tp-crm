export type GuidedStep = { module: string; title: string; explanation: string };
export type GuidedJourney = { id: string; title: string; objective: string; steps: GuidedStep[] };

export const guidedJourneys: GuidedJourney[] = [
  { id:'sales', title:'Gestão comercial', objective:'Acompanhe a passagem da aquisição ao pipeline.', steps:[
    {module:'Leads',title:'Comece pela aquisição',explanation:'Consulte leads, origem e qualificação. O cadastro e a conversão são feitos manualmente pelo visitante.'},
    {module:'Pipeline',title:'Acompanhe oportunidades',explanation:'Veja negócios e etapas comerciais relacionados aos registros locais.'},
    {module:'Relatórios',title:'Confira os indicadores',explanation:'Explore métricas calculadas a partir da base demonstrativa e seus critérios.'},
  ]},
  { id:'intelligence', title:'Inteligência e análise de CRM', objective:'Explore segmentação, RFM, Curva ABC e insights.', steps:[
    {module:'Inteligência',title:'Analise a carteira',explanation:'Segmentos e análises RFM/ABC são calculados a partir de clientes e pedidos locais.'},
    {module:'Insights',title:'Encontre oportunidades',explanation:'Insights usam regras determinísticas e mostram evidências nos registros.'},
    {module:'Relatórios',title:'Compare indicadores',explanation:'Os relatórios reúnem dados comerciais, campanhas, atividades e atendimento.'},
  ]},
  { id:'success', title:'Customer Success e retenção', objective:'Entenda carteira, saúde do cliente e ações de retenção.', steps:[
    {module:'Customer Success',title:'Consulte a carteira',explanation:'Acompanhe onboarding, contratos, interação e Health Score demonstrativo.'},
    {module:'Insights',title:'Identifique sinais de risco',explanation:'Regras locais destacam clientes e atividades que pedem atenção.'},
    {module:'Atividades',title:'Registre o próximo contato',explanation:'Atividades criadas aqui ficam relacionadas aos clientes no mesmo banco local.'},
  ]},
  { id:'governance', title:'Governança e qualidade', objective:'Explore consistência cadastral, CSV e rastreabilidade.', steps:[
    {module:'Qualidade de dados',title:'Revise a qualidade',explanation:'Consulte problemas e duplicidades candidatas antes de corrigir registros.'},
    {module:'Auditoria',title:'Consulte a trilha local',explanation:'A auditoria é demonstrativa e consultável; não possui garantias de imutabilidade de produção.'},
    {module:'Leads',title:'Volte aos registros',explanation:'A importação CSV oferece prévia e validação antes de gravar dados.'},
  ]},
  { id:'automation', title:'Automações', objective:'Veja regras locais, simulação e histórico.', steps:[
    {module:'Automações',title:'Consulte as regras',explanation:'Regras locais respondem a eventos durante o uso do CRM; não há servidor em segundo plano.'},
    {module:'Notificações',title:'Confira avisos gerados',explanation:'Notificações persistem no IndexedDB e podem ser lidas na central.'},
    {module:'Auditoria',title:'Rastreie a execução',explanation:'Eventos e execuções podem ser consultados na trilha local demonstrativa.'},
  ]},
  { id:'support', title:'Atendimento e SLA', objective:'Acompanhe chamados, prazos e indicadores de serviço.', steps:[
    {module:'Atendimento',title:'Consulte chamados',explanation:'Prioridade, resposta e resolução usam políticas demonstrativas de SLA.'},
    {module:'Notificações',title:'Acompanhe alertas',explanation:'Risco e violação são verificados durante o uso, sem notificações externas.'},
    {module:'Relatórios',title:'Explore o atendimento',explanation:'As métricas refletem chamados e estados disponíveis na base local.'},
  ]},
];

