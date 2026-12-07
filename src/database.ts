import Dexie, { type Table } from 'dexie';
import type { Company, Contact, CoreData, Lead } from './core';
import type { Deal } from './App';
import { demoCoreData, readCoreData } from './core';
import type { CustomerProfile, ContractRecord, OrderRecord, SurveyRecord } from './customerSuccess';
import type { CampaignRecord } from './campaigns';
import type { SavedSegment } from './intelligence';
import type { AuditRecord, DomainEventRecord, NotificationRecord, AutomationRule, AutomationRun } from './governance';

type Metadata = { key: string; value: string };
export type ActivityRecord={id:string;title:string;kind:string;dueAt:string;related:string;companyId?:string;leadId?:string;completedAt?:string;owner:string;status:'Pendente'|'Concluída'};
export type TicketRecord={id:string;title:string;customer:string;companyId?:string;contactId?:string;priority:'Baixa'|'Normal'|'Alta';status:'Aberto'|'Em atendimento'|'Resolvido';assignee:string;createdAt:string;slaDueAt?:string;slaPausedAt?:string;slaPausedMs?:number;slaMode?:'elapsed'|'business';slaPolicy?:{timezone:string;weekdays:number[];startTime:string;endTime:string;holidays:string[]};slaRemainingMinutes?:number;firstResponseAt?:string;resolvedAt?:string};
export class TpCrmDatabase extends Dexie {
  leads!: Table<Lead,string>;
  companies!: Table<Company,string>;
  contacts!: Table<Contact,string>;
  opportunities!: Table<Deal,number>;
  activities!: Table<ActivityRecord,string>;
  tickets!: Table<TicketRecord,string>;
  customerProfiles!: Table<CustomerProfile,string>;
  contracts!: Table<ContractRecord,string>;
  orders!: Table<OrderRecord,string>;
  surveys!: Table<SurveyRecord,string>;
  campaigns!: Table<CampaignRecord,string>;
  segments!: Table<SavedSegment,string>;
  domainEvents!: Table<DomainEventRecord,string>;
  auditLogs!: Table<AuditRecord,string>;
  notifications!: Table<NotificationRecord,string>;
  automationRules!: Table<AutomationRule,string>;
  automationRuns!: Table<AutomationRun,string>;
  metadata!: Table<Metadata,string>;
  constructor(){
    super('tp-crm-local');
    this.version(1).stores({
      leads:'&id, name, company, email, stage, owner, archived',
      companies:'&id, name, segment, owner, archived',
      contacts:'&id, name, email, companyId, owner, archived',
      opportunities:'&id, company, stage, owner, createdAt',
      metadata:'&key',
    });
    this.version(2).stores({
      leads:'&id, name, company, email, stage, owner, archived',
      companies:'&id, name, segment, owner, archived',
      contacts:'&id, name, email, companyId, owner, archived',
      opportunities:'&id, company, stage, owner, createdAt',
      activities:'&id, title, kind, dueAt, related, owner, status',
      tickets:'&id, title, customer, priority, status, assignee, createdAt',
      metadata:'&key',
    });
    this.version(3).stores({
      leads:'&id, name, company, email, stage, owner, archived',
      companies:'&id, name, segment, owner, archived',
      contacts:'&id, name, email, companyId, owner, archived',
      opportunities:'&id, company, stage, owner, createdAt',
      activities:'&id, title, kind, dueAt, companyId, related, owner, status',
      tickets:'&id, title, customer, companyId, contactId, priority, status, assignee, createdAt',
      customerProfiles:'&companyId, onboardingStatus, lastInteractionAt',
      contracts:'&id, companyId, renewalDate, status',
      orders:'&id, companyId, orderDate, status',
      surveys:'&id, companyId, contactId, kind, createdAt',
      metadata:'&key',
    });
    this.version(4).stores({
      leads:'&id, name, company, email, stage, owner, archived, campaignId, segment, interest',
      companies:'&id, name, segment, owner, archived',
      contacts:'&id, name, email, companyId, owner, archived',
      opportunities:'&id, company, stage, owner, createdAt, sourceLeadId',
      activities:'&id, title, kind, dueAt, companyId, leadId, related, owner, status',
      tickets:'&id, title, customer, companyId, contactId, priority, status, assignee, createdAt',
      customerProfiles:'&companyId, onboardingStatus, lastInteractionAt',
      contracts:'&id, companyId, renewalDate, status',
      orders:'&id, companyId, orderDate, status',
      surveys:'&id, companyId, contactId, kind, createdAt',
      campaigns:'&id, name, channel, status, startDate, endDate, owner, archived',
      metadata:'&key',
    });
    this.version(5).stores({
      leads:'&id, name, company, email, stage, owner, archived, campaignId, segment, interest',
      companies:'&id, name, segment, owner, archived',
      contacts:'&id, name, email, companyId, owner, archived',
      opportunities:'&id, company, stage, owner, createdAt, sourceLeadId',
      activities:'&id, title, kind, dueAt, companyId, leadId, related, owner, status',
      tickets:'&id, title, customer, companyId, contactId, priority, status, assignee, createdAt',
      customerProfiles:'&companyId, onboardingStatus, lastInteractionAt',
      contracts:'&id, companyId, renewalDate, status',
      orders:'&id, companyId, orderDate, status',
      surveys:'&id, companyId, contactId, kind, createdAt',
      campaigns:'&id, name, channel, status, startDate, endDate, owner, archived',
      segments:'&id, target, createdAt, updatedAt',
      metadata:'&key',
    });
    this.version(6).stores({
      leads:'&id, name, company, email, stage, owner, archived, campaignId, segment, interest',
      companies:'&id, name, segment, owner, archived',
      contacts:'&id, name, email, companyId, owner, archived',
      opportunities:'&id, company, stage, owner, createdAt, sourceLeadId',
      activities:'&id, title, kind, dueAt, companyId, leadId, related, owner, status',
      tickets:'&id, title, customer, companyId, contactId, priority, status, assignee, createdAt',
      customerProfiles:'&companyId, onboardingStatus, lastInteractionAt',
      contracts:'&id, companyId, renewalDate, status',
      orders:'&id, companyId, orderDate, status',
      surveys:'&id, companyId, contactId, kind, createdAt',
      campaigns:'&id, name, channel, status, startDate, endDate, owner, archived',
      segments:'&id, target, createdAt, updatedAt',
      domainEvents:'&id, type, entity, recordId, occurredAt, processedAt, correlationId',
      auditLogs:'&id, entity, recordId, action, occurredAt, actor, origin, correlationId',
      notifications:'&id, &dedupeKey, category, status, priority, createdAt, relatedEntity, relatedId',
      automationRules:'&id, trigger, active, archived, updatedAt',
      automationRuns:'&id, [ruleId+eventId], ruleId, eventId, status, startedAt',
      metadata:'&key',
    });
    const demoProfiles:Record<string,string>={'Mariana Costa':'Administrador','Administrador TP CRM':'Administrador','Administrador':'Administrador','Rafael Lima':'Gestor comercial','Camila Nunes':'Analista de CRM','Ana Ribeiro':'Consultor comercial','Julia Martins':'Analista de Customer Success','Pedro Alves':'Analista de atendimento','Sistema TP CRM':'Sistema','Sistema':'Sistema'};
    this.auditLogs.hook('creating',(_key,record)=>{
      record.actorId??=record.actor.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      record.profile??=demoProfiles[record.actor]??'Perfil demonstrativo não identificado';
    });
  }
}
export const crmDb=new TpCrmDatabase();

export async function initializeCoreDatabase():Promise<CoreData>{
  return crmDb.transaction('rw',crmDb.leads,crmDb.companies,crmDb.contacts,crmDb.metadata,async()=>{
    if(!await crmDb.metadata.get('core-seed-v1')){
      const legacy=readCoreData()??demoCoreData;
      await Promise.all([crmDb.leads.bulkPut(legacy.leads),crmDb.companies.bulkPut(legacy.companies),crmDb.contacts.bulkPut(legacy.contacts)]);
      await crmDb.metadata.put({key:'core-seed-v1',value:'1'});
    }
    const [leads,companies,contacts]=await Promise.all([crmDb.leads.toArray(),crmDb.companies.toArray(),crmDb.contacts.toArray()]);
    return {leads,companies,contacts};
  });
}
export async function initializeOpportunityDatabase(seed:Deal[]):Promise<Deal[]>{
  return crmDb.transaction('rw',crmDb.opportunities,crmDb.metadata,async()=>{
    if(!await crmDb.metadata.get('opportunity-seed-v1')){
      let legacy=seed;
      try{const raw=localStorage.getItem('tpcrm-deals-v2');if(raw)legacy=JSON.parse(raw) as Deal[]}catch{/* use the fictitious seed on malformed legacy data */}
      await crmDb.opportunities.bulkPut(legacy);
      await crmDb.metadata.put({key:'opportunity-seed-v1',value:'1'});
    }
    return crmDb.opportunities.toArray();
  });
}
export async function initializeCustomerSuccessDatabase():Promise<void>{
  await initializeCoreDatabase();
  await crmDb.transaction('rw',crmDb.customerProfiles,crmDb.contracts,crmDb.orders,crmDb.surveys,crmDb.metadata,async()=>{
    if(await crmDb.metadata.get('customer-success-seed-v1'))return;
    const addDays=(days:number)=>{const d=new Date();d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)};
    const profiles:CustomerProfile[]=[
      {companyId:'c-1',onboardingStatus:'Concluído',lastInteractionAt:addDays(-4)},
      {companyId:'c-2',onboardingStatus:'Em andamento',lastInteractionAt:addDays(-26)},
      {companyId:'c-3',onboardingStatus:'Concluído',lastInteractionAt:addDays(-74)},
    ];
    const contracts:ContractRecord[]=[
      {id:'contract-1',companyId:'c-1',name:'Plano Enterprise — Anual',valueCents:9_600_000,startDate:addDays(-300),renewalDate:addDays(65),status:'Ativo'},
      {id:'contract-2',companyId:'c-2',name:'Plano Growth — Anual',valueCents:5_400_000,startDate:addDays(-310),renewalDate:addDays(24),status:'Em renovação'},
      {id:'contract-3',companyId:'c-3',name:'Plano Business — Anual',valueCents:3_600_000,startDate:addDays(-270),renewalDate:addDays(120),status:'Ativo'},
    ];
    const orders:OrderRecord[]=[
      {id:'order-1',companyId:'c-1',number:'TP-1001',totalCents:2_400_000,orderDate:addDays(-140),status:'Concluído'},
      {id:'order-2',companyId:'c-1',number:'TP-1048',totalCents:1_250_000,orderDate:addDays(-45),status:'Concluído'},
      {id:'order-3',companyId:'c-2',number:'TP-1022',totalCents:850_000,orderDate:addDays(-95),status:'Concluído'},
      {id:'order-4',companyId:'c-3',number:'TP-1090',totalCents:1_500_000,orderDate:addDays(-210),status:'Concluído'},
    ];
    const surveys:SurveyRecord[]=[
      {id:'survey-1',companyId:'c-1',kind:'NPS',score:9,comment:'Atendimento consistente',createdAt:addDays(-18)},
      {id:'survey-2',companyId:'c-1',kind:'CSAT',score:5,comment:'Implantação tranquila',createdAt:addDays(-18)},
      {id:'survey-3',companyId:'c-2',kind:'NPS',score:6,comment:'Aguardando retorno de uma solicitação',createdAt:addDays(-32)},
      {id:'survey-4',companyId:'c-2',kind:'CSAT',score:3,comment:'Tempo de resposta pode melhorar',createdAt:addDays(-32)},
      {id:'survey-5',companyId:'c-3',kind:'NPS',score:4,comment:'Pouco contato recente',createdAt:addDays(-82)},
    ];
    await Promise.all([
      crmDb.customerProfiles.bulkPut(profiles),crmDb.contracts.bulkPut(contracts),
      crmDb.orders.bulkPut(orders),crmDb.surveys.bulkPut(surveys),
      crmDb.metadata.put({key:'customer-success-seed-v1',value:'1'}),
    ]);
  });
}
export async function initializeCampaignDatabase():Promise<void>{
  await initializeCoreDatabase();
  await crmDb.transaction('rw',crmDb.campaigns,crmDb.leads,crmDb.metadata,async()=>{
    if(await crmDb.metadata.get('campaign-seed-v1'))return;
    const now=new Date().toISOString().slice(0,10);
    const campaigns:CampaignRecord[]=[
      {id:'campaign-event-demo',name:'Feira B2B de tecnologia',channel:'Evento',budgetCents:400_000,spendCents:275_000,startDate:'2026-10-01',endDate:'2026-12-30',owner:'Rafael Lima',status:'Ativa',createdAt:now},
      {id:'campaign-content-demo',name:'Conteúdo e aquisição orgânica',channel:'Conteúdo',budgetCents:240_000,spendCents:112_500,startDate:'2026-10-01',endDate:'2026-12-30',owner:'Camila Nunes',status:'Ativa',createdAt:now},
    ];
    await crmDb.campaigns.bulkPut(campaigns);
    const eventLead=await crmDb.leads.get('l-2');
    const contentLead=await crmDb.leads.get('l-3');
    if(eventLead?.source==='Evento'&&!eventLead.campaignId)await crmDb.leads.update('l-2',{campaignId:'campaign-event-demo'});
    if(contentLead?.source==='Site'&&!contentLead.campaignId)await crmDb.leads.update('l-3',{campaignId:'campaign-content-demo'});
    await crmDb.metadata.put({key:'campaign-seed-v1',value:'1'});
  });
}
export const defaultCoreSeed=demoCoreData;
