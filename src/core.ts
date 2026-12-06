export type Lead = { id: string; name: string; company: string; email: string; source: string; stage: 'Novo'|'Qualificado'|'Convertido'; owner: string; segment?:string;companySize?:'Grande (200+)'|'Média (50–199)'|'Pequena (10–49)'|'Micro (1–9)';role?:string;interest?:'Alto'|'Médio'|'Baixo';campaignId?:string;createdAt?:string;lastInteractionAt?:string;tags?:string[];archived?: boolean };
export type Company = { id: string; name: string; segment: string; owner: string; tags?:string[];archived?: boolean };
export type Contact = { id: string; name: string; email: string; companyId: string; role: string; owner: string; tags?:string[];archived?: boolean };
export type CoreData = { leads: Lead[]; companies: Company[]; contacts: Contact[] };
export const demoCoreData: CoreData = {
  leads: [
    {id:'l-1',name:'Bruno Martins',company:'Cobalto Sistemas',email:'bruno@cobalto.example',source:'Indicação',stage:'Qualificado',owner:'Mariana Costa'},
    {id:'l-2',name:'Camila Nunes',company:'Vento Norte',email:'camila@ventonorte.example',source:'Evento',stage:'Novo',owner:'Rafael Lima'},
    {id:'l-3',name:'Diego Ramos',company:'Ponto Alto',email:'diego@pontoalto.example',source:'Site',stage:'Novo',owner:'Ana Ribeiro'},
  ],
  companies: [
    {id:'c-1',name:'Atlas Tecnologia',segment:'Tecnologia',owner:'Mariana Costa'},
    {id:'c-2',name:'Orbe Consultoria',segment:'Serviços profissionais',owner:'Rafael Lima'},
    {id:'c-3',name:'Vertex Soluções',segment:'Tecnologia',owner:'Ana Ribeiro'},
  ],
  contacts: [
    {id:'p-1',name:'Luiza Ferreira',email:'luiza@atlas.example',companyId:'c-1',role:'Diretora de Operações',owner:'Mariana Costa'},
    {id:'p-2',name:'Caio Mendes',email:'caio@orbe.example',companyId:'c-2',role:'Sócio',owner:'Rafael Lima'},
    {id:'p-3',name:'Helena Prado',email:'helena@vertex.example',companyId:'c-3',role:'Gerente de TI',owner:'Ana Ribeiro'},
  ],
};
export function readCoreData(): CoreData {
  try { const raw=localStorage.getItem('tpcrm-core-v1'); if(raw){const parsed=JSON.parse(raw) as CoreData; if(parsed.leads&&parsed.companies&&parsed.contacts)return parsed;} } catch { /* restore the fictitious seed after malformed local data */ }
  return demoCoreData;
}

/** Converts a qualified lead into one contact, reusing a matching company and avoiding email duplicates. */
export function convertLeadToContact(data: CoreData, leadId: string, generatedId = Date.now()): CoreData {
  const lead=data.leads.find(item=>item.id===leadId);
  if(!lead||lead.stage==='Convertido') return data;
  const company=data.companies.find(item=>item.name.trim().toLocaleLowerCase('pt-BR')===lead.company.trim().toLocaleLowerCase('pt-BR'))
    ?? {id:`c-${generatedId}`,name:lead.company,segment:'Não informado',owner:lead.owner};
  const companyExists=data.companies.some(item=>item.id===company.id);
  const contactExists=data.contacts.some(item=>item.email.toLocaleLowerCase('pt-BR')===lead.email.toLocaleLowerCase('pt-BR'));
  const contact:Contact={id:`p-${generatedId}`,name:lead.name,email:lead.email,companyId:company.id,role:'',owner:lead.owner};
  return {
    leads:data.leads.map(item=>item.id===leadId?{...item,stage:'Convertido'}:item),
    companies:companyExists?data.companies:[company,...data.companies],
    contacts:contactExists?data.contacts:[contact,...data.contacts],
  };
}
