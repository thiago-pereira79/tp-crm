import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { searchOpportunities, sumOpportunityValues } from '../domain';
import { convertLeadToContact, demoCoreData } from '../core';
import { crmDb, initializeCoreDatabase, saveCoreDatabase } from '../database';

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
