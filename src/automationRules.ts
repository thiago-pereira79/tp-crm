import type { RuleCondition } from './governance';

export type AutomationValueKind = 'text' | 'number' | 'date' | 'boolean';
export type AutomationFieldDefinition = { key: string; label: string; kind: AutomationValueKind };

export const AUTOMATION_TRIGGERS = [
  ['lead.created', 'Lead criado'], ['lead.updated', 'Lead atualizado'], ['lead.qualified', 'Lead qualificado'],
  ['lead.converted', 'Lead convertido'], ['lead.hot', 'Lead classificado quente'], ['lead.score-changed', 'Lead Score alterado'],
  ['opportunity.created', 'Oportunidade criada'], ['opportunity.stage-changed', 'Etapa alterada'], ['opportunity.proposal', 'Etapa proposta'],
  ['opportunity.won', 'Oportunidade ganha'], ['opportunity.lost', 'Oportunidade perdida'], ['opportunity.stagnant', 'Oportunidade estagnada'],
  ['activity.overdue', 'Atividade vencida'], ['ticket.sla-risk', 'SLA em risco'], ['ticket.sla-breached', 'SLA violado'],
  ['ticket.sla-paused', 'SLA pausado'], ['ticket.sla-resumed', 'SLA retomado'], ['ticket.first-response', 'Primeira resposta do chamado'],
  ['ticket.resolved', 'Chamado resolvido'], ['customer.health-score-changed', 'Health Score alterado'], ['customer.at-risk', 'Cliente em risco'],
  ['contract.renewal-soon', 'Renovação próxima'], ['customer.no-recent-interaction', 'Cliente sem interação'],
] as const;

const fields: Record<string, AutomationFieldDefinition[]> = {
  lead: [
    {key:'id',label:'Identificador',kind:'text'}, {key:'name',label:'Nome',kind:'text'}, {key:'email',label:'E-mail',kind:'text'},
    {key:'company',label:'Empresa',kind:'text'}, {key:'source',label:'Origem',kind:'text'}, {key:'stage',label:'Etapa',kind:'text'},
    {key:'owner',label:'Responsável',kind:'text'}, {key:'score',label:'Lead Score',kind:'number'}, {key:'classification',label:'Classificação',kind:'text'},
    {key:'segment',label:'Segmento',kind:'text'}, {key:'companySize',label:'Porte',kind:'text'}, {key:'interest',label:'Interesse',kind:'text'}, {key:'createdAt',label:'Data de cadastro',kind:'date'},
  ],
  opportunity: [
    {key:'id',label:'Identificador',kind:'text'}, {key:'company',label:'Empresa',kind:'text'}, {key:'owner',label:'Responsável',kind:'text'},
    {key:'value',label:'Valor em centavos',kind:'number'}, {key:'stage',label:'Etapa',kind:'text'}, {key:'createdAt',label:'Data de criação',kind:'date'}, {key:'lossReason',label:'Motivo de perda',kind:'text'}, {key:'daysSinceStageChange',label:'Dias sem mudança de etapa',kind:'number'},
  ],
  activity: [
    {key:'id',label:'Identificador',kind:'text'}, {key:'title',label:'Título',kind:'text'}, {key:'kind',label:'Tipo',kind:'text'},
    {key:'dueAt',label:'Vencimento',kind:'date'}, {key:'related',label:'Relacionado a',kind:'text'}, {key:'owner',label:'Responsável',kind:'text'}, {key:'status',label:'Status',kind:'text'},
  ],
  ticket: [
    {key:'id',label:'Identificador',kind:'text'}, {key:'title',label:'Assunto',kind:'text'}, {key:'customer',label:'Cliente',kind:'text'},
    {key:'priority',label:'Prioridade',kind:'text'}, {key:'status',label:'Status',kind:'text'}, {key:'assignee',label:'Responsável',kind:'text'},
    {key:'createdAt',label:'Data de abertura',kind:'date'}, {key:'slaDueAt',label:'Prazo SLA',kind:'date'}, {key:'firstResponseAt',label:'Primeira resposta',kind:'date'},
  ],
  company: [
    {key:'id',label:'Identificador',kind:'text'}, {key:'name',label:'Empresa',kind:'text'}, {key:'segment',label:'Segmento',kind:'text'},
    {key:'owner',label:'Responsável',kind:'text'}, {key:'healthScore',label:'Health Score',kind:'number'}, {key:'classification',label:'Classificação de saúde',kind:'text'},
    {key:'daysSinceInteraction',label:'Dias sem interação',kind:'number'}, {key:'previousHealthScore',label:'Health Score anterior',kind:'number'},
    {key:'healthScore',label:'Health Score atual',kind:'number'}, {key:'previousClassification',label:'Classificação anterior',kind:'text'},
    {key:'classification',label:'Classificação atual',kind:'text'},
  ],
  contract: [
    {key:'id',label:'Identificador',kind:'text'}, {key:'name',label:'Contrato',kind:'text'}, {key:'companyId',label:'ID da empresa',kind:'text'},
    {key:'status',label:'Status',kind:'text'}, {key:'renewalDate',label:'Data de renovação',kind:'date'},
    {key:'valueCents',label:'Valor em centavos',kind:'number'}, {key:'daysToRenewal',label:'Dias até renovação',kind:'number'},
  ],
};

const mutableFields: Record<string, AutomationFieldDefinition[]> = {
  lead: [{key:'segment',label:'Segmento',kind:'text'},{key:'interest',label:'Interesse',kind:'text'},{key:'source',label:'Origem',kind:'text'}],
  contact: [{key:'role',label:'Cargo',kind:'text'}],
  company: [{key:'segment',label:'Segmento',kind:'text'}],
};

export function automationEntityForTrigger(trigger: string): string | undefined {
  if (trigger.startsWith('lead.')) return 'lead';
  if (trigger.startsWith('opportunity.')) return 'opportunity';
  if (trigger.startsWith('activity.')) return 'activity';
  if (trigger.startsWith('ticket.')) return 'ticket';
  if (trigger.startsWith('customer.')) return 'company';
  if (trigger.startsWith('contract.')) return 'contract';
  return undefined;
}

export function conditionFieldsForTrigger(trigger: string): AutomationFieldDefinition[] {
  const entity = automationEntityForTrigger(trigger);
  return entity ? fields[entity] ?? [] : [];
}

export function mutableFieldsForEntity(entity: string): AutomationFieldDefinition[] {
  return mutableFields[entity] ?? [];
}

export function operatorsForKind(kind: AutomationValueKind): RuleCondition['operator'][] {
  const basic: RuleCondition['operator'][] = ['equals','notEquals','exists','notExists'];
  return kind === 'text' ? [...basic,'contains','notContains'] : [...basic,'greaterThan','lessThan','greaterOrEqual','lessOrEqual'];
}

export function conditionFieldForTrigger(trigger: string, key: string): AutomationFieldDefinition | undefined {
  return conditionFieldsForTrigger(trigger).find(field => field.key === key);
}

export function validateRuleConfiguration(rule: Pick<import('./governance').AutomationRule,'name'|'trigger'|'conditions'|'actions'>): string[] {
  const errors: string[] = [];
  if (!rule.name.trim()) errors.push('Informe o nome da regra.');
  if (!AUTOMATION_TRIGGERS.some(([value]) => value === rule.trigger)) errors.push('Selecione um gatilho disponível.');
  if (!rule.actions.length) errors.push('Adicione ao menos uma ação.');
  for (const [index,condition] of rule.conditions.entries()) {
    const field = conditionFieldForTrigger(rule.trigger, condition.field);
    if (!field) { errors.push(`Condição ${index+1}: campo incompatível com o gatilho.`); continue; }
    if (!operatorsForKind(field.kind).includes(condition.operator)) errors.push(`Condição ${index+1}: operador incompatível com ${field.label}.`);
    if (!['exists','notExists'].includes(condition.operator) && condition.value === undefined) errors.push(`Condição ${index+1}: informe um valor.`);
    if (['greaterThan','lessThan','greaterOrEqual','lessOrEqual'].includes(condition.operator) && field.kind !== 'number' && field.kind !== 'date') errors.push(`Condição ${index+1}: comparação numérica/data inválida.`);
    if (field.kind === 'number' && !['exists','notExists'].includes(condition.operator) && ((typeof condition.value==='string'&&!condition.value.trim())||!Number.isFinite(Number(condition.value)))) errors.push(`Condição ${index+1}: informe um número válido.`);
    if (field.kind === 'date' && !['exists','notExists'].includes(condition.operator) && (typeof condition.value !== 'string' || Number.isNaN(Date.parse(condition.value)))) errors.push(`Condição ${index+1}: informe uma data válida.`);
  }
  const entity = automationEntityForTrigger(rule.trigger);
  for (const [index,action] of rule.actions.entries()) {
    if (!action.title.trim()) errors.push(`Ação ${index+1}: informe um título.`);
    if (action.type === 'AddTag' && !action.tag?.trim()) errors.push(`Ação ${index+1}: informe a tag.`);
    if (action.type === 'AssignOwner' && !['lead','contact','company','opportunity','ticket','activity'].includes(entity ?? '')) errors.push(`Ação ${index+1}: responsável não pode ser atribuído a essa entidade.`);
    if (action.type === 'AddTag' && !['lead','contact','company'].includes(entity ?? '')) errors.push(`Ação ${index+1}: tags não são suportadas para essa entidade.`);
    if (action.type === 'UpdateField') {
      if (!entity || !mutableFieldsForEntity(entity).some(field => field.key === action.field)) errors.push(`Ação ${index+1}: campo não permitido para alteração automatizada.`);
      if (typeof action.value !== 'string' || action.value.length > 120) errors.push(`Ação ${index+1}: valor de campo inválido.`);
    }
  }
  return errors;
}

export function conditionValueForField(field: AutomationFieldDefinition, raw: string): string | number | boolean {
  if (field.kind === 'number') return raw.trim()===''?raw:Number(raw);
  if (field.kind === 'boolean') return raw === 'true';
  return raw;
}

export function summarizeRule(rule: Pick<import('./governance').AutomationRule,'trigger'|'conditions'|'logic'|'actions'>): string {
  const trigger = AUTOMATION_TRIGGERS.find(([value]) => value === rule.trigger)?.[1] ?? rule.trigger;
  const labels: Record<string,string> = {equals:'igual a',notEquals:'diferente de',contains:'contém',notContains:'não contém',greaterThan:'maior que',lessThan:'menor que',greaterOrEqual:'maior ou igual a',lessOrEqual:'menor ou igual a',exists:'está preenchido',notExists:'está vazio'};
  const fieldsByTrigger = conditionFieldsForTrigger(rule.trigger);
  const conditions = rule.conditions.map(item => {
    const field = fieldsByTrigger.find(candidate => candidate.key === item.field)?.label ?? item.field;
    return `${field} ${labels[item.operator] ?? item.operator}${['exists','notExists'].includes(item.operator) ? '' : ` ${String(item.value ?? '')}`}`;
  }).join(rule.logic === 'AND' ? ' e ' : ' ou ');
  const actions: Record<string,string> = {CreateActivity:'criar atividade/follow-up',CreateNotification:'gerar notificação',AddTag:'adicionar tag',AssignOwner:'atribuir responsável',Escalate:'registrar escalonamento',UpdateField:'alterar campo permitido'};
  return `Quando: ${trigger}${conditions ? `; se ${conditions}` : ''}. Então: ${rule.actions.map(action => `${actions[action.type] ?? action.type} — ${action.title}`).join('; ')}.`;
}
