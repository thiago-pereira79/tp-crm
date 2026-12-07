import { crmDb, type ActivityRecord } from './database';
import { dispatchDomainEventOnce, recordDomainEvent, seedAutomationRules, type AutomationRule, type AutomationRun, type DomainEventRecord, type NotificationCategory, type RuleCondition } from './governance';
import { calculateCustomerHealth, type CustomerProfile } from './customerSuccess';
import { ticketSlaState } from './ticketSla';
import { readSlaPolicy } from './slaSettings';
import { assertCanPerform, roleForActor } from './authorization';

const uuid=()=>crypto.randomUUID();
const MAX_DEPTH=3;
const readPath=(source:Record<string,unknown>,path:string):unknown=>path.split('.').reduce<unknown>((value,key)=>value&&typeof value==='object'?(value as Record<string,unknown>)[key]:undefined,source);
export function matchesConditions(rule:Pick<AutomationRule,'conditions'|'logic'>,payload:Record<string,unknown>):boolean{
 if(rule.conditions.length===0)return true;
 const matches=(condition:RuleCondition)=>{const actual=readPath(payload,condition.field),expected=condition.value;switch(condition.operator){case'exists':return actual!==undefined&&actual!==null&&actual!=='';case'equals':return String(actual??'')===String(expected??'');case'notEquals':return String(actual??'')!==String(expected??'');case'contains':return String(actual??'').toLocaleLowerCase('pt-BR').includes(String(expected??'').toLocaleLowerCase('pt-BR'));case'greaterThan':return Number(actual)>Number(expected);case'lessThan':return Number(actual)<Number(expected)}};
 return rule.logic==='AND'?rule.conditions.every(matches):rule.conditions.some(matches);
}
function interpolate(text:string,payload:Record<string,unknown>):string{return text.replace(/\{\{([^}]+)\}\}/g,(_,key:string)=>String(readPath(payload,key.trim())??''))}
function notificationCategory(entity:string):NotificationCategory{return entity==='ticket'?'SLA':entity==='company'||entity==='contract'?'Customer Success':entity==='activity'?'Atividades':'Comercial'}
function safeId(value:unknown):string{return typeof value==='string'?value:String(value??'')}
export type SimulatedAction={type:string;title:string;message?:string;owner?:string};
export function simulateRule(rule:AutomationRule,event:DomainEventRecord):{matches:boolean;actions:SimulatedAction[];reason:string}{
 const eligible=rule.active&&!rule.archived&&rule.trigger===event.type&&matchesConditions(rule,event.payload)&&((event.depth??0)<MAX_DEPTH);
 const reason=!rule.active?'Regra desativada':rule.archived?'Regra arquivada':rule.trigger!==event.type?'Gatilho incompatível':(event.depth??0)>=MAX_DEPTH?'Profundidade máxima excedida':!matchesConditions(rule,event.payload)?'Condições não atendidas':'Condições atendidas';
 return {matches:eligible,reason,actions:eligible?rule.actions.map(action=>({type:action.type,title:interpolate(action.title,event.payload),message:action.message?interpolate(action.message,event.payload):undefined,owner:action.owner?interpolate(action.owner,event.payload):undefined})):[]};
}
export async function dispatchDomainEvent(input:Parameters<typeof recordDomainEvent>[0]):Promise<DomainEventRecord>{
 const event=await recordDomainEvent(input);
 await executeAutomationsForEvent(event);
 return event;
}
export async function executeAutomationsForEvent(event:DomainEventRecord,onlyRuleIds?:string[]):Promise<AutomationRun[]>{
 if(onlyRuleIds)assertCanPerform(event.actor,'automation','execute');
 await seedIfNeeded();
 if((event.depth??0)>=MAX_DEPTH)return [];
 const rules=await crmDb.automationRules.where('trigger').equals(event.type).toArray();
 const runs:AutomationRun[]=[];
 for(const rule of rules){
  if(!rule.active||rule.archived)continue;
  if(onlyRuleIds&&!onlyRuleIds.includes(rule.id))continue;
  const priorRuns=await crmDb.automationRuns.where('[ruleId+eventId]').equals([rule.id,event.id]).toArray();const terminal=priorRuns.find(item=>item.status==='success'||item.status==='skipped');if(terminal){runs.push(terminal);continue}if(priorRuns.filter(item=>item.status==='failure').length>=3){runs.push(priorRuns[priorRuns.length-1]);continue}
  const dayStart=new Date();dayStart.setHours(0,0,0,0);const dailyRuns=(await crmDb.automationRuns.where('ruleId').equals(rule.id).toArray()).filter(item=>item.startedAt>=dayStart.toISOString()&&item.status!=='failure').length;if(dailyRuns>=(rule.maxRunsPerDay??50)){const limited:AutomationRun={id:uuid(),ruleId:rule.id,eventId:event.id,startedAt:new Date().toISOString(),finishedAt:new Date().toISOString(),status:'skipped',reason:'Limite diário de execuções atingido',actionsApplied:0,correlationId:event.correlationId};await crmDb.automationRuns.add(limited);runs.push(limited);continue}
  const preview=simulateRule(rule,event);
  if(!preview.matches){const skipped:AutomationRun={id:uuid(),ruleId:rule.id,eventId:event.id,startedAt:new Date().toISOString(),finishedAt:new Date().toISOString(),status:'skipped',reason:preview.reason,actionsApplied:0,correlationId:event.correlationId};await crmDb.automationRuns.add(skipped);runs.push(skipped);continue}
  const startedAt=new Date().toISOString();const run:AutomationRun={id:uuid(),ruleId:rule.id,eventId:event.id,startedAt,finishedAt:startedAt,status:'success',actionsApplied:0,correlationId:event.correlationId};
  try{
   for(const action of rule.actions){
    if(action.type==='CreateActivity')assertAutomationEffect(event,'activity','create');
    else if(action.type==='CreateNotification'||action.type==='Escalate')assertAutomationEffect(event,'notification','create');
    else if(action.type==='AddTag'||action.type==='AssignOwner')assertAutomationEffect(event,event.entity==='customer-profile'?'customer':event.entity,'update');
   }
   await crmDb.transaction('rw',[crmDb.automationRuns,crmDb.activities,crmDb.notifications,crmDb.auditLogs,crmDb.domainEvents,crmDb.leads,crmDb.contacts,crmDb.companies,crmDb.opportunities,crmDb.tickets],async()=>{
    const existing=(await crmDb.automationRuns.where('[ruleId+eventId]').equals([rule.id,event.id]).toArray()).find(item=>item.status==='success'||item.status==='skipped');if(existing){Object.assign(run,existing);return}
    const recordId=safeId(event.payload.id)||event.recordId;
    for(let index=0;index<rule.actions.length;index++){
     const action=rule.actions[index],title=interpolate(action.title,event.payload),owner=interpolate(action.owner??event.actor,event.payload);
     const actionDedupe=`automation:${rule.id}:${event.id}:${index}`;
     if(action.type==='CreateActivity'){
      const activity:ActivityRecord={id:actionDedupe,title,kind:title.toLowerCase().includes('retenção')?'Retenção':title.toLowerCase().includes('onboarding')?'Onboarding':'Follow-up',dueAt:new Date().toISOString().slice(0,10),related:safeId(event.payload.name??event.payload.company),leadId:event.entity==='lead'?recordId:undefined,companyId:safeId(event.payload.companyId)||undefined,owner,status:'Pendente'};
      await crmDb.activities.add(activity);run.actionsApplied++;
     }else if(action.type==='CreateNotification'||action.type==='Escalate'){
      const key=actionDedupe;
      const notification={id:uuid(),dedupeKey:key,title,message:interpolate(action.message??'',event.payload),category:action.type==='Escalate'?'SLA':notificationCategory(event.entity),priority:action.type==='Escalate'?'Alta' as const:'Normal' as const,status:'Não lida' as const,createdAt:new Date().toISOString(),relatedEntity:event.entity,relatedId:recordId,recipient:owner,eventId:event.id};
      const already=await crmDb.notifications.where('dedupeKey').equals(key).first();if(!already){await crmDb.notifications.add(notification);run.actionsApplied++}
     }else if(action.type==='AddTag'){
      const table=event.entity==='lead'?crmDb.leads:event.entity==='contact'?crmDb.contacts:event.entity==='company'?crmDb.companies:undefined;const record=table?await table.get(recordId):undefined;
      if(table&&record){const tags=Array.isArray(record.tags)?record.tags as string[]:[];if(action.tag&&!tags.includes(action.tag)){await table.update(recordId,{tags:[...tags,action.tag]});run.actionsApplied++}}
     }else if(action.type==='AssignOwner'){
      const assigned=interpolate(action.owner??'',event.payload);if(assigned){if(event.entity==='lead')await crmDb.leads.update(recordId,{owner:assigned});else if(event.entity==='contact')await crmDb.contacts.update(recordId,{owner:assigned});else if(event.entity==='company')await crmDb.companies.update(recordId,{owner:assigned});else if(event.entity==='opportunity')await crmDb.opportunities.update(Number(recordId),{owner:assigned});else if(event.entity==='ticket')await crmDb.tickets.update(recordId,{assignee:assigned});run.actionsApplied++}
     }
    }
    run.finishedAt=new Date().toISOString();
    const executionEvent:DomainEventRecord={id:uuid(),type:'automation.executed',entity:'automation',recordId:rule.id,occurredAt:run.finishedAt,actor:event.actor,origin:'automated',correlationId:event.correlationId,payload:{ruleId:rule.id,eventId:event.id,actionsApplied:run.actionsApplied},depth:(event.depth??0)+1};
    const audit={id:uuid(),entity:'automation',recordId:rule.id,action:'automation.executed',occurredAt:run.finishedAt,actor:event.actor,automationId:rule.id,origin:'automated' as const,result:'success' as const,correlationId:event.correlationId,changedFields:['actionsApplied'],before:{actionsApplied:0},after:{actionsApplied:run.actionsApplied},eventId:executionEvent.id};
    await crmDb.domainEvents.add(executionEvent);
    await crmDb.automationRuns.add(run);await crmDb.auditLogs.add(audit);
   });
   runs.push(run);
  }catch(error){
   const failure:AutomationRun={...run,id:uuid(),finishedAt:new Date().toISOString(),status:'failure',reason:error instanceof Error?error.message:'Falha desconhecida',actionsApplied:0};
   await crmDb.automationRuns.put(failure);await recordDomainEvent({type:'automation.failed',entity:'automation',recordId:rule.id,actor:event.actor,origin:'automated',automationId:rule.id,correlationId:event.correlationId,payload:{ruleId:rule.id,eventId:event.id,error:failure.reason}});runs.push(failure);
  }
 }
 return runs;
}
function assertAutomationEffect(event:DomainEventRecord,resource:string,action:string):void{
 if(event.actor==='Sistema TP CRM'&&event.origin==='system'&&['activity.overdue','ticket.sla-risk','ticket.sla-breached','opportunity.stagnant','contract.renewal-soon','customer.at-risk','customer.no-recent-interaction'].includes(event.type)&&['activity','notification'].includes(resource)&&action==='create')return;
 if(!roleForActor(event.actor))throw new Error('Automação rejeitada: ator demonstrativo ausente ou inválido.');
 assertCanPerform(event.actor,resource,action);
}
async function seedIfNeeded():Promise<void>{await seedAutomationRules()}

export async function createManualTriggerEvent(trigger:string,recordId:string,actor:string):Promise<DomainEventRecord>{
 assertCanPerform(actor,'automation','execute');
 let entity='system',payload:Record<string,unknown>={id:recordId,name:recordId,owner:actor};
 if(trigger.startsWith('lead.')){entity='lead';const lead=await crmDb.leads.get(recordId);if(!lead)throw new Error('Lead não encontrado');payload={...lead,id:lead.id,name:lead.name,owner:lead.owner,company:lead.company}}
 else if(trigger.startsWith('opportunity.')){entity='opportunity';const deal=await crmDb.opportunities.get(Number(recordId));if(!deal)throw new Error('Oportunidade não encontrada');payload={...deal,id:String(deal.id),name:deal.company,company:deal.company,owner:deal.owner}}
 else if(trigger.startsWith('ticket.')){entity='ticket';const ticket=await crmDb.tickets.get(recordId);if(!ticket)throw new Error('Chamado não encontrado');payload={...ticket,id:ticket.id,name:ticket.title,owner:ticket.assignee}}
 else if(trigger.startsWith('customer.')){entity='company';const company=await crmDb.companies.get(recordId);if(!company)throw new Error('Empresa não encontrada');payload={...company,id:company.id,name:company.name,owner:company.owner,companyId:company.id}}
 else if(trigger.startsWith('contract.')){entity='contract';const contract=await crmDb.contracts.get(recordId);if(!contract)throw new Error('Contrato não encontrado');payload={...contract,id:contract.id,name:contract.name,companyId:contract.companyId,owner:actor}}
 const event=await recordDomainEvent({type:trigger,entity,recordId,actor,origin:'manual',payload});await executeAutomationsForEvent(event);return event;
}

/** Evaluates local temporal signals on app/module open; no background service is implied. */
export async function evaluateTemporalEvents(actor='Sistema TP CRM'):Promise<number>{
 const now=Date.now(),today=new Date(now).toISOString().slice(0,10),todayMidnight=Date.parse(`${today}T00:00:00.000Z`),slaPolicy=await readSlaPolicy();let emitted=0;
 const emit=async(input:Parameters<typeof recordDomainEvent>[0],key:string)=>{const event=await dispatchDomainEventOnce(input,key);if(event){emitted++;await executeAutomationsForEvent(event)}};
 const activities=await crmDb.activities.toArray();for(const item of activities)if(item.status==='Pendente'&&item.dueAt<today)await emit({type:'activity.overdue',entity:'activity',recordId:item.id,actor:item.owner||actor,origin:'system',payload:{...item,id:item.id,name:item.title,owner:item.owner}},`activity-overdue:${item.id}`);
 const tickets=await crmDb.tickets.toArray();for(const item of tickets){if(item.status==='Resolvido'||item.slaPausedAt)continue;const state=ticketSlaState(item,now,slaPolicy);if(state==='Em risco'||state==='Estourado'){const type=state==='Em risco'?'ticket.sla-risk':'ticket.sla-breached';await emit({type,entity:'ticket',recordId:item.id,actor:item.assignee||actor,origin:'system',payload:{...item,id:item.id,name:item.title,owner:item.assignee}},`${type}:${item.id}:${item.slaDueAt}`)}}
 const deals=await crmDb.opportunities.toArray();for(const item of deals){if(['Ganha','Perdida'].includes(item.stage))continue;const created=Date.parse(`${item.createdAt}T12:00:00Z`);if(Number.isFinite(created)&&todayMidnight-created>=14*86_400_000)await emit({type:'opportunity.stagnant',entity:'opportunity',recordId:String(item.id),actor:item.owner||actor,origin:'system',payload:{...item,id:String(item.id),name:item.company,company:item.company,owner:item.owner}},`opportunity-stagnant:${item.id}:${item.createdAt}`)}
 const contracts=await crmDb.contracts.toArray(),companies=await crmDb.companies.toArray();for(const contract of contracts){if(!['Ativo','Em renovação'].includes(contract.status))continue;const days=Math.ceil((Date.parse(`${contract.renewalDate}T12:00:00Z`)-Date.parse(`${today}T12:00:00Z`))/86_400_000);if(days<0||days>30)continue;const company=companies.find(item=>item.id===contract.companyId);await emit({type:'contract.renewal-soon',entity:'contract',recordId:contract.id,actor:company?.owner||actor,origin:'system',payload:{...contract,id:contract.id,name:contract.name,company:company?.name,companyId:contract.companyId,owner:company?.owner,daysToRenewal:days}},`contract-renewal:${contract.id}:${contract.renewalDate}`)}
 const [profiles,orders,surveys]=await Promise.all([crmDb.customerProfiles.toArray(),crmDb.orders.toArray(),crmDb.surveys.toArray()]);for(const company of companies){const profile=profiles.find(item=>item.companyId===company.id)??{companyId:company.id,onboardingStatus:'Não iniciado',lastInteractionAt:today} satisfies CustomerProfile;const relatedActivities=activities.filter(item=>item.companyId===company.id),relatedTickets=tickets.filter(item=>item.companyId===company.id);const health=calculateCustomerHealth({companyId:company.id,profile,contracts,orders,surveys,tickets:relatedTickets,activities:relatedActivities,today});if(health.classification==='Em risco')await emit({type:'customer.at-risk',entity:'company',recordId:company.id,actor:company.owner||actor,origin:'system',payload:{...company,id:company.id,name:company.name,companyId:company.id,owner:company.owner,healthScore:health.score,classification:health.classification}},`customer-at-risk:${company.id}:${profile.lastInteractionAt}`);const lastActivity=relatedActivities.filter(item=>item.status==='Concluída').map(item=>item.completedAt??item.dueAt).sort().pop()??profile.lastInteractionAt;const daysSince=Math.floor((todayMidnight-Date.parse(`${lastActivity}T12:00:00Z`))/86_400_000);if(daysSince>=30)await emit({type:'customer.no-recent-interaction',entity:'company',recordId:company.id,actor:company.owner||actor,origin:'system',payload:{...company,id:company.id,name:company.name,companyId:company.id,owner:company.owner,daysSinceInteraction:daysSince}},`customer-no-interaction:${company.id}:${lastActivity}`)}
 return emitted;
}
