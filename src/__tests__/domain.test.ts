import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { describe, expect, it, vi } from 'vitest';
import { searchOpportunities, sumOpportunityValues } from '../domain';
import { convertLeadToContact, demoCoreData } from '../core';
import { crmDb, initializeCoreDatabase } from '../database';
import { calculateChurnRate, calculateCsat, calculateCustomerHealth, calculateMonthlyChurn, calculateNps, type ContractRecord, type SurveyRecord } from '../customerSuccess';
import { slaDeadline, ticketSlaState, toggleTicketSla, type SlaPolicy } from '../ticketSla';
import { calculateLeadScore } from '../leadScoring';
import { calculateCampaignMetrics, type CampaignRecord } from '../campaigns';
import { calculateAbc, calculateRfm, filterBySegment, type SegmentCandidate } from '../intelligence';
import type { SavedSegment } from '../intelligence';
import { buildCsv, escapeCsvCell } from '../csv';
import { recordDomainEvent, type AutomationRule } from '../governance';
import { persistCoreMutation } from '../governance';
import { executeAutomationsForEvent, evaluateLeadScoreAfterActivityChange, matchesConditions, simulateRule } from '../automationEngine';
import { validateRuleConfiguration } from '../automationRules';
import { evaluateTemporalEvents } from '../automationEngine';
import { calculateDataQuality, findDuplicateCandidates, mergeDuplicateRecords } from '../dataQuality';
import { importCsvPreview, parseCsv, previewCsvImport } from '../csvImport';
import { eligibleCampaignLeads } from '../campaignAudience';
import { exportCrmBackup, restoreCrmBackup, validateCrmBackup, restoreOriginalDemoDatabase } from '../backup';
import { assignOpportunityOwner, moveOpportunity } from '../opportunityMutations';
import { deleteSegmentPreservingCampaigns, markAllNotificationsRead, persistCampaignRecord, persistSegmentRecord, setActivityStatus, setContractStatus, setTicketStatus, toggleTicketSlaState } from '../auditedMutations';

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
    await persistCoreMutation(seeded,changed,'Mariana Costa');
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

describe('opportunity loss reason and audit',()=>{
 const deal={id:801,company:'Conta de teste',owner:'Rafael Lima',value:125000,stage:'Proposta',color:'slate',createdAt:'2026-12-01'};
 it('requires a valid reason and a description for Other before any mutation',async()=>{
  await crmDb.delete();await crmDb.open();await crmDb.opportunities.add(deal);
  await expect(moveOpportunity(deal.id,'Perdida','Rafael Lima')).rejects.toThrow(/motivo válido/);
  await expect(moveOpportunity(deal.id,'Perdida','Rafael Lima','Outros','  ')).rejects.toThrow(/Descreva/);
  expect(await crmDb.opportunities.get(deal.id)).toMatchObject({stage:'Proposta'});
  expect(await crmDb.domainEvents.count()).toBe(0);expect(await crmDb.auditLogs.count()).toBe(0);
  await crmDb.delete();
 });
 it.each([['Preço',undefined],['Outros','Integração necessária não disponível']])('persists loss reason, full snapshots and preserves history after reopening: %s',async(reason,description)=>{
  await crmDb.delete();await crmDb.open();await crmDb.opportunities.add(deal);
  const lost=await moveOpportunity(deal.id,'Perdida','Rafael Lima',reason,description);
  expect(lost?.event).toMatchObject({type:'opportunity.lost',entity:'opportunity',recordId:String(deal.id),actor:'Rafael Lima',origin:'manual'});
  const closed=await crmDb.opportunities.get(deal.id) as (typeof deal & {lossReason:string;lossReasonDetails?:string;lossHistory:Array<{reason:string;actor:string}>});
  expect(closed).toMatchObject({stage:'Perdida',lossReason:reason,lossReasonDetails:description,lossHistory:[{reason,actor:'Rafael Lima'}]});
  const audit=(await crmDb.auditLogs.toArray()).find(row=>row.eventId===lost!.event.id);
  expect(audit).toMatchObject({action:'opportunity.lost',changedFields:expect.arrayContaining(['stage','lossReason','lossHistory']),before:{stage:'Proposta'},after:{stage:'Perdida',lossReason:reason},result:'success'});
  await moveOpportunity(deal.id,'Negociação','Rafael Lima');
  const reopened=await crmDb.opportunities.get(deal.id) as typeof closed;
  expect(reopened.stage).toBe('Negociação');expect(reopened.lossReason).toBeUndefined();expect(reopened.lossHistory).toHaveLength(1);
  expect(await crmDb.domainEvents.where('recordId').equals(String(deal.id)).count()).toBe(2);
  await crmDb.delete();
 });
 it('does not close a deal when a non-authorized actor attempts the mutation',async()=>{
  await crmDb.delete();await crmDb.open();await crmDb.opportunities.add(deal);
  await expect(moveOpportunity(deal.id,'Perdida','Pedro Alves','Preço')).rejects.toThrow(/não autorizada/);
  expect(await crmDb.opportunities.get(deal.id)).toMatchObject({stage:'Proposta'});
  expect(await crmDb.domainEvents.count()).toBe(0);expect(await crmDb.auditLogs.count()).toBe(0);
  await crmDb.delete();
 });
 it('records proposal, owner reassignment and loss with complete before/after snapshots',async()=>{
  await crmDb.delete();await crmDb.open();await crmDb.opportunities.add(deal);
  await moveOpportunity(deal.id,'Negociação','Rafael Lima');await moveOpportunity(deal.id,'Proposta','Rafael Lima');
  await assignOpportunityOwner(deal.id,'Camila Nunes','Rafael Lima');
  const rows=await crmDb.auditLogs.toArray();
  const byAction=Object.fromEntries(rows.map(row=>[row.action,row]));
  expect(Object.keys(byAction).sort()).toEqual(['opportunity.assigned','opportunity.proposal','opportunity.stage-changed'].sort());
  expect(byAction['opportunity.proposal']).toMatchObject({changedFields:expect.arrayContaining(['stage']),before:{stage:'Negociação'},after:{stage:'Proposta'},actor:'Rafael Lima'});
  expect(byAction['opportunity.assigned']).toMatchObject({changedFields:['owner'],before:{owner:'Rafael Lima'},after:{owner:'Camila Nunes'}});
  await crmDb.delete();
 });
 it('rolls back opportunity stage and event when audit persistence fails',async()=>{
  await crmDb.delete();await crmDb.open();await crmDb.opportunities.add(deal);
  const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('audit unavailable'));
  await expect(moveOpportunity(deal.id,'Perdida','Rafael Lima','Preço')).rejects.toThrow('audit unavailable');
  expect(await crmDb.opportunities.get(deal.id)).toMatchObject({stage:'Proposta'});expect(await crmDb.domainEvents.count()).toBe(0);expect(await crmDb.auditLogs.count()).toBe(0);
  spy.mockRestore();await crmDb.delete();
 });
});

describe('Core audit mutation variants',()=>{
 const empty={leads:[],contacts:[],companies:[]};
 it('audits lead archive and physical deletion without cascading unrelated rows',async()=>{
  await crmDb.delete();await crmDb.open();
  const lead={id:'lead-variant',name:'Lead QA',company:'Acme',email:'lead@acme.example',source:'Site',stage:'Novo' as const,owner:'Rafael Lima'};
  await persistCoreMutation(empty,{...empty,leads:[lead]},'Mariana Costa');
  await persistCoreMutation({...empty,leads:[lead]},{...empty,leads:[{...lead,archived:true}]},'Mariana Costa');
  const archive=(await crmDb.auditLogs.toArray()).find(row=>row.action==='lead.archived');
  expect(archive).toMatchObject({before:{stage:'Novo'},after:{archived:true},changedFields:['archived'],result:'success'});expect(archive?.before).not.toHaveProperty('archived');
  await persistCoreMutation({...empty,leads:[{...lead,archived:true}]},empty,'Mariana Costa');
  expect(await crmDb.leads.get(lead.id)).toBeUndefined();
  expect((await crmDb.auditLogs.toArray()).filter(row=>row.recordId===lead.id).map(row=>row.action).sort()).toEqual(['lead.created','lead.archived','lead.deleted'].sort());
  expect(await crmDb.contacts.count()).toBe(0);expect(await crmDb.companies.count()).toBe(0);
  await crmDb.delete();
 });
 it('preserves lead references and rolls back attempted physical deletion',async()=>{
  await crmDb.delete();await crmDb.open();const lead={id:'lead-linked',name:'Lead linked',company:'Acme',email:'linked@acme.example',source:'Site',stage:'Novo' as const,owner:'QA'};
  await crmDb.leads.add(lead);await crmDb.activities.add({id:'linked-activity',title:'Follow-up',kind:'Ligação',dueAt:'2026-12-10',related:lead.company,leadId:lead.id,owner:'QA',status:'Pendente'});
  await expect(persistCoreMutation({...empty,leads:[lead]},empty,'Mariana Costa')).rejects.toThrow(/vinculadas/);
  expect(await crmDb.leads.get(lead.id)).toBeDefined();expect(await crmDb.activities.get('linked-activity')).toMatchObject({leadId:lead.id});expect(await crmDb.auditLogs.count()).toBe(0);expect(await crmDb.domainEvents.count()).toBe(0);
  await crmDb.delete();
 });
 it.each(['contact','company'] as const)('persists %s edit snapshots and preserves non-form fields',async(kind)=>{
  await crmDb.delete();await crmDb.open();
  const before=kind==='contact'?{...empty,companies:[{id:'c-edit',name:'Acme',segment:'Tech',owner:'QA',archived:true}],contacts:[{id:'ct-edit',name:'Ana',email:'ana@acme.example',companyId:'c-edit',role:'Finance',owner:'QA',archived:true}]}:{...empty,companies:[{id:'co-edit',name:'Acme',segment:'Tech',owner:'QA',archived:true}]};
  const after=kind==='contact'?{...before,contacts:before.contacts.map(row=>({...row,name:'Ana Souza'}))}:{...before,companies:before.companies.map(row=>({...row,segment:'Serviços'}))};
  await persistCoreMutation(empty,before,'Mariana Costa');await persistCoreMutation(before,after,'Mariana Costa');
  const record=kind==='contact'?await crmDb.contacts.get('ct-edit'):await crmDb.companies.get('co-edit');
  expect(record).toMatchObject({archived:true,...(kind==='contact'?{name:'Ana Souza'}:{segment:'Serviços'})});
  const audit=(await crmDb.auditLogs.toArray()).find(row=>row.action===`${kind}.updated`);
  expect(audit).toMatchObject({before:{archived:true},after:{archived:true},changedFields:[kind==='contact'?'name':'segment'],actor:'Mariana Costa'});
  await crmDb.delete();
 });
 it.each(['contact','company'] as const)('archives %s without breaking linked records and records snapshots',async(kind)=>{
  await crmDb.delete();await crmDb.open();
  const company={id:'archive-company',name:'Archive Co',segment:'Tech',owner:'Mariana Costa'};
  const contact={id:'archive-contact',name:'Ana',email:'ana@example.test',companyId:company.id,role:'Finance',owner:'Mariana Costa'};
  const before=kind==='contact'?{leads:[],contacts:[contact],companies:[company]}:{leads:[],contacts:[contact],companies:[company]};
  await persistCoreMutation(empty,before,'Mariana Costa');
  const after=kind==='contact'?{...before,contacts:[{...contact,archived:true}]}:{...before,companies:[{...company,archived:true}]};
  await persistCoreMutation(before,after,'Mariana Costa');
  const row=kind==='contact'?await crmDb.contacts.get(contact.id):await crmDb.companies.get(company.id);
  expect(row).toMatchObject({archived:true});
  if(kind==='contact')expect(await crmDb.contacts.get(contact.id)).toMatchObject({companyId:company.id});
  else expect(await crmDb.contacts.get(contact.id)).toMatchObject({companyId:company.id});
  const audit=(await crmDb.auditLogs.toArray()).find(item=>item.action===`${kind}.archived`);
  expect(audit).toMatchObject({actor:'Mariana Costa',profile:'Administrador',origin:'manual',result:'success',after:{archived:true},changedFields:['archived']});expect(audit?.before).not.toHaveProperty('archived');
  expect((await crmDb.domainEvents.toArray()).some(item=>item.id===audit?.eventId&&item.type===`${kind}.archived`)).toBe(true);
  await crmDb.delete();
 });
});

describe('audit mutation service variants',()=>{
 it.each([['Pendente','Concluída','activity.completed'],['Concluída','Pendente','activity.updated']] as const)('audits activity transition %s → %s',async(from,to,eventType)=>{
  await crmDb.delete();await crmDb.open();const item={id:'activity-status',title:'Call',kind:'Follow-up',dueAt:'2026-12-07',related:'Acme',owner:'Mariana Costa',status:from,completedAt:from==='Concluída'?'2026-12-06T12:00:00.000Z':undefined} as const;await crmDb.activities.add(item);
  const at='2026-12-07T15:00:00.000Z';const {event}=await setActivityStatus(item,to,'Mariana Costa',at);
  expect(await crmDb.activities.get(item.id)).toMatchObject({status:to,...(to==='Concluída'?{completedAt:at}:{})});if(to==='Pendente')expect(await crmDb.activities.get(item.id)).not.toHaveProperty('completedAt');
  const audit=(await crmDb.auditLogs.toArray()).find(row=>row.eventId===event.id);expect(event.type).toBe(eventType);expect(audit).toMatchObject({actor:'Mariana Costa',profile:'Administrador',before:{status:from},after:{status:to},changedFields:expect.arrayContaining(['status']),result:'success'});
  await crmDb.delete();
 });
 it('audits first response and resolved status and rolls back if audit write fails',async()=>{
  await crmDb.delete();await crmDb.open();const ticket={id:'ticket-status',title:'Acesso',customer:'Acme',priority:'Alta' as const,status:'Aberto' as const,assignee:'Mariana Costa',createdAt:'2026-12-07T10:00:00.000Z'};await crmDb.tickets.add(ticket);
  const first=await setTicketStatus(ticket,'Em atendimento','Mariana Costa','2026-12-07T11:00:00.000Z');expect(first.event.type).toBe('ticket.first-response');
  const active=await crmDb.tickets.get(ticket.id);expect(active?.firstResponseAt).toBe('2026-12-07T11:00:00.000Z');
  const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('audit unavailable'));
  await expect(setTicketStatus(active!,'Resolvido','Mariana Costa','2026-12-07T12:00:00.000Z')).rejects.toThrow('audit unavailable');
  expect(await crmDb.tickets.get(ticket.id)).toMatchObject({status:'Em atendimento',firstResponseAt:'2026-12-07T11:00:00.000Z'});expect(await crmDb.domainEvents.where('type').equals('ticket.resolved').count()).toBe(0);spy.mockRestore();
  const done=await setTicketStatus(active!,'Resolvido','Mariana Costa','2026-12-07T12:00:00.000Z');const audit=(await crmDb.auditLogs.toArray()).find(row=>row.eventId===done.event.id);expect(audit).toMatchObject({before:{status:'Em atendimento',firstResponseAt:'2026-12-07T11:00:00.000Z'},after:{status:'Resolvido',firstResponseAt:'2026-12-07T11:00:00.000Z',resolvedAt:'2026-12-07T12:00:00.000Z'}});await crmDb.delete();
 });
 it('audits SLA pause and resume with controlled timestamps and rollback',async()=>{
  await crmDb.delete();await crmDb.open();const ticket={id:'ticket-sla-snap',title:'SLA',customer:'Acme',priority:'Alta' as const,status:'Aberto' as const,assignee:'Mariana Costa',createdAt:'2026-12-07T08:00:00.000Z',slaDueAt:'2026-12-07T12:00:00.000Z'};await crmDb.tickets.add(ticket);const policy={mode:'elapsed',timezone:'America/Sao_Paulo',weekdays:[1,2,3,4,5],startTime:'09:00',endTime:'18:00',holidays:[]} as SlaPolicy;
  const paused=await toggleTicketSlaState(ticket,'Mariana Costa',Date.parse('2026-12-07T10:00:00.000Z'),policy);expect(paused.event.type).toBe('ticket.sla-paused');expect(await crmDb.tickets.get(ticket.id)).toMatchObject({slaPausedAt:'2026-12-07T10:00:00.000Z'});
  const pausedTicket=await crmDb.tickets.get(ticket.id);const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('audit unavailable'));await expect(toggleTicketSlaState(pausedTicket!,'Mariana Costa',Date.parse('2026-12-07T11:00:00.000Z'),policy)).rejects.toThrow('audit unavailable');expect(await crmDb.tickets.get(ticket.id)).toEqual(pausedTicket);spy.mockRestore();
  const resumed=await toggleTicketSlaState(pausedTicket!,'Mariana Costa',Date.parse('2026-12-07T11:00:00.000Z'),policy);expect(resumed.event.type).toBe('ticket.sla-resumed');expect((await crmDb.auditLogs.toArray()).find(row=>row.eventId===resumed.event.id)).toMatchObject({before:{slaPausedAt:'2026-12-07T10:00:00.000Z'},after:{slaPausedAt:undefined,slaDueAt:'2026-12-07T13:00:00.000Z'}});await crmDb.delete();
 });
 it('audits contract cancellation and reactivation snapshots',async()=>{
  await crmDb.delete();await crmDb.open();const contract:ContractRecord={id:'contract-status',companyId:'co',name:'Annual',valueCents:12000,startDate:'2026-01-01',renewalDate:'2027-01-01',status:'Ativo'};await crmDb.contracts.add(contract);
  const cancelled=await setContractStatus(contract,'Cancelado','Julia Martins','2026-12-07');expect(await crmDb.contracts.get(contract.id)).toMatchObject({status:'Cancelado',cancelledAt:'2026-12-07'});expect((await crmDb.auditLogs.toArray()).find(row=>row.eventId===cancelled.event.id)).toMatchObject({profile:'Analista de Customer Success',before:{status:'Ativo'},after:{status:'Cancelado',cancelledAt:'2026-12-07'}});
  const current=await crmDb.contracts.get(contract.id);const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('audit unavailable'));await expect(setContractStatus(current!,'Ativo','Julia Martins','2026-12-08')).rejects.toThrow('audit unavailable');expect(await crmDb.contracts.get(contract.id)).toEqual(current);spy.mockRestore();
  const reactivated=await setContractStatus(current!,'Ativo','Julia Martins','2026-12-08');expect(await crmDb.contracts.get(contract.id)).toMatchObject({status:'Ativo'});expect((await crmDb.auditLogs.toArray()).find(row=>row.eventId===reactivated.event.id)).toMatchObject({before:{status:'Cancelado',cancelledAt:'2026-12-07'},after:{status:'Ativo',cancelledAt:undefined}});await crmDb.delete();
 });
 it('edits and archives campaigns transactionally, preserving materialized attribution',async()=>{
  await crmDb.delete();await crmDb.open();const campaign:CampaignRecord={id:'camp-audit',name:'Launch',channel:'E-mail',budgetCents:1000,spendCents:500,startDate:'2026-01-01',endDate:'2026-02-01',owner:'Mariana Costa',status:'Ativa',createdAt:'2026-01-01',audienceSegmentId:'segment-x',audienceLeadIds:['lead-1']};await crmDb.campaigns.add(campaign);
  const edited={...campaign,name:'Launch Q1',spendCents:700};await persistCampaignRecord(edited,campaign,'Mariana Costa');expect(await crmDb.campaigns.get(campaign.id)).toEqual(edited);expect((await crmDb.auditLogs.toArray()).find(row=>row.action==='campaign.updated')).toMatchObject({before:campaign,after:edited,changedFields:expect.arrayContaining(['name','spendCents'])});
  const archived={...edited,archived:true};const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('audit unavailable'));await expect(persistCampaignRecord(archived,edited,'Mariana Costa','archived')).rejects.toThrow('audit unavailable');expect(await crmDb.campaigns.get(campaign.id)).toEqual(edited);spy.mockRestore();await persistCampaignRecord(archived,edited,'Mariana Costa','archived');expect(await crmDb.campaigns.get(campaign.id)).toMatchObject({archived:true,audienceLeadIds:['lead-1']});await crmDb.delete();
 });
 it('edits and deletes segments without orphaning campaign audience references',async()=>{
  await crmDb.delete();await crmDb.open();const segment:SavedSegment={id:'segment-x',name:'Old',target:'Leads',logic:'Todas',rules:[{id:'r1',field:'score',operator:'maior ou igual',value:'70'}],createdAt:'2026-01-01',updatedAt:'2026-01-01'};const campaign:CampaignRecord={id:'camp-seg',name:'Audience',channel:'E-mail',budgetCents:100,spendCents:0,startDate:'2026-01-01',endDate:'2026-02-01',owner:'Mariana Costa',status:'Ativa',createdAt:'2026-01-01',audienceSegmentId:segment.id,audienceLeadIds:['lead-fixed']};await crmDb.segments.add(segment);await crmDb.campaigns.add(campaign);
  const changed={...segment,name:'Hot leads',updatedAt:'2026-12-07'};await persistSegmentRecord(changed,segment,'Mariana Costa');expect((await crmDb.auditLogs.toArray()).find(row=>row.action==='segment.updated')).toMatchObject({before:segment,after:changed});
  const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('audit unavailable'));await expect(deleteSegmentPreservingCampaigns(changed,'Mariana Costa')).rejects.toThrow('audit unavailable');expect(await crmDb.segments.get(segment.id)).toEqual(changed);expect(await crmDb.campaigns.get(campaign.id)).toEqual(campaign);spy.mockRestore();
  await deleteSegmentPreservingCampaigns(changed,'Mariana Costa');expect(await crmDb.segments.get(segment.id)).toBeUndefined();expect(await crmDb.campaigns.get(campaign.id)).toMatchObject({audienceSegmentId:undefined,audienceLeadIds:['lead-fixed']});expect((await crmDb.auditLogs.toArray()).some(row=>row.action==='campaign.audience-detached')).toBe(true);await crmDb.delete();
 });
 it('marks all notifications read atomically and preserves count snapshots',async()=>{
  await crmDb.delete();await crmDb.open();await crmDb.notifications.bulkAdd(['n1','n2'].map(id=>({id,dedupeKey:id,title:id,message:'',category:'Sistema' as const,priority:'Normal' as const,status:'Não lida' as const,createdAt:'2026-12-07T10:00:00.000Z'})));
  const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('audit unavailable'));await expect(markAllNotificationsRead('Mariana Costa')).rejects.toThrow('audit unavailable');expect(await crmDb.notifications.where('status').equals('Não lida').count()).toBe(2);spy.mockRestore();
  expect(await markAllNotificationsRead('Mariana Costa')).toBe(2);expect(await crmDb.notifications.where('status').equals('Não lida').count()).toBe(0);expect((await crmDb.auditLogs.toArray()).find(row=>row.action==='notifications.marked-all-read')).toMatchObject({before:{unread:2},after:{unread:0},profile:'Administrador'});expect(await markAllNotificationsRead('Mariana Costa')).toBe(0);await crmDb.delete();
 });
});

describe('remaining merge and automation failure variants',()=>{
 it.each(['leads','contacts'] as const)('merges %s, transfers references and preserves chosen fields atomically',async(kind)=>{
  await crmDb.delete();await crmDb.open();
  if(kind==='leads'){
   await crmDb.leads.bulkAdd([{id:'lead-primary',name:'Primary',company:'Acme',email:'primary@example.test',source:'Site',stage:'Novo',owner:'Mariana Costa'},{id:'lead-secondary',name:'Secondary',company:'Acme',email:'secondary@example.test',source:'Referral',stage:'Novo',owner:'Rafael Lima'}]);
   await crmDb.activities.add({id:'merge-activity',title:'Follow-up',kind:'Call',dueAt:'2026-12-10',related:'Acme',leadId:'lead-secondary',owner:'Rafael Lima',status:'Pendente'});
   await crmDb.opportunities.add({id:910,company:'Acme',owner:'Rafael Lima',value:10000,stage:'Proposta',color:'slate',createdAt:'2026-12-01',sourceLeadId:'lead-secondary'});
   await mergeDuplicateRecords(kind,'lead-primary','lead-secondary',{name:'Chosen Primary'},'Camila Nunes');
   expect(await crmDb.leads.get('lead-primary')).toMatchObject({name:'Chosen Primary'});expect(await crmDb.leads.get('lead-secondary')).toBeUndefined();expect(await crmDb.activities.get('merge-activity')).toMatchObject({leadId:'lead-primary'});expect(await crmDb.opportunities.get(910)).toMatchObject({sourceLeadId:'lead-primary'});
  }else{
   await crmDb.contacts.bulkAdd([{id:'contact-primary',name:'Primary',email:'primary@example.test',companyId:'co',role:'Finance',owner:'Mariana Costa'},{id:'contact-secondary',name:'Secondary',email:'secondary@example.test',companyId:'co',role:'Ops',owner:'Rafael Lima'}]);
   await crmDb.surveys.add({id:'merge-survey',companyId:'co',kind:'NPS',score:9,contactId:'contact-secondary',comment:'',createdAt:'2026-12-01'});
   await crmDb.tickets.add({id:'merge-ticket',title:'Question',customer:'Acme',companyId:'co',contactId:'contact-secondary',priority:'Normal',status:'Aberto',assignee:'Rafael Lima',createdAt:'2026-12-01T10:00:00.000Z'});
   await mergeDuplicateRecords(kind,'contact-primary','contact-secondary',{name:'Chosen Contact'},'Camila Nunes');
   expect(await crmDb.contacts.get('contact-primary')).toMatchObject({name:'Chosen Contact'});expect(await crmDb.contacts.get('contact-secondary')).toBeUndefined();expect(await crmDb.surveys.get('merge-survey')).toMatchObject({contactId:'contact-primary'});expect(await crmDb.tickets.get('merge-ticket')).toMatchObject({contactId:'contact-primary'});
  }
  const audit=(await crmDb.auditLogs.toArray()).find(row=>row.action==='records.merged');expect(audit).toMatchObject({entity:kind,actor:'Camila Nunes',profile:'Analista de CRM',origin:'manual',result:'success',before:{secondary:expect.any(Object)},after:{name:expect.any(String)}});expect(await crmDb.domainEvents.where('type').equals('records.merged').count()).toBe(1);await crmDb.delete();
 });
 it.each([
  ['CreateActivity','activity'],['CreateNotification','notification'],['AddTag','lead'],['AssignOwner','lead'],['Escalate','notification'],['UpdateField','lead'],
 ] as const)('records a failed %s action without partial business success',async(actionType,target)=>{
  await crmDb.delete();await crmDb.open();const lead={id:'action-lead',name:'Action Lead',company:'Acme',email:'a@example.test',source:'Site',stage:'Novo' as const,owner:'Rafael Lima',tags:[]};await crmDb.leads.add(lead);
  const action={type:actionType,title:'Action {{name}}',message:'Controlled failure',owner:'Mariana Costa',tag:'qualified',field:actionType==='UpdateField'?'segment':undefined,value:'Serviços'} as AutomationRule['actions'][number];const rule:AutomationRule={id:`fail-${actionType}`,name:'Fault',description:'',trigger:'lead.qualified',logic:'AND',conditions:[],actions:[action],active:true,archived:false,updatedAt:'2026-12-07T00:00:00.000Z'};await crmDb.automationRules.add(rule);
  const event=await recordDomainEvent({type:rule.trigger,entity:'lead',recordId:lead.id,actor:'Mariana Costa',origin:'manual',payload:{...lead,id:lead.id,name:lead.name,owner:lead.owner}});
  const table=target==='activity'?crmDb.activities:target==='notification'?crmDb.notifications:crmDb.leads;const method=actionType==='AddTag'||actionType==='AssignOwner'||actionType==='UpdateField'?'update':'add';const spy=vi.spyOn(table,method as 'add').mockRejectedValueOnce(new Error(`${actionType} injected failure`));
  const runs=await executeAutomationsForEvent(event,[rule.id]);expect(runs[0]).toMatchObject({status:'failure',actionsApplied:0,reason:`${actionType} injected failure`});expect(await crmDb.domainEvents.where('type').equals('automation.executed').count()).toBe(0);expect(await crmDb.domainEvents.where('type').equals('automation.failed').count()).toBe(1);expect(await crmDb.auditLogs.where('action').equals('automation.executed').count()).toBe(0);expect(await crmDb.auditLogs.where('action').equals('automation.failed').count()).toBe(1);
  if(actionType==='CreateActivity')expect(await crmDb.activities.count()).toBe(0);if(actionType==='CreateNotification'||actionType==='Escalate')expect(await crmDb.notifications.count()).toBe(0);if(actionType==='AddTag')expect((await crmDb.leads.get(lead.id))?.tags).toEqual([]);if(actionType==='AssignOwner')expect((await crmDb.leads.get(lead.id))?.owner).toBe('Rafael Lima');if(actionType==='UpdateField')expect((await crmDb.leads.get(lead.id))?.segment).toBeUndefined();spy.mockRestore();await crmDb.delete();
 });
});

describe('auditoria transversal transacional',()=>{
 it.each([
  ['Mariana Costa','Administrador','mariana-costa'],
  ['Rafael Lima','Gestor comercial','rafael-lima'],
  ['Camila Nunes','Analista de CRM','camila-nunes'],
  ['Ana Ribeiro','Consultor comercial','ana-ribeiro'],
  ['Julia Martins','Analista de Customer Success','julia-martins'],
  ['Pedro Alves','Analista de atendimento','pedro-alves'],
 ] as const)('identifica usuário e perfil demonstrativo: %s',async(actor,profile,actorId)=>{
  await crmDb.delete();await crmDb.open();
  await crmDb.auditLogs.add({id:`actor-${actorId}`,entity:'lead',recordId:'actor-check',action:'lead.updated',occurredAt:'2026-12-06T12:00:00.000Z',actor,origin:'manual',result:'success',correlationId:`correlation-${actorId}`,changedFields:['owner'],before:{owner:'Antes'},after:{owner:'Depois'}});
  expect(await crmDb.auditLogs.get(`actor-${actorId}`)).toMatchObject({actor,profile,actorId,result:'success',origin:'manual',before:{owner:'Antes'},after:{owner:'Depois'}});
  await crmDb.delete();
 });
 it('grava criação e edição de lead com ator, campos e snapshots corretos',async()=>{
  await crmDb.delete();await crmDb.open();
  const empty={leads:[],contacts:[],companies:[]};
  const created={id:'audit-lead',name:'Lead QA',company:'QA Ltda',email:'qa@example.test',source:'Evento',stage:'Novo' as const,owner:'Consultora'};
  await persistCoreMutation(empty,{...empty,leads:[created]},'Mariana Costa');
  const edited={...created,owner:'Gestora QA',stage:'Qualificado' as const};
  const events=await persistCoreMutation({...empty,leads:[created]},{...empty,leads:[edited]},'Mariana Costa');
  const log=await crmDb.auditLogs.where('action').equals('lead.qualified').first();
  expect(events[0].type).toBe('lead.qualified');
  expect(log).toMatchObject({actor:'Mariana Costa',actorId:'mariana-costa',profile:'Administrador',entity:'lead',origin:'manual',result:'success',changedFields:expect.arrayContaining(['owner','stage']),before:created,after:edited});
  expect(await crmDb.leads.get('audit-lead')).toEqual(edited);
  await crmDb.delete();
 });
 it('reverte a escrita de negócio se a persistência da auditoria falhar',async()=>{
  await crmDb.delete();await crmDb.open();
  const empty={leads:[],contacts:[],companies:[]},created={id:'rollback-lead',name:'Lead QA',company:'QA Ltda',email:'qa@example.test',source:'Evento',stage:'Novo' as const,owner:'QA'};
  vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('audit write failed'));
  await expect(persistCoreMutation(empty,{...empty,leads:[created]},'Mariana Costa')).rejects.toThrow('audit write failed');
  expect(await crmDb.leads.get(created.id)).toBeUndefined();
  expect(await crmDb.domainEvents.where('recordId').equals(created.id).count()).toBe(0);
  vi.restoreAllMocks();await crmDb.delete();
 });
});

describe('backup local versionado',()=>{
  it('exports and transactionally restores the CRM stores',async()=>{
    await crmDb.delete(); await crmDb.open();
    await initializeCoreDatabase();
    await crmDb.auditLogs.add({id:'backup-history',entity:'lead',recordId:'l-1',action:'lead.created',occurredAt:'2026-12-01T12:00:00.000Z',actor:'Camila Nunes',origin:'manual',result:'success',correlationId:'backup-history-correlation',changedFields:['name'],after:{name:'Histórico'}});
    const backup=await exportCrmBackup('Mariana Costa');
    const original=(backup.tables.leads as Array<{id:string}>).length;
    await crmDb.leads.add({id:'backup-extra',name:'Temporário',company:'Empresa',email:'temp@example.test',source:'Teste',stage:'Novo',owner:'QA'});
    await restoreCrmBackup(backup,'Mariana Costa');
    expect(await crmDb.leads.count()).toBe(original);
    expect(await crmDb.leads.get('backup-extra')).toBeUndefined();
    expect(await crmDb.auditLogs.where('action').equals('backup.restored').count()).toBe(1);
    expect(await crmDb.auditLogs.where('action').equals('backup.restored').first()).toMatchObject({actor:'Mariana Costa',profile:'Administrador'});
    expect(await crmDb.auditLogs.get('backup-history')).toMatchObject({actor:'Camila Nunes',profile:'Analista de CRM'});
    crmDb.close();await crmDb.open();
    expect(await crmDb.auditLogs.where('action').equals('backup.restored').count()).toBe(1);
    expect(await crmDb.auditLogs.get('backup-history')).toBeDefined();
    await crmDb.delete();
  });
  it.each(['domainEvents','auditLogs'] as const)('restauração faz rollback integral se falhar ao gravar %s',async(failingStore)=>{
    await crmDb.delete();await crmDb.open();
    await crmDb.leads.add({id:'preserved-lead',name:'Antes',company:'Local',email:'before@example.test',source:'Manual',stage:'Novo',owner:'QA'});
    await crmDb.auditLogs.add({id:'preserved-audit',entity:'lead',recordId:'preserved-lead',action:'before',occurredAt:'2026-01-01T00:00:00Z',actor:'Analista de CRM',origin:'manual',result:'success',correlationId:'before-correlation',changedFields:[],after:{name:'Antes'}});
    const backup=await exportCrmBackup('Mariana Costa');
    await crmDb.leads.update('preserved-lead',{name:'Mutação após backup'});
    const spy=vi.spyOn(crmDb[failingStore],'add').mockRejectedValueOnce(new Error(`${failingStore} unavailable`));
    await expect(restoreCrmBackup(backup,'Mariana Costa')).rejects.toThrow(`${failingStore} unavailable`);
    expect((await crmDb.leads.get('preserved-lead'))?.name).toBe('Mutação após backup');
    expect(await crmDb.auditLogs.get('preserved-audit')).toBeDefined();
    expect(await crmDb.domainEvents.where('recordId').equals('crm-database').count()).toBe(0);
    spy.mockRestore();await crmDb.delete();
  });
  it('rejects incompatible or relationally invalid backups before changing data',async()=>{
    await crmDb.delete(); await crmDb.open(); await initializeCoreDatabase();
    const before=await crmDb.leads.count();
    const backup=await exportCrmBackup('Mariana Costa');
    const bad=structuredClone(backup);
    (bad.tables.contacts as Array<Record<string,unknown>>)[0].companyId='missing-company';
    expect(()=>validateCrmBackup(bad)).toThrow(/Relacionamento inválido/);
    expect(await crmDb.leads.count()).toBe(before);
    await crmDb.delete();
  });
  it('restores only TP CRM stores to the original fictional demo seed',async()=>{
    await crmDb.delete(); await crmDb.open(); await initializeCoreDatabase();
    await crmDb.leads.add({id:'visitor-record',name:'Visitante',company:'Empresa visitante',email:'visitor@example.test',source:'Manual',stage:'Novo',owner:'QA'});
    const entries=new Map<string,string>();
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(key:string)=>entries.get(key)??null,setItem:(key:string,value:string)=>entries.set(key,value),removeItem:(key:string)=>entries.delete(key),clear:()=>entries.clear(),key:()=>null,get length(){return entries.size}} as Storage});
    entries.set('tpcrm-theme','dark'); entries.set('tpcrm-language','en');
    await restoreOriginalDemoDatabase('Mariana Costa');
    expect(await crmDb.leads.get('visitor-record')).toBeUndefined();
    expect((await crmDb.leads.toArray()).map(lead=>lead.id).sort()).toEqual(['l-1','l-2','l-3']);
    expect(await crmDb.opportunities.count()).toBe(4);
    expect(await crmDb.orders.count()).toBe(4);
    expect(entries.get('tpcrm-theme')).toBe('light');
    expect(entries.get('tpcrm-language')).toBe('pt-BR');
    expect(await crmDb.auditLogs.where('action').equals('demo.reset').first()).toMatchObject({actor:'Mariana Costa',profile:'Administrador',origin:'manual',result:'success'});
    delete (globalThis as {localStorage?:Storage}).localStorage;
    await crmDb.delete();
  });
  it('reverte reset, auditoria e preferências se a transação falhar',async()=>{
    await crmDb.delete();await crmDb.open();
    await crmDb.leads.add({id:'reset-preserved',name:'Não perder',company:'Local',email:'keep@example.test',source:'Manual',stage:'Novo',owner:'QA'});
    const entries=new Map<string,string>([['tpcrm-theme','dark'],['tpcrm-language','es'],['tpcrm-core-v1','legacy-core'],['tpcrm-deals-v2','legacy-deals'],['outside-project','preserve']]);
    const storage={getItem:(key:string)=>entries.get(key)??null,setItem:(key:string,value:string)=>{entries.set(key,value)},removeItem:(key:string)=>{entries.delete(key)},clear:()=>entries.clear(),key:()=>null,get length(){return entries.size}} as Storage;
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
    const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('reset audit unavailable'));
    await expect(restoreOriginalDemoDatabase('Mariana Costa')).rejects.toThrow('reset audit unavailable');
    expect(await crmDb.leads.get('reset-preserved')).toBeDefined();
    expect(await crmDb.domainEvents.where('type').equals('demo.reset').count()).toBe(0);
    expect(entries).toEqual(new Map([['tpcrm-theme','dark'],['tpcrm-language','es'],['tpcrm-core-v1','legacy-core'],['tpcrm-deals-v2','legacy-deals'],['outside-project','preserve']]));
    spy.mockRestore();delete (globalThis as {localStorage?:Storage}).localStorage;await crmDb.delete();
  });
  it('mantém os dados e recompõe preferências se o armazenamento local falhar antes do reset',async()=>{
    await crmDb.delete();await crmDb.open();
    await crmDb.leads.add({id:'storage-preserved',name:'Persistir',company:'Local',email:'storage@example.test',source:'Manual',stage:'Novo',owner:'QA'});
    const entries=new Map<string,string>([['tpcrm-theme','dark'],['tpcrm-language','es']]);let failLanguageWrite=true;
    const storage={getItem:(key:string)=>entries.get(key)??null,setItem:(key:string,value:string)=>{if(key==='tpcrm-language'&&value==='pt-BR'&&failLanguageWrite){failLanguageWrite=false;throw new Error('local storage unavailable')}entries.set(key,value)},removeItem:(key:string)=>{entries.delete(key)},clear:()=>entries.clear(),key:()=>null,get length(){return entries.size}} as Storage;
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
    await expect(restoreOriginalDemoDatabase('Mariana Costa')).rejects.toThrow('local storage unavailable');
    expect(await crmDb.leads.get('storage-preserved')).toBeDefined();
    expect(entries).toEqual(new Map([['tpcrm-theme','dark'],['tpcrm-language','es']]));
    delete (globalThis as {localStorage?:Storage}).localStorage;await crmDb.delete();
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
  it('calculates business-hour deadlines across closing time, weekends and configured holidays',()=>{
    const policy:SlaPolicy={mode:'business',timezone:'America/Sao_Paulo',weekdays:[1,2,3,4,5],startTime:'09:00',endTime:'17:00',holidays:[]};
    expect(slaDeadline('Alta','2026-12-04T19:00:00.000Z',policy)).toBe('2026-12-07T15:00:00.000Z');
    expect(slaDeadline('Alta','2026-12-05T15:00:00.000Z',policy)).toBe('2026-12-07T16:00:00.000Z');
    expect(slaDeadline('Alta','2026-12-04T19:00:00.000Z',{...policy,holidays:['2026-12-07']})).toBe('2026-12-08T15:00:00.000Z');
    expect(slaDeadline('Normal','2026-12-04T19:00:00.000Z',policy)).toBe('2026-12-07T19:00:00.000Z');
  });
  it('pauses and resumes business time and treats the deadline as the breach boundary',()=>{
    const policy:SlaPolicy={mode:'business',timezone:'America/Sao_Paulo',weekdays:[1,2,3,4,5],startTime:'09:00',endTime:'17:00',holidays:[]};
    const opened='2026-12-07T12:00:00.000Z',due=slaDeadline('Alta',opened,policy);
    const paused=toggleTicketSla({...ticket,createdAt:opened,slaMode:'business',slaPolicy:policy,slaDueAt:due},Date.parse('2026-12-07T13:00:00.000Z'),policy);
    expect(paused.slaRemainingMinutes).toBe(180);
    const resumed=toggleTicketSla({...ticket,createdAt:opened,slaMode:'business',slaPolicy:policy,slaDueAt:due,...paused},Date.parse('2026-12-08T12:00:00.000Z'),policy);
    expect(resumed.slaDueAt).toBe('2026-12-08T15:00:00.000Z');
    expect(ticketSlaState({...ticket,createdAt:opened,slaMode:'business',slaPolicy:policy,slaDueAt:due},Date.parse(due),policy)).toBe('Estourado');
  });
});

describe('campaign attribution and lead scoring',()=>{
  it('scores known firmographic, interest, engagement and recency signals transparently',()=>{
    const lead={id:'lead-hot',name:'Alex',company:'Acme',email:'alex@acme.example',source:'Evento',stage:'Qualificado' as const,owner:'QA',segment:'Tecnologia',companySize:'Grande (200+)' as const,role:'CEO',interest:'Alto' as const,createdAt:'2026-12-05'};
    const withoutActivities=calculateLeadScore(lead,[],'2026-12-06');
    const withActivities=calculateLeadScore(lead,[1,2,3,4].map((_,i)=>({id:`a${i}`,title:'Contato',kind:'Ligação',dueAt:'2026-12-06',related:'Acme',leadId:'lead-hot',owner:'QA',status:'Concluída' as const})),'2026-12-06');
    expect(withoutActivities.classification).toBe('Quente');
    expect(withActivities.score).toBe(100);
    expect(withActivities.score-withoutActivities.score).toBe(15);
    expect(withActivities.factors.reduce((sum,factor)=>sum+factor.max,0)).toBe(100);
  });
  it('attributes unique leads and only won opportunity revenue to one campaign',()=>{
    const campaign:CampaignRecord={id:'c-1',name:'Aquisição',channel:'Mídia paga',budgetCents:200_000,spendCents:100_000,startDate:'2026-01-01',endDate:'2026-12-31',owner:'QA',status:'Ativa',createdAt:'2026-01-01'};
    const lead={id:'l-1',name:'Alex',company:'Acme',email:'alex@acme.example',source:'Anúncio',stage:'Convertido' as const,owner:'QA',campaignId:'c-1'};
    const deal={id:1,company:'Acme',owner:'QA',value:500_000,stage:'Ganha',color:'blue',createdAt:'2026-02-01',sourceLeadId:'l-1'};
    const metrics=calculateCampaignMetrics(campaign,[lead,lead],[deal,deal,{...deal,id:2,stage:'Proposta'}]);
    expect(metrics).toMatchObject({leadCount:1,convertedCount:1,opportunityCount:2,revenueCents:500_000,cplCents:100_000,cpaCents:100_000,conversionRate:100,roas:5});
    expect(calculateCampaignMetrics({...campaign,spendCents:0},[],[]).roas).toBeNull();
  });
});

describe('campaign audiences',()=>{
 it('computes dynamic segment eligibility without changing single-touch attribution',()=>{
  const segment={id:'seg',name:'Novos',target:'Leads' as const,logic:'Todas' as const,rules:[{id:'r1',field:'stage',operator:'igual a' as const,value:'Novo'}],createdAt:'2026-01-01',updatedAt:'2026-01-01'};
  const leads=[...demoCoreData.leads,{id:'l-new',name:'Nova Lead',company:'Exemplo',email:'nova@exemplo.test',source:'Evento',stage:'Novo' as const,owner:'QA'}];
  const eligible=eligibleCampaignLeads(segment,leads,[],[],'2026-12-06');
  expect(eligible.map(item=>item.id).sort()).toEqual(['l-2','l-3','l-new']);
  expect(eligible.every(item=>item.campaignId===undefined)).toBe(true);
  const edited={...segment,rules:[{...segment.rules[0],value:'Qualificado'}]};
  expect(eligibleCampaignLeads(edited,leads,[],[],'2026-12-06').map(item=>item.id)).toEqual(['l-1']);
 });
});

describe('customer intelligence and safe CSV',()=>{
  const company=(id:string,name:string)=>({id,name,segment:'Tecnologia',owner:'QA'});
  const order=(id:string,companyId:string,date:string,totalCents:number)=>({id,companyId,number:id,totalCents,orderDate:date,status:'Concluído' as const});
  it('calculates deterministic RFM scores, tied cohorts, and purchase segments',()=>{
    const rows=calculateRfm([company('a','Atlas'),company('b','Boreal'),company('c','Cobalto')],[order('1','a','2026-12-01',8000),order('2','a','2026-11-20',7000),order('3','b','2026-12-01',15_000),order('4','c','2025-01-01',1000)],'2026-12-06',365);
    const atlas=rows.find(row=>row.company.id==='a')!,boreal=rows.find(row=>row.company.id==='b')!,cobalto=rows.find(row=>row.company.id==='c')!;
    expect(atlas.r).toBe(boreal.r);
    expect(cobalto.classification).toBe('Inativos');
    expect(atlas.frequency).toBe(2);
    expect(atlas.code).toHaveLength(3);
  });
  it('places the boundary customer in the class whose limit it crosses',()=>{
    const rows=calculateAbc([company('a','Atlas'),company('b','Boreal'),company('c','Cobalto')],[order('1','a','2026-12-01',8000),order('2','b','2026-12-01',1500),order('3','c','2026-12-01',500)],'2026-01-01','2026-12-31');
    expect(rows.map(row=>row.classification)).toEqual(['A','B','C']);
    expect(rows[0].cumulativeShare).toBe(80);
  });
  it('combines live segment conditions with AND/OR and protects exported formulas',()=>{
    const records=[{id:'1',name:'Lead A',company:'Acme',segment:'Tecnologia',owner:'QA',source:'Site',stage:'Novo',size:'Média',interest:'Alto',campaign:'',score:80,healthScore:0,health:'',purchaseCount:0,revenueCents:0,daysSinceInteraction:3,renewalDays:null,engagementCount:2},{id:'2',name:'Lead B',company:'Boreal',segment:'Serviços',owner:'QA',source:'Evento',stage:'Novo',size:'Pequena',interest:'Baixo',campaign:'',score:35,healthScore:0,health:'',purchaseCount:0,revenueCents:0,daysSinceInteraction:40,renewalDays:null,engagementCount:0}] satisfies SegmentCandidate[];
    const rules=[{id:'1',field:'score',operator:'maior ou igual' as const,value:'70'},{id:'2',field:'source',operator:'igual a' as const,value:'Evento'}];
    expect(filterBySegment(records,{rules,logic:'Todas'})).toHaveLength(0);
    expect(filterBySegment(records,{rules,logic:'Qualquer'})).toHaveLength(2);
    expect(escapeCsvCell('=1+1')).toBe('"\'=1+1"');
    expect(buildCsv([['Nome'],['@cmd']])).toContain("'@cmd");
  });
});

describe('domain events, audit, and workflow engine',()=>{
 it('evaluates typed AND/OR operators without executing user expressions and rejects invalid workflow configuration',()=>{
  const payload={score:80,status:'Proposta',renewalDate:'2026-12-20T12:00:00.000Z',owner:'Ana Ribeiro'};
  expect(matchesConditions({logic:'AND',conditions:[{field:'score',operator:'greaterOrEqual',value:80},{field:'status',operator:'notContains',value:'Perdida'},{field:'owner',operator:'exists'}]},payload)).toBe(true);
  expect(matchesConditions({logic:'AND',conditions:[{field:'status',operator:'equals',value:'Proposta'},{field:'status',operator:'notEquals',value:'Perdida'},{field:'status',operator:'contains',value:'pro'}]},payload)).toBe(true);
  expect(matchesConditions({logic:'OR',conditions:[{field:'score',operator:'lessThan',value:20},{field:'renewalDate',operator:'lessOrEqual',value:'2026-12-20'}]},payload)).toBe(true);
  expect(matchesConditions({logic:'AND',conditions:[{field:'missing.path',operator:'notExists'}]},payload)).toBe(true);
  expect(matchesConditions({logic:'AND',conditions:[{field:'score',operator:'greaterThan',value:'not-a-number'}]},payload)).toBe(false);
  const invalid={id:'invalid-rule',name:'',description:'',trigger:'not-a-trigger',logic:'AND' as const,conditions:[{field:'password',operator:'contains' as const,value:'x'}],actions:[{type:'UpdateField' as const,title:'',field:'role',value:'admin'}],active:true,archived:false,updatedAt:''};
  expect(validateRuleConfiguration(invalid).join(' ')).toContain('gatilho disponível');
  expect(validateRuleConfiguration(invalid).join(' ')).toContain('campo incompatível');
  expect(validateRuleConfiguration(invalid).join(' ')).toContain('campo não permitido');
  const blankNumber={id:'blank-number',name:'Valor',trigger:'lead.created',conditions:[{field:'score',operator:'greaterThan' as const,value:''}],actions:[{type:'CreateActivity' as const,title:'Follow-up'}]};
  expect(validateRuleConfiguration(blankNumber).join(' ')).toContain('número válido');
 });
 it('updates only an allowlisted field with snapshots, one audit and idempotent event execution',async()=>{
  await crmDb.delete();await crmDb.open();
  await crmDb.leads.add({id:'field-lead',name:'Campo',company:'Acme',email:'field@example.test',source:'Site',stage:'Qualificado',owner:'Mariana Costa',segment:'Serviços'});
  const rule:AutomationRule={id:'workflow-field',name:'Atualizar segmento',description:'',trigger:'lead.qualified',logic:'AND',conditions:[],actions:[{type:'UpdateField',title:'Atualizar segmento',field:'segment',value:'Tecnologia'}],active:true,archived:false,updatedAt:'2026-12-07T00:00:00.000Z'};
  await crmDb.automationRules.add(rule);
  const event=await recordDomainEvent({type:'lead.qualified',entity:'lead',recordId:'field-lead',actor:'Mariana Costa',origin:'manual',payload:{id:'field-lead',name:'Campo',score:80}});
  expect(simulateRule(rule,event,'Mariana Costa').actions[0]).toMatchObject({allowed:true,target:'lead:field-lead'});
  const result=await executeAutomationsForEvent(event,[rule.id],'Mariana Costa');await executeAutomationsForEvent(event,[rule.id],'Mariana Costa');
  expect(result[0]).toMatchObject({status:'success',actionsApplied:1});expect((await crmDb.leads.get('field-lead'))?.segment).toBe('Tecnologia');
  const actionAudit=(await crmDb.auditLogs.toArray()).find(item=>item.automationId===rule.id&&item.action==='automation.action-applied');expect(actionAudit).toMatchObject({changedFields:['segment'],before:{segment:'Serviços'},after:{segment:'Tecnologia'},actor:'Mariana Costa',origin:'automated',result:'success'});
  expect(await crmDb.domainEvents.where('type').equals('automation.action-applied').count()).toBe(1);expect(await crmDb.automationRuns.where('[ruleId+eventId]').equals([rule.id,event.id]).count()).toBe(1);
  await crmDb.delete();
 });
 it('emits Lead Score transition when a linked activity changes engagement',async()=>{
  await crmDb.delete();await crmDb.open();await crmDb.leads.add({id:'score-activity-lead',name:'Engagement',company:'Acme',email:'engagement@example.test',source:'Site',stage:'Novo',owner:'Mariana Costa'});
  const before=await crmDb.activities.toArray();await crmDb.activities.add({id:'score-activity',title:'Follow-up',kind:'Ligação',dueAt:new Date().toISOString().slice(0,10),related:'Acme',leadId:'score-activity-lead',owner:'Mariana Costa',status:'Pendente'});
  await evaluateLeadScoreAfterActivityChange('score-activity-lead',before,'Mariana Costa');
  const event=(await crmDb.domainEvents.where('type').equals('lead.score-changed').first())!;expect(event).toMatchObject({entity:'lead',recordId:'score-activity-lead',actor:'Mariana Costa',origin:'system',payload:{score:expect.any(Number)}});
  const audit=(await crmDb.auditLogs.toArray()).find(item=>item.eventId===event.id);expect(audit).toMatchObject({before:{score:expect.any(Number)},after:{score:expect.any(Number)},changedFields:['score','classification']});
  await crmDb.delete();
 });
 it.each([
  ['CreateActivity',{type:'CreateActivity',title:'Acompanhar {{name}}',owner:'{{owner}}'},'activity'],
  ['CreateNotification',{type:'CreateNotification',title:'Alerta {{name}}',message:'Mensagem'},'notification'],
  ['AddTag',{type:'AddTag',title:'Adicionar tag',tag:'prioritário'},'tag'],
  ['AssignOwner',{type:'AssignOwner',title:'Atribuir responsável',owner:'Camila Nunes'},'owner'],
  ['UpdateField',{type:'UpdateField',title:'Atualizar campo',field:'segment',value:'Tecnologia'},'field'],
  ['Escalate',{type:'Escalate',title:'Escalonar {{name}}',message:'Escalonamento'},'escalation'],
 ] as const)('applies the configured %s action once with an audit trail',async(_kind,action,effect)=>{
  await crmDb.delete();await crmDb.open();await crmDb.leads.add({id:'action-success-lead',name:'Ação',company:'Acme',email:'action@example.test',source:'Site',stage:'Qualificado',owner:'Ana Ribeiro',segment:'Serviços'});
  const rule:AutomationRule={id:`action-success-${_kind}`,name:'Ação válida',description:'',trigger:'lead.qualified',logic:'AND',conditions:[],actions:[action],active:true,archived:false,updatedAt:'2026-12-07T00:00:00.000Z'};
  await crmDb.automationRules.add(rule);const event=await recordDomainEvent({type:'lead.qualified',entity:'lead',recordId:'action-success-lead',actor:'Mariana Costa',origin:'manual',payload:{id:'action-success-lead',name:'Ação',owner:'Ana Ribeiro',company:'Acme',companyId:'company-action'}});
  const runs=await executeAutomationsForEvent(event,[rule.id],'Mariana Costa');await executeAutomationsForEvent(event,[rule.id],'Mariana Costa');expect(runs[0]).toMatchObject({status:'success',actionsApplied:1});
  if(effect==='activity')expect(await crmDb.activities.where('id').equals(`automation:${rule.id}:${event.id}:0`).count()).toBe(1);
  if(effect==='notification'||effect==='escalation')expect(await crmDb.notifications.where('relatedId').equals('action-success-lead').count()).toBe(1);
  if(effect==='tag')expect((await crmDb.leads.get('action-success-lead'))?.tags).toContain('prioritário');
  if(effect==='owner')expect((await crmDb.leads.get('action-success-lead'))?.owner).toBe('Camila Nunes');
  if(effect==='field')expect((await crmDb.leads.get('action-success-lead'))?.segment).toBe('Tecnologia');
  expect((await crmDb.domainEvents.where('type').equals('automation.action-applied').count())).toBe(1);
  await crmDb.delete();
 });
 it('does not execute inactive workflows or events at the maximum loop depth',async()=>{
  await crmDb.delete();await crmDb.open();const rule:AutomationRule={id:'disabled-workflow',name:'Desativada',description:'',trigger:'lead.qualified',logic:'AND',conditions:[],actions:[{type:'CreateActivity',title:'Tarefa {{name}}'}],active:false,archived:false,updatedAt:'2026-12-07T00:00:00.000Z'};await crmDb.automationRules.add(rule);
  const event=await recordDomainEvent({type:'lead.qualified',entity:'lead',recordId:'loop-lead',actor:'Mariana Costa',origin:'manual',payload:{id:'loop-lead',name:'Loop',owner:'Mariana Costa'}});
  expect(await executeAutomationsForEvent(event,[rule.id],'Mariana Costa')).toEqual([]);expect(await crmDb.activities.count()).toBe(0);
  const active={...rule,active:true};await crmDb.automationRules.put(active);const deep={...event,depth:3};expect(simulateRule(active,deep,'Mariana Costa').matches).toBe(false);expect(await executeAutomationsForEvent(deep)).toEqual([]);expect(await crmDb.activities.count()).toBe(0);
  await crmDb.delete();
 });
 it('persists sanitized audit data, simulates without side effects, and executes a rule idempotently',async()=>{
  await crmDb.delete();await crmDb.open();
  const rule:AutomationRule={id:'workflow-test',name:'Teste',description:'',trigger:'lead.qualified',logic:'AND',conditions:[{field:'score',operator:'greaterThan',value:70}],actions:[{type:'CreateActivity',title:'Primeiro contato: {{name}}',owner:'{{owner}}'}],active:true,archived:false,updatedAt:'2026-12-06T12:00:00.000Z'};
  await crmDb.automationRules.add(rule);
  const event=await recordDomainEvent({type:'lead.qualified',entity:'lead',recordId:'lead-test',actor:'Mariana Costa',origin:'manual',payload:{id:'lead-test',name:'Lead Teste',owner:'Mariana Costa',score:85,password:'never-log'},after:{name:'Lead Teste',apiToken:'never-log'}});
  expect((await crmDb.auditLogs.toArray())[0].after).toEqual({name:'Lead Teste'});
  expect(simulateRule(rule,event)).toMatchObject({matches:true,actions:[{title:'Primeiro contato: Lead Teste'}]});
  expect(await crmDb.activities.count()).toBe(0);
  await executeAutomationsForEvent(event);await executeAutomationsForEvent(event);
  expect(await crmDb.activities.count()).toBe(1);
  expect((await crmDb.automationRuns.where('[ruleId+eventId]').equals(['workflow-test',event.id]).toArray()).length).toBe(1);
  const disabled={...rule,active:false};
  expect(simulateRule(disabled,event).matches).toBe(false);
  await crmDb.delete();
 });
 it('reverte ações de uma automação em falha e registra somente execução de falha',async()=>{
  await crmDb.delete();await crmDb.open();
  const rule:AutomationRule={id:'workflow-rollback',name:'Rollback',description:'',trigger:'lead.qualified',logic:'AND',conditions:[],actions:[{type:'CreateActivity',title:'Tarefa {{name}}',owner:'{{owner}}'}],active:true,archived:false,updatedAt:'2026-12-06T12:00:00.000Z'};
  await crmDb.automationRules.add(rule);
  const event=await recordDomainEvent({type:'lead.qualified',entity:'lead',recordId:'workflow-lead',actor:'Mariana Costa',origin:'manual',payload:{id:'workflow-lead',name:'Workflow',owner:'Mariana Costa'}});
  const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('automation audit unavailable'));
  const runs=await executeAutomationsForEvent(event);
  expect(runs).toHaveLength(1);expect(runs[0]).toMatchObject({status:'failure',actionsApplied:0});
  expect(await crmDb.activities.count()).toBe(0);
  expect(await crmDb.automationRuns.where('[ruleId+eventId]').equals([rule.id,event.id]).toArray()).toMatchObject([expect.objectContaining({status:'failure',actionsApplied:0})]);
  expect(await crmDb.domainEvents.where('type').equals('automation.executed').count()).toBe(0);
  expect(await crmDb.domainEvents.where('type').equals('automation.failed').count()).toBe(1);
  expect(await crmDb.auditLogs.where('action').equals('automation.failed').count()).toBe(1);
  spy.mockRestore();await crmDb.delete();
 });
 it('evaluates overdue activities, SLA breaches and renewals once across reload-like runs',async()=>{
  await crmDb.delete();await crmDb.open();
  const today=new Date().toISOString().slice(0,10),renewal=new Date(Date.now()+10*86_400_000).toISOString().slice(0,10);
  await crmDb.companies.add({id:'company-temporal',name:'Temporal Co',segment:'Tecnologia',owner:'QA'});
  await crmDb.customerProfiles.add({companyId:'company-temporal',onboardingStatus:'Em andamento',lastInteractionAt:'2026-10-01'});
  await crmDb.activities.add({id:'activity-overdue-test',title:'Retorno vencido',kind:'Tarefa',dueAt:'2020-01-01',related:'Temporal Co',companyId:'company-temporal',owner:'QA',status:'Pendente'});
  await crmDb.tickets.add({id:'ticket-breach-test',title:'SLA expirado',customer:'Temporal Co',companyId:'company-temporal',priority:'Alta',status:'Aberto',assignee:'QA',createdAt:new Date(Date.now()-8*3_600_000).toISOString(),slaDueAt:new Date(Date.now()-3_600_000).toISOString()});
  await crmDb.contracts.add({id:'contract-renewal-test',companyId:'company-temporal',name:'Contrato teste',valueCents:10000,startDate:today,renewalDate:renewal,status:'Ativo'});
  const first=await evaluateTemporalEvents();
  expect(first).toBeGreaterThanOrEqual(3);
  const count=await crmDb.domainEvents.count(),notifications=await crmDb.notifications.count();
  expect((await crmDb.domainEvents.toArray()).map(event=>event.type)).toEqual(expect.arrayContaining(['activity.overdue','ticket.sla-breached','contract.renewal-soon','customer.at-risk','customer.no-recent-interaction']));
  expect(await evaluateTemporalEvents()).toBe(0);
  expect(await crmDb.domainEvents.count()).toBe(count);
  expect(await crmDb.notifications.count()).toBe(notifications);
  await crmDb.delete();
 });
 it('emits SLA risk and breach once at controlled time boundaries',async()=>{
  await crmDb.delete();await crmDb.open();const time=vi.spyOn(Date,'now').mockReturnValue(Date.parse('2026-12-07T11:30:00.000Z'));
  await crmDb.tickets.add({id:'ticket-boundary',title:'Boundary',customer:'Acme',priority:'Alta',status:'Aberto',assignee:'Mariana Costa',createdAt:'2026-12-07T08:00:00.000Z',slaDueAt:'2026-12-07T12:00:00.000Z',slaMode:'elapsed'});
  expect(await evaluateTemporalEvents()).toBe(1);expect(await crmDb.domainEvents.where('type').equals('ticket.sla-risk').count()).toBe(1);
  time.mockReturnValue(Date.parse('2026-12-07T12:00:00.000Z'));expect(await evaluateTemporalEvents()).toBe(1);expect(await crmDb.domainEvents.where('type').equals('ticket.sla-breached').count()).toBe(1);
  expect(await crmDb.notifications.where('relatedId').equals('ticket-boundary').count()).toBe(2);expect(await evaluateTemporalEvents()).toBe(0);expect(await crmDb.domainEvents.where('type').equals('ticket.sla-breached').count()).toBe(1);
  for(const type of ['ticket.sla-risk','ticket.sla-breached']){const event=(await crmDb.domainEvents.where('type').equals(type).first())!;const audit=(await crmDb.auditLogs.toArray()).find(row=>row.eventId===event.id);expect(event).toMatchObject({entity:'ticket',recordId:'ticket-boundary',actor:'Sistema TP CRM',origin:'system'});expect(audit).toMatchObject({entity:'ticket',recordId:'ticket-boundary',actor:'Sistema TP CRM',origin:'system',result:'success',eventId:event.id})}
  time.mockRestore();await crmDb.delete();
 });
 it('uses the last real stage event for stagnation and temporal principal remains limited',async()=>{
  await crmDb.delete();await crmDb.open();const fixed=Date.parse('2026-12-07T12:00:00.000Z'),time=vi.spyOn(Date,'now').mockReturnValue(fixed);
  await crmDb.opportunities.add({id:920,company:'Stagnation Co',owner:'Mariana Costa',value:50000,stage:'Proposta',color:'blue',createdAt:'2026-01-01'});
  await crmDb.domainEvents.add({id:'recent-stage-event',type:'opportunity.proposal',entity:'opportunity',recordId:'920',occurredAt:'2026-12-05T12:00:00.000Z',origin:'manual',actor:'Mariana Costa',correlationId:'recent-stage',payload:{id:'920',name:'Stagnation Co',owner:'Mariana Costa'}});
  expect(await evaluateTemporalEvents()).toBe(0);expect(await crmDb.domainEvents.where('type').equals('opportunity.stagnant').count()).toBe(0);
  await crmDb.domainEvents.update('recent-stage-event',{occurredAt:'2026-11-20T12:00:00.000Z'});
  expect(await evaluateTemporalEvents()).toBe(1);const stagnant=(await crmDb.domainEvents.where('type').equals('opportunity.stagnant').first())!;
  expect(stagnant).toMatchObject({recordId:'920',actor:'Sistema TP CRM',origin:'system',payload:{daysSinceStageChange:17}});
  expect(await evaluateTemporalEvents()).toBe(0);expect(await crmDb.notifications.where('relatedId').equals('920').count()).toBe(1);
  time.mockRestore();await crmDb.delete();
 });
 it('emits health-score change only after a persisted baseline changes',async()=>{
  await crmDb.delete();await crmDb.open();const today=new Date().toISOString().slice(0,10);
  await crmDb.companies.add({id:'health-event-co',name:'Health Event Co',segment:'Serviços',owner:'Julia Martins'});
  await crmDb.customerProfiles.add({companyId:'health-event-co',onboardingStatus:'Concluído',lastInteractionAt:today});
  await evaluateTemporalEvents();expect(await crmDb.domainEvents.where('type').equals('customer.health-score-changed').count()).toBe(0);
  await crmDb.tickets.bulkAdd([1,2,3].map(index=>({id:`health-ticket-${index}`,title:`Ticket ${index}`,customer:'Health Event Co',companyId:'health-event-co',priority:'Baixa' as const,status:'Aberto' as const,assignee:'Pedro Alves',createdAt:new Date().toISOString(),slaDueAt:new Date(Date.now()+7*86_400_000).toISOString()})));
  await evaluateTemporalEvents();const changes=await crmDb.domainEvents.where('type').equals('customer.health-score-changed').toArray();
  expect(changes).toHaveLength(1);expect(changes[0]).toMatchObject({actor:'Sistema TP CRM',origin:'system',payload:{previousHealthScore:expect.any(Number),healthScore:expect.any(Number),previousClassification:expect.any(String),classification:expect.any(String)}});const audit=(await crmDb.auditLogs.toArray()).find(item=>item.eventId===changes[0].id);expect(audit).toMatchObject({before:{healthScore:expect.any(Number)},after:{healthScore:expect.any(Number)},changedFields:['healthScore','classification'],actor:'Sistema TP CRM',origin:'system'});
  expect(await crmDb.activities.where('kind').equals('Retenção').count()).toBeGreaterThan(0);
  expect(await evaluateTemporalEvents()).toBe(0);await crmDb.delete();
 });
});

describe('data quality, controlled merge, and CSV import',()=>{
 it('parses UTF-8 BOM, delimiters, quotes, and line breaks',()=>{
  const parsed=parseCsv('\uFEFFNome;Empresa;Origem\r\n"Ana; Maria";"Acme\nBrasil";Site\r\n');
  expect(parsed.delimiter).toBe(';');expect(parsed.headers).toEqual(['Nome','Empresa','Origem']);expect(parsed.rows[0]).toEqual(['Ana; Maria','Acme\nBrasil','Site']);expect(parsed.errors).toHaveLength(0);
 });
 it('reports record quality denominators and separates exact duplicates from company-name suspicions',()=>{
  const leads=[{id:'l1',name:'Ana',company:'Acme',email:'bad-email',source:'',stage:'Novo' as const,owner:''},{id:'l2',name:'Ana 2',company:'Acme',email:'bad-email',source:'Site',stage:'Novo' as const,owner:'QA'}];
  const companies=[{id:'c1',name:'Café Norte',segment:'',owner:'QA'},{id:'c2',name:'Cafee Norte',segment:'Tecnologia',owner:'QA'}];
  const quality=calculateDataQuality({leads,contacts:[],companies,opportunities:[],activities:[],tickets:[],contracts:[],orders:[],surveys:[],profiles:[],today:'2026-12-06'});
  expect(quality.completeness).toBeLessThan(100);expect(quality.validity).toBe(0);expect(quality.denominators.requiredFields).toBe(16);expect(quality.issues.some(item=>item.category==='Sem origem')).toBe(true);
  const duplicates=findDuplicateCandidates({leads,contacts:[],companies});expect(duplicates.some(item=>item.kind==='leads'&&item.confidence==='Confirmada')).toBe(true);expect(duplicates.some(item=>item.kind==='companies'&&item.confidence==='Suspeita')).toBe(true);
 });
 it('imports valid CSV rows, skips duplicates, and writes one audit record transactionally',async()=>{
  await crmDb.delete();await crmDb.open();const parsed=parseCsv('Nome,Empresa,E-mail,Origem,Responsável\nNova Pessoa,Acme,nova@acme.example,Site,QA\nNova Pessoa,Acme,nova@acme.example,Site,QA');
  const mapping={name:'Nome',company:'Empresa',email:'E-mail',source:'Origem',owner:'Responsável'};const existing={leads:[],contacts:[],companies:[]};const preview=previewCsvImport('Leads',parsed,mapping,existing);
  expect(preview).toMatchObject({ready:1,duplicates:1,invalid:0});const result=await importCsvPreview('Leads',preview,existing,'Mariana Costa');expect(result).toMatchObject({processed:2,imported:1,ignored:1,rejected:0});expect(await crmDb.leads.count()).toBe(1);expect(await crmDb.auditLogs.count()).toBe(1);await crmDb.delete();
 });
 it('merges company relationships atomically and keeps an audit trail',async()=>{
  await crmDb.delete();await crmDb.open();await crmDb.companies.bulkAdd([{id:'c-main',name:'Atlas',segment:'Tech',owner:'QA'},{id:'c-dup',name:'Atlas',segment:'Services',owner:'Other'}]);
  await crmDb.contacts.add({id:'contact-move',name:'Ana',email:'ana@example.test',companyId:'c-dup',role:'',owner:'QA'});await crmDb.orders.add({id:'order-move',companyId:'c-dup',number:'1',totalCents:100,orderDate:'2026-01-01',status:'Concluído'});await crmDb.activities.add({id:'activity-move',title:'Call',kind:'Ligação',dueAt:'2026-01-01',related:'Atlas',companyId:'c-dup',owner:'QA',status:'Pendente'});
  await mergeDuplicateRecords('companies','c-main','c-dup',{name:'Atlas Central',segment:'Tech',owner:'QA'},'Camila Nunes');
  expect(await crmDb.companies.get('c-dup')).toBeUndefined();expect((await crmDb.contacts.get('contact-move'))?.companyId).toBe('c-main');expect((await crmDb.orders.get('order-move'))?.companyId).toBe('c-main');expect((await crmDb.activities.get('activity-move'))?.companyId).toBe('c-main');expect((await crmDb.auditLogs.toArray())[0].action).toBe('records.merged');await crmDb.delete();
 });
 it('reverte mesclagem e vínculos se a gravação da auditoria falhar',async()=>{
  await crmDb.delete();await crmDb.open();await crmDb.companies.bulkAdd([{id:'merge-main',name:'Norte',segment:'Tech',owner:'QA'},{id:'merge-secondary',name:'Norte',segment:'Serviços',owner:'Equipe'}]);
  await crmDb.contacts.add({id:'merge-contact',name:'Ana',email:'ana@north.example',companyId:'merge-secondary',role:'',owner:'QA'});
  const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('merge audit unavailable'));
  await expect(mergeDuplicateRecords('companies','merge-main','merge-secondary',{name:'Norte Principal',segment:'Tech',owner:'QA'},'Camila Nunes')).rejects.toThrow('merge audit unavailable');
  expect((await crmDb.companies.get('merge-main'))?.name).toBe('Norte');expect(await crmDb.companies.get('merge-secondary')).toBeDefined();expect((await crmDb.contacts.get('merge-contact'))?.companyId).toBe('merge-secondary');expect(await crmDb.domainEvents.where('type').equals('records.merged').count()).toBe(0);
  spy.mockRestore();await crmDb.delete();
 });
 it('reverte importação e evento se a auditoria não puder ser gravada',async()=>{
  await crmDb.delete();await crmDb.open();const parsed=parseCsv('Nome,Empresa,E-mail,Origem,Responsável\nImportado,Acme,importado@example.test,Site,QA');
  const preview=previewCsvImport('Leads',parsed,{name:'Nome',company:'Empresa',email:'E-mail',source:'Origem',owner:'Responsável'},{leads:[],contacts:[],companies:[]});
  const spy=vi.spyOn(crmDb.auditLogs,'add').mockRejectedValueOnce(new Error('import audit unavailable'));
  await expect(importCsvPreview('Leads',preview,{leads:[],contacts:[],companies:[]},'Camila Nunes')).rejects.toThrow('import audit unavailable');
  expect(await crmDb.leads.count()).toBe(0);expect(await crmDb.domainEvents.count()).toBe(0);expect(await crmDb.auditLogs.count()).toBe(0);
  spy.mockRestore();await crmDb.delete();
 });
 it('upgrades representative v4 and v5 IndexedDB files without deleting records',async()=>{
  const v4={leads:'&id, name, company, email, stage, owner, archived, campaignId, segment, interest',companies:'&id, name, segment, owner, archived',contacts:'&id, name, email, companyId, owner, archived',opportunities:'&id, company, stage, owner, createdAt, sourceLeadId',activities:'&id, title, kind, dueAt, companyId, leadId, related, owner, status',tickets:'&id, title, customer, companyId, contactId, priority, status, assignee, createdAt',customerProfiles:'&companyId, onboardingStatus, lastInteractionAt',contracts:'&id, companyId, renewalDate, status',orders:'&id, companyId, orderDate, status',surveys:'&id, companyId, contactId, kind, createdAt',campaigns:'&id, name, channel, status, startDate, endDate, owner, archived',metadata:'&key'};
  const v5={...v4,segments:'&id, target, createdAt, updatedAt'};
  for(const [version,schema] of [[4,v4],[5,v5]] as const){await crmDb.delete();const old=new Dexie('tp-crm-local');old.version(version).stores(schema);await old.open();await old.table('leads').put({id:'legacy-v'+version,name:'Legado '+version,company:'Compatibilidade',email:'legacy'+version+'@example.test',source:'Migração',stage:'Novo',owner:'QA'});if(version===5)await old.table('segments').put({id:'legacy-segment',target:'Leads',createdAt:'2026-01-01',updatedAt:'2026-01-01'});old.close();await crmDb.open();expect((await crmDb.leads.get('legacy-v'+version))?.name).toBe('Legado '+version);expect(crmDb.tables.map(table=>table.name)).toContain('domainEvents');if(version===5)expect(await crmDb.segments.get('legacy-segment')).toBeDefined();await crmDb.delete()}
 });
});
