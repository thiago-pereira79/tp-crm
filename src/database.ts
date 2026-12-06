import Dexie, { type Table } from 'dexie';
import type { Company, Contact, CoreData, Lead } from './core';
import type { Deal } from './App';
import { demoCoreData, readCoreData } from './core';

type Metadata = { key: string; value: string };
export type ActivityRecord={id:string;title:string;kind:string;dueAt:string;related:string;owner:string;status:'Pendente'|'Concluída'};
export type TicketRecord={id:string;title:string;customer:string;priority:'Baixa'|'Normal'|'Alta';status:'Aberto'|'Em atendimento'|'Resolvido';assignee:string;createdAt:string};
export class TpCrmDatabase extends Dexie {
  leads!: Table<Lead,string>;
  companies!: Table<Company,string>;
  contacts!: Table<Contact,string>;
  opportunities!: Table<Deal,number>;
  activities!: Table<ActivityRecord,string>;
  tickets!: Table<TicketRecord,string>;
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
export async function saveCoreDatabase(data:CoreData):Promise<void>{
  await crmDb.transaction('rw',crmDb.leads,crmDb.companies,crmDb.contacts,async()=>{
    await Promise.all([crmDb.leads.clear(),crmDb.companies.clear(),crmDb.contacts.clear()]);
    await Promise.all([crmDb.leads.bulkPut(data.leads),crmDb.companies.bulkPut(data.companies),crmDb.contacts.bulkPut(data.contacts)]);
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
export async function saveOpportunityDatabase(deals:Deal[]):Promise<void>{
  await crmDb.transaction('rw',crmDb.opportunities,async()=>{await crmDb.opportunities.clear();await crmDb.opportunities.bulkPut(deals)});
}
export const defaultCoreSeed=demoCoreData;
