import { crmDb, type ActivityRecord } from './database';
import { dispatchDomainEventOnce, recordDomainEvent, seedAutomationRules, type AuditRecord, type AutomationRule, type AutomationRun, type DomainEventRecord, type NotificationCategory, type NotificationRecord, type RuleAction, type RuleCondition } from './governance';
import { calculateCustomerHealth, type CustomerProfile } from './customerSuccess';
import { calculateLeadScore } from './leadScoring';
import { ticketSlaState } from './ticketSla';
import { readSlaPolicy } from './slaSettings';
import { assertCanPerform, canPerform } from './authorization';
import { automationEntityForTrigger, mutableFieldsForEntity, validateRuleConfiguration } from './automationRules';

const uuid=()=>crypto.randomUUID();
const MAX_DEPTH=3;
const readPath=(source:Record<string,unknown>,path:string):unknown=>path.split('.').reduce<unknown>((value,key)=>value&&typeof value==='object'?(value as Record<string,unknown>)[key]:undefined,source);
const isDateValue=(value:unknown):value is string=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)&&Number.isFinite(Date.parse(value));
function comparable(actual:unknown,expected:unknown):[number|undefined,number|undefined]{
 if(typeof actual==='number'||typeof expected==='number')return [Number(actual),Number(expected)];
 if(isDateValue(actual)&&isDateValue(expected)){
  const left=actual.length===10?actual:`${actual.slice(0,10)}T00:00:00.000Z`;
  const right=expected.length===10?expected:`${expected.slice(0,10)}T00:00:00.000Z`;
  return [Date.parse(left),Date.parse(right)];
 }
 return [undefined,undefined];
}
export function matchesConditions(rule:Pick<AutomationRule,'conditions'|'logic'>,payload:Record<string,unknown>):boolean{
 if(rule.conditions.length===0)return true;
 const matches=(condition:RuleCondition)=>{
  const actual=readPath(payload,condition.field),expected=condition.value;
  const exists=actual!==undefined&&actual!==null&&actual!=='';
  switch(condition.operator){
   case'exists':return exists;
   case'notExists':return !exists;
   case'equals':return actual===undefined||actual===null?expected===undefined||expected===null:String(actual)===String(expected);
   case'notEquals':return actual===undefined||actual===null?expected!==undefined&&expected!==null:String(actual)!==String(expected);
   case'contains':return String(actual??'').toLocaleLowerCase('pt-BR').includes(String(expected??'').toLocaleLowerCase('pt-BR'));
   case'notContains':return !String(actual??'').toLocaleLowerCase('pt-BR').includes(String(expected??'').toLocaleLowerCase('pt-BR'));
   case'greaterThan':{const [left,right]=comparable(actual,expected);return left!==undefined&&right!==undefined&&left>right}
   case'lessThan':{const [left,right]=comparable(actual,expected);return left!==undefined&&right!==undefined&&left<right}
   case'greaterOrEqual':{const [left,right]=comparable(actual,expected);return left!==undefined&&right!==undefined&&left>=right}
   case'lessOrEqual':{const [left,right]=comparable(actual,expected);return left!==undefined&&right!==undefined&&left<=right}
  }
 };
 return rule.logic==='AND'?rule.conditions.every(matches):rule.conditions.some(matches);
}
function interpolate(text:string,payload:Record<string,unknown>):string{return text.replace(/\{\{([^}]+)\}\}/g,(_,key:string)=>String(readPath(payload,key.trim())??''))}
function notificationCategory(entity:string):NotificationCategory{return entity==='ticket'?'SLA':entity==='company'||entity==='contract'?'Customer Success':entity==='activity'?'Atividades':'Comercial'}
function safeId(value:unknown):string{return typeof value==='string'?value:String(value??'')}
export type SimulatedAction={type:string;title:string;message?:string;owner?:string;target:string;allowed:boolean;reason?:string};
function permissionForAction(event:DomainEventRecord,action:RuleAction):{resource:string;action:string}{
 if(action.type==='CreateActivity')return {resource:'activity',action:'create'};
 if(action.type==='CreateNotification'||action.type==='Escalate')return {resource:'notification',action:'create'};
 if(action.type==='AssignOwner')return {resource:event.entity==='customer-profile'?'customer':event.entity,action:'assign'};
 return {resource:event.entity==='customer-profile'?'customer':event.entity,action:'update'};
}
function systemActionAllowed(event:DomainEventRecord,resource:string,action:string):boolean{
 return event.actor==='Sistema TP CRM'&&event.origin==='system'&&['activity.overdue','ticket.sla-risk','ticket.sla-breached','opportunity.stagnant','contract.renewal-soon','customer.at-risk','customer.health-score-changed','customer.no-recent-interaction'].includes(event.type)&&['activity','notification'].includes(resource)&&action==='create';
}
export function simulateRule(rule:AutomationRule,event:DomainEventRecord,actor=event.actor):{matches:boolean;actions:SimulatedAction[];reason:string}{
 const configErrors=validateRuleConfiguration(rule);
 const eligible=rule.active&&!rule.archived&&rule.trigger===event.type&&matchesConditions(rule,event.payload)&&((event.depth??0)<MAX_DEPTH)&&configErrors.length===0;
 const reason=configErrors.length?configErrors.join(' '):!rule.active?'Regra desativada':rule.archived?'Regra arquivada':rule.trigger!==event.type?'Gatilho incompatível':(event.depth??0)>=MAX_DEPTH?'Profundidade máxima excedida':!matchesConditions(rule,event.payload)?'Condições não atendidas':'Condições atendidas';
 const actions=eligible?rule.actions.map(action=>{
  const permission=permissionForAction(event,action),allowed=systemActionAllowed({...event,actor},permission.resource,permission.action)||canPerform(actor,permission.resource,permission.action);
  return {type:action.type,title:interpolate(action.title,event.payload),message:action.message?interpolate(action.message,event.payload):undefined,owner:action.owner?interpolate(action.owner,event.payload):undefined,target:`${event.entity}:${safeId(event.payload.id)||event.recordId}`,allowed,reason:allowed?undefined:'Ação sem permissão para o ator desta execução'};
 }):[];
 return {matches:eligible,reason,actions};
}
export async function dispatchDomainEvent(input:Parameters<typeof recordDomainEvent>[0]):Promise<DomainEventRecord>{
 const event=await recordDomainEvent(input);
 await executeAutomationsForEvent(event);
 return event;
}

/** Recalculates the deterministic score after activity changes and dispatches only real transitions. */
export async function evaluateLeadScoreAfterActivityChange(leadId:string,beforeActivities:ActivityRecord[],actor:string,depth=0):Promise<void>{
 const lead=await crmDb.leads.get(leadId);if(!lead||lead.stage==='Convertido')return;
 const afterActivities=await crmDb.activities.toArray();
 const beforeScore=calculateLeadScore(lead,beforeActivities),afterScore=calculateLeadScore(lead,afterActivities);
 if(beforeScore.score===afterScore.score)return;
 const snapshots={before:{score:beforeScore.score,classification:beforeScore.classification},after:{score:afterScore.score,classification:afterScore.classification}};
 if(beforeScore.classification!=='Quente'&&afterScore.classification==='Quente')await dispatchDomainEvent({type:'lead.hot',entity:'lead',recordId:leadId,actor,origin:'system',depth,changedFields:['score','classification'],...snapshots,payload:{...lead,id:lead.id,name:lead.name,owner:lead.owner,score:afterScore.score,classification:afterScore.classification}});
 await dispatchDomainEvent({type:'lead.score-changed',entity:'lead',recordId:leadId,actor,origin:'system',depth,changedFields:['score','classification'],...snapshots,payload:{...lead,id:lead.id,name:lead.name,owner:lead.owner,score:afterScore.score,classification:afterScore.classification}});
}

type AppliedAction={entity:string;recordId:string;changedFields:string[];before?:Record<string,unknown>;after?:Record<string,unknown>};
function appendActionAudit(rule:AutomationRule,event:DomainEventRecord,actor:string,action:RuleAction,index:number,applied:AppliedAction,now:string):Promise<void>{
 const eventId=uuid(),correlationId=event.correlationId;
 const actionEvent:DomainEventRecord={id:eventId,type:'automation.action-applied',entity:applied.entity,recordId:applied.recordId,occurredAt:now,origin:'automated',actor,correlationId,payload:{ruleId:rule.id,sourceEventId:event.id,actionType:action.type,actionIndex:index},depth:(event.depth??0)+1};
 const audit:AuditRecord={id:uuid(),entity:applied.entity,recordId:applied.recordId,action:'automation.action-applied',occurredAt:now,actor,automationId:rule.id,origin:'automated',result:'success',correlationId,changedFields:applied.changedFields,before:applied.before,after:applied.after,eventId};
 return Promise.all([crmDb.domainEvents.add(actionEvent),crmDb.auditLogs.add(audit)]).then(()=>undefined);
}
async function applyOwner(event:DomainEventRecord,recordId:string,owner:string):Promise<AppliedAction|undefined>{
 if(!owner.trim())throw new Error('Ação de responsável exige um valor não vazio.');
 switch(event.entity){
  case'lead':{const row=await crmDb.leads.get(recordId);if(!row)throw new Error('Lead de destino não encontrado.');if(row.owner===owner)return;await crmDb.leads.update(recordId,{owner});return {entity:'lead',recordId,changedFields:['owner'],before:{owner:row.owner},after:{owner}}}
  case'contact':{const row=await crmDb.contacts.get(recordId);if(!row)throw new Error('Contato de destino não encontrado.');if(row.owner===owner)return;await crmDb.contacts.update(recordId,{owner});return {entity:'contact',recordId,changedFields:['owner'],before:{owner:row.owner},after:{owner}}}
  case'company':{const row=await crmDb.companies.get(recordId);if(!row)throw new Error('Empresa de destino não encontrada.');if(row.owner===owner)return;await crmDb.companies.update(recordId,{owner});return {entity:'company',recordId,changedFields:['owner'],before:{owner:row.owner},after:{owner}}}
  case'opportunity':{const id=Number(recordId),row=await crmDb.opportunities.get(id);if(!row)throw new Error('Oportunidade de destino não encontrada.');if(row.owner===owner)return;await crmDb.opportunities.update(id,{owner});return {entity:'opportunity',recordId,changedFields:['owner'],before:{owner:row.owner},after:{owner}}}
  case'ticket':{const row=await crmDb.tickets.get(recordId);if(!row)throw new Error('Chamado de destino não encontrado.');if(row.assignee===owner)return;await crmDb.tickets.update(recordId,{assignee:owner});return {entity:'ticket',recordId,changedFields:['assignee'],before:{assignee:row.assignee},after:{assignee:owner}}}
  case'activity':{const row=await crmDb.activities.get(recordId);if(!row)throw new Error('Atividade de destino não encontrada.');if(row.owner===owner)return;await crmDb.activities.update(recordId,{owner});return {entity:'activity',recordId,changedFields:['owner'],before:{owner:row.owner},after:{owner}}}
  default:throw new Error('Atribuição de responsável incompatível com a entidade do evento.');
 }
}
async function applyTag(event:DomainEventRecord,recordId:string,tag:string):Promise<AppliedAction|undefined>{
 if(!tag.trim())throw new Error('Ação de tag exige um valor não vazio.');
 const table=event.entity==='lead'?crmDb.leads:event.entity==='contact'?crmDb.contacts:event.entity==='company'?crmDb.companies:undefined;
 if(!table)throw new Error('Tags não são suportadas para a entidade do evento.');
 const record=await table.get(recordId);if(!record)throw new Error('Registro de destino da tag não encontrado.');
 const tags=Array.isArray(record.tags)?record.tags as string[]:[];if(tags.includes(tag))return;
 const next=[...tags,tag];await table.update(recordId,{tags:next});return {entity:event.entity,recordId,changedFields:['tags'],before:{tags},after:{tags:next}};
}
async function applyField(event:DomainEventRecord,recordId:string,action:RuleAction,value:string):Promise<AppliedAction|undefined>{
 const field=action.field;
 if(!field||!mutableFieldsForEntity(event.entity).some(item=>item.key===field))throw new Error('Campo não permitido para alteração automatizada.');
 if(value.length>120)throw new Error('Valor de campo excede o limite de 120 caracteres.');
 const update=async(table:typeof crmDb.leads|typeof crmDb.contacts|typeof crmDb.companies):Promise<AppliedAction>=>{
  const row=await table.get(recordId);if(!row)throw new Error('Registro de destino não encontrado.');
  const beforeValue=(row as Record<string,unknown>)[field];if(beforeValue===value)return {entity:event.entity,recordId,changedFields:[],before:{[field]:beforeValue},after:{[field]:value}};
  await table.update(recordId,{[field]:value});return {entity:event.entity,recordId,changedFields:[field],before:{[field]:beforeValue},after:{[field]:value}};
 };
 if(event.entity==='lead')return update(crmDb.leads);
 if(event.entity==='contact')return update(crmDb.contacts);
 if(event.entity==='company')return update(crmDb.companies);
 throw new Error('Entidade incompatível com alteração de campo.');
}

export async function executeAutomationsForEvent(event:DomainEventRecord,onlyRuleIds?:string[],executionActor?:string):Promise<AutomationRun[]>{
 const actor=executionActor??event.actor;
 if(onlyRuleIds)assertCanPerform(actor,'automation','execute');
 await seedIfNeeded();
 if((event.depth??0)>=MAX_DEPTH)return [];
 const rules=await crmDb.automationRules.where('trigger').equals(event.type).toArray();
 const runs:AutomationRun[]=[];
 for(const rule of rules){
  if(!rule.active||rule.archived)continue;
  if(onlyRuleIds&&!onlyRuleIds.includes(rule.id))continue;
  const priorRuns=await crmDb.automationRuns.where('[ruleId+eventId]').equals([rule.id,event.id]).toArray();
  const terminal=priorRuns.find(item=>item.status==='success'||item.status==='skipped');if(terminal){runs.push(terminal);continue}
  if(priorRuns.filter(item=>item.status==='failure').length>=3){runs.push(priorRuns[priorRuns.length-1]);continue}
  const configErrors=validateRuleConfiguration(rule);
  if(configErrors.length){
   const invalid:AutomationRun={id:uuid(),ruleId:rule.id,eventId:event.id,startedAt:new Date().toISOString(),finishedAt:new Date().toISOString(),status:'failure',reason:configErrors.join(' '),actionsApplied:0,correlationId:event.correlationId};
   await crmDb.automationRuns.add(invalid);await recordDomainEvent({type:'automation.failed',entity:'automation',recordId:rule.id,actor,origin:'automated',automationId:rule.id,correlationId:event.correlationId,payload:{ruleId:rule.id,eventId:event.id,error:invalid.reason}});runs.push(invalid);continue;
  }
  const dayStart=new Date();dayStart.setHours(0,0,0,0);
  const dailyRuns=(await crmDb.automationRuns.where('ruleId').equals(rule.id).toArray()).filter(item=>item.startedAt>=dayStart.toISOString()&&item.status!=='failure').length;
  if(dailyRuns>=(rule.maxRunsPerDay??50)){const limited:AutomationRun={id:uuid(),ruleId:rule.id,eventId:event.id,startedAt:new Date().toISOString(),finishedAt:new Date().toISOString(),status:'skipped',reason:'Limite diário de execuções atingido',actionsApplied:0,correlationId:event.correlationId};await crmDb.automationRuns.add(limited);runs.push(limited);continue}
  const preview=simulateRule(rule,event,actor);
  if(!preview.matches){const skipped:AutomationRun={id:uuid(),ruleId:rule.id,eventId:event.id,startedAt:new Date().toISOString(),finishedAt:new Date().toISOString(),status:'skipped',reason:preview.reason,actionsApplied:0,correlationId:event.correlationId};await crmDb.automationRuns.add(skipped);runs.push(skipped);continue}
  if(preview.actions.some(action=>!action.allowed)){
   const reason=preview.actions.filter(action=>!action.allowed).map(action=>action.reason).filter(Boolean).join(' ');
   const denied:AutomationRun={id:uuid(),ruleId:rule.id,eventId:event.id,startedAt:new Date().toISOString(),finishedAt:new Date().toISOString(),status:'failure',reason,actionsApplied:0,correlationId:event.correlationId};
   await crmDb.automationRuns.add(denied);await recordDomainEvent({type:'automation.failed',entity:'automation',recordId:rule.id,actor,origin:'automated',automationId:rule.id,correlationId:event.correlationId,payload:{ruleId:rule.id,eventId:event.id,error:reason}});runs.push(denied);continue;
  }
  const startedAt=new Date().toISOString();const run:AutomationRun={id:uuid(),ruleId:rule.id,eventId:event.id,startedAt,finishedAt:startedAt,status:'success',actionsApplied:0,correlationId:event.correlationId};
  const scoreLeadId=event.entity==='lead'&&rule.actions.some(action=>action.type==='CreateActivity')?(safeId(event.payload.id)||event.recordId):undefined;
  const scoreActivitySnapshot=scoreLeadId?await crmDb.activities.where('leadId').equals(scoreLeadId).toArray():undefined;
  let committed=false;
  try{
   for(const action of rule.actions){
    const permission=permissionForAction(event,action);
    if(!systemActionAllowed({...event,actor},permission.resource,permission.action))assertCanPerform(actor,permission.resource,permission.action);
   }
   await crmDb.transaction('rw',[crmDb.automationRuns,crmDb.activities,crmDb.notifications,crmDb.auditLogs,crmDb.domainEvents,crmDb.leads,crmDb.contacts,crmDb.companies,crmDb.opportunities,crmDb.tickets],async()=>{
    const existing=(await crmDb.automationRuns.where('[ruleId+eventId]').equals([rule.id,event.id]).toArray()).find(item=>item.status==='success'||item.status==='skipped');if(existing){Object.assign(run,existing);return}
    const recordId=safeId(event.payload.id)||event.recordId;
    for(let index=0;index<rule.actions.length;index++){
     const action=rule.actions[index],title=interpolate(action.title,event.payload),owner=interpolate(action.owner??actor,event.payload);
     const actionDedupe=`automation:${rule.id}:${event.id}:${index}`;
     let applied:AppliedAction|undefined;
     if(action.type==='CreateActivity'){
      const activity:ActivityRecord={id:actionDedupe,title,kind:title.toLocaleLowerCase('pt-BR').includes('retenção')?'Retenção':title.toLocaleLowerCase('pt-BR').includes('onboarding')?'Onboarding':'Follow-up',dueAt:new Date().toISOString().slice(0,10),related:safeId(event.payload.name??event.payload.company),leadId:event.entity==='lead'?recordId:undefined,companyId:safeId(event.payload.companyId)||undefined,owner,status:'Pendente'};
      await crmDb.activities.add(activity);applied={entity:'activity',recordId:activity.id,changedFields:['title','kind','dueAt','owner','status','leadId','companyId'],after:activity as unknown as Record<string,unknown>};
     }else if(action.type==='CreateNotification'||action.type==='Escalate'){
      const key=actionDedupe,already=await crmDb.notifications.where('dedupeKey').equals(key).first();
      if(!already){const notification:NotificationRecord={id:uuid(),dedupeKey:key,title,message:interpolate(action.message??'',event.payload),category:action.type==='Escalate'?'SLA':notificationCategory(event.entity),priority:action.type==='Escalate'?'Alta':'Normal',status:'Não lida',createdAt:new Date().toISOString(),relatedEntity:event.entity,relatedId:recordId,recipient:owner,eventId:event.id};await crmDb.notifications.add(notification);applied={entity:'notification',recordId:notification.id,changedFields:['title','message','category','priority','status','relatedEntity','relatedId','recipient'],after:notification as unknown as Record<string,unknown>}}
     }else if(action.type==='AddTag')applied=await applyTag(event,recordId,action.tag??'');
     else if(action.type==='AssignOwner')applied=await applyOwner(event,recordId,owner);
     else if(action.type==='UpdateField')applied=await applyField(event,recordId,action,interpolate(action.value??'',event.payload));
     if(applied){run.actionsApplied++;if(applied.changedFields.length)await appendActionAudit(rule,event,actor,action,index,applied,new Date().toISOString())}
    }
    run.finishedAt=new Date().toISOString();
    const executionEvent:DomainEventRecord={id:uuid(),type:'automation.executed',entity:'automation',recordId:rule.id,occurredAt:run.finishedAt,actor,origin:'automated',correlationId:event.correlationId,payload:{ruleId:rule.id,eventId:event.id,actionsApplied:run.actionsApplied},depth:(event.depth??0)+1};
    const audit:AuditRecord={id:uuid(),entity:'automation',recordId:rule.id,action:'automation.executed',occurredAt:run.finishedAt,actor,automationId:rule.id,origin:'automated',result:'success',correlationId:event.correlationId,changedFields:['actionsApplied'],before:{actionsApplied:0},after:{actionsApplied:run.actionsApplied},eventId:executionEvent.id};
    await crmDb.domainEvents.add(executionEvent);await crmDb.automationRuns.add(run);await crmDb.auditLogs.add(audit);
   });
   committed=true;runs.push(run);
  }catch(error){
   const failure:AutomationRun={...run,id:uuid(),finishedAt:new Date().toISOString(),status:'failure',reason:error instanceof Error?error.message:'Falha desconhecida',actionsApplied:0};
   await crmDb.automationRuns.put(failure);await recordDomainEvent({type:'automation.failed',entity:'automation',recordId:rule.id,actor,origin:'automated',automationId:rule.id,correlationId:event.correlationId,payload:{ruleId:rule.id,eventId:event.id,error:failure.reason}});runs.push(failure);
  }
  if(committed&&scoreLeadId&&scoreActivitySnapshot)try{await evaluateLeadScoreAfterActivityChange(scoreLeadId,scoreActivitySnapshot,actor,(event.depth??0)+1)}catch(error){await recordDomainEvent({type:'automation.score-recalculation-failed',entity:'lead',recordId:scoreLeadId,actor,origin:'automated',automationId:rule.id,correlationId:event.correlationId,result:'failure',error:error instanceof Error?error.message:'Falha ao recalcular Lead Score',payload:{ruleId:rule.id,leadId:scoreLeadId}})}
 }
 return runs;
}
async function seedIfNeeded():Promise<void>{await seedAutomationRules()}

export async function createManualTriggerEvent(trigger:string,recordId:string,actor:string):Promise<DomainEventRecord>{
 assertCanPerform(actor,'automation','execute');
 const entity=automationEntityForTrigger(trigger)??'system';let payload:Record<string,unknown>={id:recordId,name:recordId,owner:actor};
 if(trigger.startsWith('lead.')){const lead=await crmDb.leads.get(recordId);if(!lead)throw new Error('Lead não encontrado');payload={...lead,id:lead.id,name:lead.name,owner:lead.owner,company:lead.company}}
 else if(trigger.startsWith('opportunity.')){const deal=await crmDb.opportunities.get(Number(recordId));if(!deal)throw new Error('Oportunidade não encontrada');payload={...deal,id:String(deal.id),name:deal.company,company:deal.company,owner:deal.owner}}
 else if(trigger.startsWith('ticket.')){const ticket=await crmDb.tickets.get(recordId);if(!ticket)throw new Error('Chamado não encontrado');payload={...ticket,id:ticket.id,name:ticket.title,owner:ticket.assignee}}
 else if(trigger.startsWith('customer.')){const company=await crmDb.companies.get(recordId);if(!company)throw new Error('Empresa não encontrada');payload={...company,id:company.id,name:company.name,owner:company.owner,companyId:company.id}}
 else if(trigger.startsWith('contract.')){const contract=await crmDb.contracts.get(recordId);if(!contract)throw new Error('Contrato não encontrado');payload={...contract,id:contract.id,name:contract.name,companyId:contract.companyId,owner:actor}}
 const event=await recordDomainEvent({type:trigger,entity,recordId,actor,origin:'manual',payload});await executeAutomationsForEvent(event,undefined,actor);return event;
}

/** Evaluates local temporal signals on app/module open or while the app is in use. */
export async function evaluateTemporalEvents():Promise<number>{
 const actor='Sistema TP CRM';
 const now=Date.now(),today=new Date(now).toISOString().slice(0,10),todayMidnight=Date.parse(`${today}T00:00:00.000Z`),slaPolicy=await readSlaPolicy();let emitted=0;
 const eligibleActor=(_candidate:string|undefined)=>actor;
 const emit=async(input:Parameters<typeof recordDomainEvent>[0],key:string)=>{const event=await dispatchDomainEventOnce(input,key);if(event){emitted++;await executeAutomationsForEvent(event)}};
 const activities=await crmDb.activities.toArray();
 for(const item of activities)if(item.status==='Pendente'&&item.dueAt<today)await emit({type:'activity.overdue',entity:'activity',recordId:item.id,actor:eligibleActor(item.owner),origin:'system',payload:{...item,id:item.id,name:item.title,owner:item.owner}},`activity-overdue:${item.id}`);
 const tickets=await crmDb.tickets.toArray();
 for(const item of tickets){if(item.status==='Resolvido'||item.slaPausedAt)continue;const state=ticketSlaState(item,now,slaPolicy);if(state==='Em risco'||state==='Estourado'){const type=state==='Em risco'?'ticket.sla-risk':'ticket.sla-breached';await emit({type,entity:'ticket',recordId:item.id,actor:eligibleActor(item.assignee),origin:'system',payload:{...item,id:item.id,name:item.title,owner:item.assignee}},`${type}:${item.id}:${item.slaDueAt}`)}}
 const deals=await crmDb.opportunities.toArray();
 const opportunityEvents=await crmDb.domainEvents.where('entity').equals('opportunity').toArray();
 for(const item of deals){if(['Ganha','Perdida'].includes(item.stage))continue;const stageEvents=opportunityEvents.filter(event=>event.recordId===String(item.id)&&['opportunity.stage-changed','opportunity.proposal','opportunity.won','opportunity.lost'].includes(event.type));const lastAdvancedAt=stageEvents.map(event=>event.occurredAt).sort().pop()??`${item.createdAt}T12:00:00.000Z`;const lastAdvanced=Date.parse(lastAdvancedAt);if(Number.isFinite(lastAdvanced)&&now-lastAdvanced>=14*86_400_000)await emit({type:'opportunity.stagnant',entity:'opportunity',recordId:String(item.id),actor:eligibleActor(item.owner),origin:'system',payload:{...item,id:String(item.id),name:item.company,company:item.company,owner:item.owner,daysSinceStageChange:Math.floor((now-lastAdvanced)/86_400_000)}},`opportunity-stagnant:${item.id}:${lastAdvancedAt}`)}
 const [contracts,companies,profiles,orders,surveys]=await Promise.all([crmDb.contracts.toArray(),crmDb.companies.toArray(),crmDb.customerProfiles.toArray(),crmDb.orders.toArray(),crmDb.surveys.toArray()]);
 for(const contract of contracts){if(!['Ativo','Em renovação'].includes(contract.status))continue;const days=Math.ceil((Date.parse(`${contract.renewalDate}T12:00:00Z`)-Date.parse(`${today}T12:00:00Z`))/86_400_000);if(days<0||days>30)continue;const company=companies.find(item=>item.id===contract.companyId);await emit({type:'contract.renewal-soon',entity:'contract',recordId:contract.id,actor:eligibleActor(company?.owner),origin:'system',payload:{...contract,id:contract.id,name:contract.name,company:company?.name,companyId:contract.companyId,owner:company?.owner,daysToRenewal:days}},`contract-renewal:${contract.id}:${contract.renewalDate}`)}
 for(const company of companies){
  const profile=profiles.find(item=>item.companyId===company.id)??{companyId:company.id,onboardingStatus:'Não iniciado',lastInteractionAt:today} satisfies CustomerProfile;
  const relatedActivities=activities.filter(item=>item.companyId===company.id),relatedTickets=tickets.filter(item=>item.companyId===company.id);
  const health=calculateCustomerHealth({companyId:company.id,profile,contracts,orders,surveys,tickets:relatedTickets,activities:relatedActivities,today});
  const healthStateKey=`automation-health:${company.id}`,previousHealth=await crmDb.metadata.get(healthStateKey);let previous:{score?:number;classification?:string}|undefined;try{previous=previousHealth?.value?JSON.parse(previousHealth.value) as {score?:number;classification?:string}:undefined}catch{previous=undefined}
  if(previous?.score!==undefined&&previous.score!==health.score)await emit({type:'customer.health-score-changed',entity:'company',recordId:company.id,actor:eligibleActor(company.owner),origin:'system',before:{healthScore:previous.score,classification:previous.classification},after:{healthScore:health.score,classification:health.classification},changedFields:['healthScore','classification'],payload:{id:company.id,name:company.name,companyId:company.id,owner:company.owner,previousHealthScore:previous.score,healthScore:health.score,previousClassification:previous.classification,classification:health.classification}},`health-score:${company.id}:${previous.score}:${health.score}`);
  if(health.classification==='Em risco')await emit({type:'customer.at-risk',entity:'company',recordId:company.id,actor:eligibleActor(company.owner),origin:'system',payload:{...company,id:company.id,name:company.name,companyId:company.id,owner:company.owner,healthScore:health.score,classification:health.classification}},`customer-at-risk:${company.id}:${profile.lastInteractionAt}`);
  await crmDb.metadata.put({key:healthStateKey,value:JSON.stringify({score:health.score,classification:health.classification})});
  const lastActivity=relatedActivities.filter(item=>item.status==='Concluída').map(item=>item.completedAt??item.dueAt).sort().pop()??profile.lastInteractionAt;
  const daysSince=Math.floor((todayMidnight-Date.parse(`${lastActivity}T12:00:00Z`))/86_400_000);
  if(daysSince>=30)await emit({type:'customer.no-recent-interaction',entity:'company',recordId:company.id,actor:eligibleActor(company.owner),origin:'system',payload:{...company,id:company.id,name:company.name,companyId:company.id,owner:company.owner,daysSinceInteraction:daysSince}},`customer-no-interaction:${company.id}:${lastActivity}`);
 }
 return emitted;
}
