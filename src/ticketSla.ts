import type { TicketRecord } from './database';

const responseTargetHours:Record<TicketRecord['priority'],number>={Alta:4,Normal:8,Baixa:24};
const minute=60_000;
export type SlaState='No prazo'|'Em risco'|'Estourado'|'Pausado'|'Resolvido';
export type SlaMode='elapsed'|'business';
export type SlaPolicy={mode:SlaMode;timezone:string;weekdays:number[];startTime:string;endTime:string;holidays:string[]};
export const defaultSlaPolicy:SlaPolicy={mode:'elapsed',timezone:'America/Sao_Paulo',weekdays:[1,2,3,4,5],startTime:'09:00',endTime:'17:00',holidays:[]};

function localParts(epoch:number,timezone:string):{date:string;minutes:number;weekday:number}{
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',weekday:'short',hourCycle:'h23'}).formatToParts(new Date(epoch));
 const get=(type:string)=>parts.find(part=>part.type===type)?.value??'';
 const weekdays:Record<string,number>={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
 return {date:`${get('year')}-${get('month')}-${get('day')}`,minutes:Number(get('hour'))*60+Number(get('minute')),weekday:weekdays[get('weekday')]??0};
}
function clockMinutes(clock:string):number{const [hours,minutes]=clock.split(':').map(Number);return hours*60+minutes}
export function isBusinessMinute(epoch:number,policy:SlaPolicy):boolean{const local=localParts(epoch,policy.timezone);return policy.weekdays.includes(local.weekday)&&!policy.holidays.includes(local.date)&&local.minutes>=clockMinutes(policy.startTime)&&local.minutes<clockMinutes(policy.endTime)}
export function addBusinessMinutes(startAt:number,minutesToAdd:number,policy:SlaPolicy):number{
 let cursor=Math.ceil(startAt/minute)*minute,remaining=Math.max(0,Math.ceil(minutesToAdd)),iterations=0;
 while(remaining>0&&iterations<60*24*45){if(isBusinessMinute(cursor,policy))remaining--;cursor+=minute;iterations++}
 if(remaining>0)throw new Error('Não foi possível calcular o prazo útil dentro do limite de 45 dias.');
 return cursor;
}
export function businessMinutesBetween(startAt:number,endAt:number,policy:SlaPolicy):number{
 if(endAt<=startAt)return 0;let cursor=Math.ceil(startAt/minute)*minute,count=0,iterations=0;
 while(cursor<endAt&&iterations<60*24*45){if(isBusinessMinute(cursor,policy))count++;cursor+=minute;iterations++}
 return count;
}
export function slaDeadline(priority:TicketRecord['priority'],createdAt:string,policy:SlaPolicy=defaultSlaPolicy):string{
 const created=Date.parse(createdAt),hours=responseTargetHours[priority];
 const deadline=policy.mode==='business'?addBusinessMinutes(created,hours*60,policy):created+hours*3_600_000;
 return new Date(deadline).toISOString();
}
function policyForTicket(ticket:TicketRecord,policy:SlaPolicy):SlaPolicy{
 const legacyMode=ticket.slaMode??(ticket.slaPolicy?'business':'elapsed');
 return ticket.slaPolicy?{...policy,...ticket.slaPolicy,mode:legacyMode}: {...policy,mode:legacyMode};
}
export function ticketSlaState(ticket:TicketRecord,now=Date.now(),policy:SlaPolicy=defaultSlaPolicy):SlaState{
 if(ticket.status==='Resolvido')return 'Resolvido';
 if(ticket.slaPausedAt)return 'Pausado';
 const effective=policyForTicket(ticket,policy);
 const deadline=Date.parse(ticket.slaDueAt??slaDeadline(ticket.priority,ticket.createdAt,effective));
 if(now>=deadline)return 'Estourado';
 const remaining=effective.mode==='business'?businessMinutesBetween(now,deadline,effective)*minute:deadline-now;
 return remaining<=3_600_000?'Em risco':'No prazo';
}
export function toggleTicketSla(ticket:TicketRecord,now=Date.now(),policy:SlaPolicy=defaultSlaPolicy):Pick<TicketRecord,'slaDueAt'|'slaPausedAt'|'slaPausedMs'|'slaRemainingMinutes'>{
 const effective=policyForTicket(ticket,policy);
 if(!ticket.slaPausedAt){
  const due=Date.parse(ticket.slaDueAt??slaDeadline(ticket.priority,ticket.createdAt,effective));
  if(effective.mode==='business')return {slaDueAt:ticket.slaDueAt??new Date(due).toISOString(),slaPausedAt:new Date(now).toISOString(),slaPausedMs:ticket.slaPausedMs??0,slaRemainingMinutes:businessMinutesBetween(now,due,effective)};
  return {slaDueAt:ticket.slaDueAt??new Date(due).toISOString(),slaPausedAt:new Date(now).toISOString(),slaPausedMs:ticket.slaPausedMs??0};
 }
 const pausedMs=Math.max(0,now-Date.parse(ticket.slaPausedAt));
 if(effective.mode==='business')return {slaDueAt:new Date(addBusinessMinutes(now,ticket.slaRemainingMinutes??0,effective)).toISOString(),slaPausedAt:undefined,slaPausedMs:(ticket.slaPausedMs??0)+pausedMs,slaRemainingMinutes:undefined};
 const dueAt=Date.parse(ticket.slaDueAt??slaDeadline(ticket.priority,ticket.createdAt,effective))+pausedMs;
 return {slaDueAt:new Date(dueAt).toISOString(),slaPausedAt:undefined,slaPausedMs:(ticket.slaPausedMs??0)+pausedMs};
}
