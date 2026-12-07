import { crmDb } from './database';
import { defaultSlaPolicy, type SlaPolicy } from './ticketSla';
import type { AuditRecord, DomainEventRecord } from './governance';
import { assertCanPerform } from './authorization';

export async function readSlaPolicy():Promise<SlaPolicy>{
 const saved=await crmDb.metadata.get('sla-policy');if(!saved)return defaultSlaPolicy;
 try{const value=JSON.parse(saved.value) as Partial<SlaPolicy>;const policy={...defaultSlaPolicy,...value};if(!['elapsed','business'].includes(policy.mode)||!Array.isArray(policy.weekdays)||!Array.isArray(policy.holidays)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(policy.startTime)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(policy.endTime)||!policy.timezone) return defaultSlaPolicy;new Intl.DateTimeFormat('en-US',{timeZone:policy.timezone});if(policy.weekdays.some(day=>!Number.isInteger(day)||day<0||day>6)||policy.weekdays.length===0||policy.holidays.some(day=>!/^\d{4}-\d{2}-\d{2}$/.test(day)||new Date(`${day}T00:00:00.000Z`).toISOString().slice(0,10)!==day)||policy.startTime>=policy.endTime)return defaultSlaPolicy;return policy}catch{return defaultSlaPolicy}
}
export async function saveSlaPolicy(policy:SlaPolicy,actor:string):Promise<void>{
 assertCanPerform(actor,'slaPolicy','manage');
 const previous=await readSlaPolicy();const now=new Date().toISOString(),correlationId=crypto.randomUUID(),eventId=crypto.randomUUID();
 const event:DomainEventRecord={id:eventId,type:'sla.policy-updated',entity:'sla-policy',recordId:'sla-policy',occurredAt:now,origin:'manual',actor,correlationId,payload:{mode:policy.mode,timezone:policy.timezone,weekdays:policy.weekdays,startTime:policy.startTime,endTime:policy.endTime,holidayCount:policy.holidays.length}};
 const audit:AuditRecord={id:crypto.randomUUID(),entity:'sla-policy',recordId:'sla-policy',action:'sla.policy-updated',occurredAt:now,actor,origin:'manual',result:'success',correlationId,changedFields:Object.keys(policy),before:previous as unknown as Record<string,unknown>,after:policy as unknown as Record<string,unknown>,eventId};
 await crmDb.transaction('rw',[crmDb.metadata,crmDb.domainEvents,crmDb.auditLogs],async()=>{await crmDb.metadata.put({key:'sla-policy',value:JSON.stringify(policy)});await crmDb.domainEvents.add(event);await crmDb.auditLogs.add(audit)});
}
