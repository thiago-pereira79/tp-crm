import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { searchOpportunities, sumOpportunityValues } from '../domain';
import { convertLeadToContact, demoCoreData } from '../core';
import { crmDb, initializeCoreDatabase, saveCoreDatabase } from '../database';
import { calculateChurnRate, calculateCsat, calculateCustomerHealth, calculateMonthlyChurn, calculateNps, type ContractRecord, type SurveyRecord } from '../customerSuccess';
import { slaDeadline, ticketSlaState, toggleTicketSla } from '../ticketSla';

const records = [
  { id: 1, company: 'Atlas Tecnologia', owner: 'Mariana Costa', value: 2_400_000, stage: 'Negociação' },
  { id: 2, company: 'Orbe Consultoria', owner: 'Rafael Lima', value: 1_850_050, stage: 'Proposta' },
];

describe('opportunities', () => {
  it('sums values using integer cents', () => expect(sumOpportunityValues(records)).toBe(4_250_050));
  it('searches company and owner without case sensitivity', () => expect(searchOpportunities(records, 'MARIANA')).toHaveLength(1));
  it('converts a lead and links its contact to a matching company', () => {
    const result=convertLeadToContact(demoCoreData,'l-1',123);
    const contact=result.contacts.find(item=>item.email==='bruno@cobalto.example');
    expect(result.leads.find(item=>item.id==='l-1')?.stage).toBe('Convertido');
    expect(result.companies.find(item=>item.id===contact?.companyId)?.name).toBe('Cobalto Sistemas');
  });
  it('persists CRM core records in IndexedDB across reloads', async () => {
    await crmDb.delete();
    await crmDb.open();
    const seeded=await initializeCoreDatabase();
    expect(seeded.leads).toHaveLength(3);
    const changed={...seeded,leads:[...seeded.leads,{id:'test',name:'Teste',company:'Exemplo',email:'teste@example.test',source:'Teste',stage:'Novo' as const,owner:'QA'}]};
    await saveCoreDatabase(changed);
    const reloaded=await initializeCoreDatabase();
    expect(reloaded.leads.some(item=>item.id==='test')).toBe(true);
    await crmDb.delete();
  });
  it('creates and updates local activities and tickets in IndexedDB', async () => {
    await crmDb.delete();
    await crmDb.open();
    await crmDb.activities.add({id:'activity-test',title:'Retorno',kind:'Ligação',dueAt:'2026-12-06',related:'Atlas',owner:'QA',status:'Pendente'});
    await crmDb.tickets.add({id:'ticket-test',title:'Acesso',customer:'Atlas',priority:'Alta',status:'Aberto',assignee:'QA',createdAt:'2026-12-06T12:00:00.000Z'});
    await crmDb.activities.update('activity-test',{status:'Concluída'});
    await crmDb.tickets.update('ticket-test',{status:'Resolvido'});
    expect((await crmDb.activities.get('activity-test'))?.status).toBe('Concluída');
    expect((await crmDb.tickets.get('ticket-test'))?.status).toBe('Resolvido');
    await crmDb.delete();
  });
  it('does not duplicate a contact email when converting a lead', () => {
    const existing={id:'existing',name:'Bruno Martins',email:'bruno@cobalto.example',companyId:'c-1',role:'',owner:'Mariana Costa'};
    const result=convertLeadToContact({...demoCoreData,contacts:[...demoCoreData.contacts,existing]},'l-1',456);
    expect(result.contacts.filter(item=>item.email===existing.email)).toHaveLength(1);
    expect(result.leads.find(item=>item.id==='l-1')?.stage).toBe('Convertido');
  });
});

describe('customer success rules',()=>{
  const survey=(kind:SurveyRecord['kind'],score:number,id:string):SurveyRecord=>({id,companyId:'c-1',kind,score,comment:'',createdAt:'2026-12-01'});
  it('calculates NPS and CSAT from valid responses only',()=>{
    expect(calculateNps([survey('NPS',10,'a'),survey('NPS',9,'b'),survey('NPS',6,'c'),survey('NPS',2,'d')])).toBe(0);
    expect(calculateCsat([survey('CSAT',5,'a'),survey('CSAT',4,'b'),survey('CSAT',3,'c'),survey('CSAT',8,'invalid')])).toBe(67);
    expect(calculateNps([])).toBeNull();
  });
  it('calculates explainable health using related purchases, surveys, tickets and overdue activities',()=>{
    const health=calculateCustomerHealth({companyId:'c-1',today:'2026-12-06',profile:{companyId:'c-1',onboardingStatus:'Concluído',lastInteractionAt:'2026-12-02'},contracts:[{id:'co',companyId:'c-1',name:'Anual',valueCents:1_000_000,startDate:'2026-01-01',renewalDate:'2027-02-01',status:'Ativo'}],orders:[{id:'o',companyId:'c-1',number:'TP-1',totalCents:2_000_000,orderDate:'2026-11-01',status:'Concluído'}],surveys:[survey('NPS',10,'a')],tickets:[{id:'t',title:'Problema',customer:'Atlas',companyId:'c-1',priority:'Alta',status:'Aberto',assignee:'QA',createdAt:'2026-12-01'}],activities:[{id:'a',title:'Retorno',kind:'Ligação',dueAt:'2026-12-01',related:'Atlas',companyId:'c-1',owner:'QA',status:'Pendente'}]});
    expect(health.score).toBe(90);
    expect(health.classification).toBe('Saudável');
    expect(health.openTickets).toBe(1);
    expect(health.overdueActivities).toBe(1);
    expect(health.factors.find(f=>f.key==='support')?.score).toBe(8);
  });
  it('calculates churn against the starting active customer cohort',()=>{
    const contracts:ContractRecord[]=[{id:'a',companyId:'c-1',name:'A',valueCents:1,startDate:'2026-01-01',renewalDate:'2027-01-01',status:'Cancelado',cancelledAt:'2026-12-05'},{id:'a2',companyId:'c-1',name:'A2',valueCents:1,startDate:'2026-02-01',renewalDate:'2027-02-01',status:'Cancelado',cancelledAt:'2026-12-05'},{id:'b',companyId:'c-2',name:'B',valueCents:1,startDate:'2026-01-01',renewalDate:'2027-01-01',status:'Ativo'}];
    expect(calculateChurnRate(['c-1','c-2'],['c-1'])).toBe(50);
    expect(calculateMonthlyChurn(contracts,'2026-12-01')).toBe(50);
    expect(calculateChurnRate([],[])).toBeNull();
  });
});

describe('ticket SLA rules',()=>{
  const createdAt='2026-12-01T00:00:00.000Z';
  const ticket={id:'t-1',title:'Acesso',customer:'Atlas',priority:'Alta' as const,status:'Aberto' as const,assignee:'QA',createdAt};
  it('assigns a response deadline by priority and detects risk and breach',()=>{
    expect(slaDeadline('Alta',createdAt)).toBe('2026-12-01T04:00:00.000Z');
    expect(slaDeadline('Normal',createdAt)).toBe('2026-12-01T08:00:00.000Z');
    expect(ticketSlaState({...ticket,slaDueAt:slaDeadline('Alta',createdAt)},Date.parse('2026-12-01T03:30:00Z'))).toBe('Em risco');
    expect(ticketSlaState({...ticket,slaDueAt:slaDeadline('Alta',createdAt)},Date.parse('2026-12-01T04:01:00Z'))).toBe('Estourado');
  });
  it('pauses and resumes elapsed SLA time and closes the clock on resolution',()=>{
    const dueAt=slaDeadline('Alta',createdAt);
    const paused=toggleTicketSla({...ticket,slaDueAt:dueAt},Date.parse('2026-12-01T01:00:00Z'));
    expect(ticketSlaState({...ticket,...paused,slaDueAt:dueAt},Date.parse('2026-12-01T05:00:00Z'))).toBe('Pausado');
    const resumed=toggleTicketSla({...ticket,...paused,slaDueAt:dueAt},Date.parse('2026-12-01T01:10:00Z'));
    expect(resumed.slaDueAt).toBe('2026-12-01T04:10:00.000Z');
    expect(resumed.slaPausedMs).toBe(600_000);
    expect(ticketSlaState({...ticket,status:'Resolvido'})).toBe('Resolvido');
  });
});
