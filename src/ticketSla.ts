import type { TicketRecord } from './database';

const responseTargetHours:Record<TicketRecord['priority'],number>={Alta:4,Normal:8,Baixa:24};
export type SlaState='No prazo'|'Em risco'|'Estourado'|'Pausado'|'Resolvido';

export function slaDeadline(priority:TicketRecord['priority'],createdAt:string):string{
  return new Date(Date.parse(createdAt)+responseTargetHours[priority]*3_600_000).toISOString();
}

export function ticketSlaState(ticket:TicketRecord,now=Date.now()):SlaState{
  if(ticket.status==='Resolvido')return 'Resolvido';
  if(ticket.slaPausedAt)return 'Pausado';
  const deadline=Date.parse(ticket.slaDueAt??slaDeadline(ticket.priority,ticket.createdAt));
  const remaining=deadline-now;
  if(remaining<=0)return 'Estourado';
  return remaining<=3_600_000?'Em risco':'No prazo';
}

export function toggleTicketSla(ticket:TicketRecord,now=Date.now()):Pick<TicketRecord,'slaDueAt'|'slaPausedAt'|'slaPausedMs'>{
  if(!ticket.slaPausedAt)return {slaDueAt:ticket.slaDueAt??slaDeadline(ticket.priority,ticket.createdAt),slaPausedAt:new Date(now).toISOString(),slaPausedMs:ticket.slaPausedMs??0};
  const pausedMs=Math.max(0,now-Date.parse(ticket.slaPausedAt));
  const dueAt=Date.parse(ticket.slaDueAt??slaDeadline(ticket.priority,ticket.createdAt))+pausedMs;
  return {slaDueAt:new Date(dueAt).toISOString(),slaPausedAt:undefined,slaPausedMs:(ticket.slaPausedMs??0)+pausedMs};
}
