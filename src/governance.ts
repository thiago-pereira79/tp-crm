import { crmDb } from './database';
import type { Table } from 'dexie';

export type EventOrigin='manual'|'automated'|'system';
export type DomainEventRecord={id:string;type:string;entity:string;recordId:string;occurredAt:string;origin:EventOrigin;actor:string;correlationId:string;payload:Record<string,unknown>;processedAt?:string;depth?:number};
export type AuditRecord={id:string;entity:string;recordId:string;action:string;occurredAt:string;actor:string;origin:EventOrigin;result:'success'|'failure';correlationId:string;changedFields:string[];before?:Record<string,unknown>;after?:Record<string,unknown>;eventId?:string;error?:string};
export type NotificationCategory='Comercial'|'Customer Success'|'Atendimento'|'SLA'|'Atividades'|'Automações'|'Qualidade de dados'|'Sistema';
export type NotificationRecord={id:string;dedupeKey:string;title:string;message:string;category:NotificationCategory;priority:'Baixa'|'Normal'|'Alta';status:'Não lida'|'Lida';createdAt:string;relatedEntity?:string;relatedId?:string;recipient?:string;eventId?:string};
export type RuleCondition={field:string;operator:'equals'|'notEquals'|'contains'|'greaterThan'|'lessThan'|'exists';value?:string|number|boolean};
export type RuleAction={type:'CreateActivity'|'CreateNotification'|'AddTag'|'AssignOwner'|'Escalate';title:string;message?:string;owner?:string;tag?:string};
export type AutomationRule={id:string;name:string;description:string;trigger:string;logic:'AND'|'OR';conditions:RuleCondition[];actions:RuleAction[];active:boolean;archived:boolean;updatedAt:string;builtIn?:boolean;maxRunsPerDay?:number};
export type AutomationRun={id:string;ruleId:string;eventId:string;startedAt:string;finishedAt:string;status:'success'|'skipped'|'failure'|'simulated';reason?:string;actionsApplied:number;correlationId:string};
const id=()=>crypto.randomUUID();
const sensitiveKey=/(password|token|secret|credential|authorization)/i;
function safeSnapshot(value:Record<string,unknown>|undefined):Record<string,unknown>|undefined{
 if(!value)return undefined;
 return Object.fromEntries(Object.entries(value).filter(([key])=>!sensitiveKey.test(key)).map(([key,item])=>[key,item&&typeof item==='object'&&!Array.isArray(item)?safeSnapshot(item as Record<string,unknown>):item]));
}
export type NewDomainEvent=Omit<DomainEventRecord,'id'|'occurredAt'|'correlationId'|'payload'|'depth'|'processedAt'>&{id?:string;occurredAt?:string;correlationId?:string;payload?:Record<string,unknown>;before?:Record<string,unknown>;after?:Record<string,unknown>;changedFields?:string[];result?:'success'|'failure';error?:string;depth?:number};
/** Atomically applies a local mutation and persists its corresponding domain event and audit record. */
export async function persistDomainMutation<T>(input:NewDomainEvent,tables:Table[],mutation:()=>Promise<T>):Promise<{event:DomainEventRecord;result:T}>{
 const occurredAt=input.occurredAt??new Date().toISOString();
 const event:DomainEventRecord={id:input.id??id(),type:input.type,entity:input.entity,recordId:input.recordId,occurredAt,origin:input.origin,actor:input.actor,correlationId:input.correlationId??id(),payload:safeSnapshot(input.payload)??{},depth:input.depth??0};
 const audit:AuditRecord={id:id(),entity:event.entity,recordId:event.recordId,action:event.type,occurredAt,actor:event.actor,origin:event.origin,result:input.result??'success',correlationId:event.correlationId,changedFields:input.changedFields??[],before:safeSnapshot(input.before),after:safeSnapshot(input.after),eventId:event.id,error:input.error};
 const result=await crmDb.transaction('rw',[...tables,crmDb.domainEvents,crmDb.auditLogs],async()=>{const value=await mutation();await crmDb.domainEvents.add(event);await crmDb.auditLogs.add(audit);return value});
 return {event,result};
}
/** Persists an event and audit entry together after an already-successful mutation. */
export async function recordDomainEvent(input:NewDomainEvent):Promise<DomainEventRecord>{
 return (await persistDomainMutation(input,[],async()=>undefined)).event;
}
export async function dispatchDomainEventOnce(input:NewDomainEvent,key:string):Promise<DomainEventRecord|undefined>{
 const occurredAt=input.occurredAt??new Date().toISOString();
 const event:DomainEventRecord={id:input.id??id(),type:input.type,entity:input.entity,recordId:input.recordId,occurredAt,origin:input.origin,actor:input.actor,correlationId:input.correlationId??id(),payload:safeSnapshot(input.payload)??{},depth:input.depth??0};
 const audit:AuditRecord={id:id(),entity:event.entity,recordId:event.recordId,action:event.type,occurredAt,actor:event.actor,origin:event.origin,result:input.result??'success',correlationId:event.correlationId,changedFields:input.changedFields??[],before:safeSnapshot(input.before),after:safeSnapshot(input.after),eventId:event.id,error:input.error};
 const metadataKey=`event-once:${key}`;
 return crmDb.transaction('rw',crmDb.domainEvents,crmDb.auditLogs,crmDb.metadata,async()=>{
  if(await crmDb.metadata.get(metadataKey))return undefined;
  await crmDb.domainEvents.add(event);await crmDb.auditLogs.add(audit);await crmDb.metadata.add({key:metadataKey,value:event.id});return event;
 });
}
export async function addNotification(input:Omit<NotificationRecord,'id'|'createdAt'|'status'>&{id?:string;createdAt?:string;status?:NotificationRecord['status']}):Promise<boolean>{
 const item:NotificationRecord={...input,id:input.id??id(),createdAt:input.createdAt??new Date().toISOString(),status:input.status??'Não lida'};
 try{await crmDb.notifications.add(item);return true}catch(error){if(error instanceof Error&&error.name==='ConstraintError')return false;throw error}
}
export async function seedAutomationRules():Promise<void>{
 const now=new Date().toISOString();
 const defaults:AutomationRule[]=[
  {id:'auto-first-contact',name:'Primeiro contato',description:'Lead criado gera tarefa para o responsável.',trigger:'lead.created',logic:'AND',conditions:[],actions:[{type:'CreateActivity',title:'Primeiro contato: {{name}}',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-hot-lead',name:'Lead prioritário',description:'Lead quente gera notificação ao responsável.',trigger:'lead.hot',logic:'AND',conditions:[],actions:[{type:'CreateNotification',title:'Lead prioritário: {{name}}',message:'Lead quente aguardando contato.',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-proposal-followup',name:'Follow-up de proposta',description:'Avanço para proposta cria acompanhamento.',trigger:'opportunity.proposal',logic:'AND',conditions:[],actions:[{type:'CreateActivity',title:'Acompanhar proposta: {{company}}',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-opportunity-stalled',name:'Oportunidade estagnada',description:'Oportunidade aberta sem avanço por 14 dias gera alerta.',trigger:'opportunity.stagnant',logic:'AND',conditions:[],actions:[{type:'CreateNotification',title:'Oportunidade estagnada: {{company}}',message:'Registro sem movimentação por 14 dias.',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-won-onboarding',name:'Onboarding após venda',description:'Oportunidade ganha cria atividade de onboarding.',trigger:'opportunity.won',logic:'AND',conditions:[],actions:[{type:'CreateActivity',title:'Iniciar onboarding: {{company}}',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-customer-risk',name:'Retenção de cliente em risco',description:'Cliente em risco gera tarefa de retenção.',trigger:'customer.at-risk',logic:'AND',conditions:[],actions:[{type:'CreateActivity',title:'Plano de retenção: {{name}}',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-customer-inactive',name:'Cliente sem interação recente',description:'Cliente sem interação por 30 dias gera lembrete.',trigger:'customer.no-recent-interaction',logic:'AND',conditions:[],actions:[{type:'CreateNotification',title:'Contato pendente: {{name}}',message:'Cliente sem interação registrada há 30 dias.',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-contract-renewal',name:'Lembrete de renovação',description:'Contrato próximo da renovação gera notificação.',trigger:'contract.renewal-soon',logic:'AND',conditions:[],actions:[{type:'CreateNotification',title:'Renovação próxima: {{name}}',message:'Contrato vence em breve.'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-sla-risk',name:'SLA próximo do vencimento',description:'Chamado em risco gera notificação ao responsável.',trigger:'ticket.sla-risk',logic:'AND',conditions:[],actions:[{type:'CreateNotification',title:'SLA em risco: {{name}}',message:'Chamado próximo do vencimento.',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-sla-paused',name:'Confirmação de pausa do SLA',description:'Pausa do relógio gera notificação local ao responsável.',trigger:'ticket.sla-paused',logic:'AND',conditions:[],actions:[{type:'CreateNotification',title:'SLA pausado: {{name}}',message:'O relógio do SLA foi pausado.',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-sla-resumed',name:'Confirmação de retomada do SLA',description:'Retomada do relógio gera notificação local ao responsável.',trigger:'ticket.sla-resumed',logic:'AND',conditions:[],actions:[{type:'CreateNotification',title:'SLA retomado: {{name}}',message:'O relógio do SLA foi retomado.',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
  {id:'auto-sla-escalation',name:'Escalonamento demonstrativo de SLA',description:'Violação de SLA registra escalonamento local.',trigger:'ticket.sla-breached',logic:'AND',conditions:[],actions:[{type:'Escalate',title:'Escalonamento de SLA: {{name}}',owner:'{{owner}}'}],active:true,archived:false,updatedAt:now,builtIn:true,maxRunsPerDay:100},
 ];
 await crmDb.transaction('rw',crmDb.automationRules,crmDb.metadata,async()=>{for(const rule of defaults)if(!await crmDb.automationRules.get(rule.id))await crmDb.automationRules.add(rule);await crmDb.metadata.put({key:'automation-seed-v1',value:'1'})});
}
