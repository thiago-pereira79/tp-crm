import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Archive, Building2, Check, ContactRound, Pencil, Plus, Search, UserRound, UserRoundCheck, Users, X } from 'lucide-react';
import type { Company, Contact, CoreData, Lead } from './core';
import { convertLeadToContact, demoCoreData, readCoreData } from './core';
import { crmDb, initializeCoreDatabase, saveCoreDatabase } from './database';
import { calculateLeadScore } from './leadScoring';
import { dispatchDomainEvent } from './automationEngine';

type Kind='Leads'|'Contatos'|'Empresas';
type RecordType=Lead|Contact|Company;
type Field={key:string;label:string;placeholder?:string;required?:boolean;options?:string[]};
const fields:Record<Kind,Field[]>={
  Leads:[
    {key:'name',label:'Nome',placeholder:'Nome do lead',required:true},
    {key:'company',label:'Empresa',placeholder:'Nome da empresa',required:true},
    {key:'email',label:'E-mail',placeholder:'nome@empresa.example',required:true},
    {key:'source',label:'Origem',placeholder:'Indicação, site, evento...',required:true},
    {key:'segment',label:'Segmento',placeholder:'Tecnologia, serviços profissionais...'},
    {key:'companySize',label:'Porte',options:['Grande (200+)','Média (50–199)','Pequena (10–49)','Micro (1–9)']},
    {key:'role',label:'Cargo',placeholder:'Cargo ou função'},
    {key:'interest',label:'Interesse',options:['Alto','Médio','Baixo']},
    {key:'owner',label:'Responsável',placeholder:'Pessoa responsável',required:true},
  ],
  Contatos:[{key:'name',label:'Nome',placeholder:'Nome do contato',required:true},{key:'email',label:'E-mail',placeholder:'nome@empresa.example',required:true},{key:'role',label:'Cargo',placeholder:'Cargo ou função'},{key:'owner',label:'Responsável',placeholder:'Pessoa responsável',required:true}],
  Empresas:[{key:'name',label:'Empresa',placeholder:'Nome da empresa',required:true},{key:'segment',label:'Segmento',placeholder:'Setor de atuação'},{key:'owner',label:'Responsável',placeholder:'Pessoa responsável',required:true}],
};

export default function CoreModule({kind,onNotify,initialRecordId}:{kind:Kind;onNotify:(message:string)=>void;initialRecordId?:string}){
  const [data,setData]=useState<CoreData>(()=>{const loaded=readCoreData();return loaded===demoCoreData?{...demoCoreData,leads:[...demoCoreData.leads],companies:[...demoCoreData.companies],contacts:[...demoCoreData.contacts]}:loaded});
  const [query,setQuery]=useState(''),[editing,setEditing]=useState<RecordType|null>(null),[creating,setCreating]=useState(false),[form,setForm]=useState<Record<string,string>>({});
  const activities=useLiveQuery(()=>crmDb.activities.toArray(),[],[])??[];
  const campaigns=useLiveQuery(()=>crmDb.campaigns.toArray(),[],[])??[];
  useEffect(()=>{let active=true;initializeCoreDatabase().then(next=>{if(active)setData(next)}).catch(()=>onNotify('IndexedDB indisponível; usando dados desta sessão'));return()=>{active=false}},[]);
  const title=kind,collection=kind==='Leads'?'leads':kind==='Contatos'?'contacts':'companies';
  const records=(data[collection] as RecordType[]).filter(record=>!record.archived);
  const visible=useMemo(()=>records.filter(record=>JSON.stringify(record).toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'))),[records,query]);
  const persist=(next:CoreData)=>{const before=data;setData(next);void saveCoreDatabase(next).then(async()=>{
    const mapping=[['leads','lead'],['contacts','contact'],['companies','company']] as const;
    for(const [collectionName,entity] of mapping){const oldRows=before[collectionName] as Array<Record<string,unknown>&{id:string}>;const newRows=next[collectionName] as Array<Record<string,unknown>&{id:string}>;for(const row of newRows){const old=oldRows.find(item=>item.id===row.id);const changed=old?Object.keys(row).filter(key=>JSON.stringify(old[key])!==JSON.stringify(row[key])):[];if(old&&changed.length===0)continue;const base={entity,recordId:row.id,actor:String(row.owner??'Mariana Costa'),origin:'manual' as const,changedFields:changed,before:old,after:row,payload:{...row,id:row.id,name:row.name,company:row.company,companyId:entity==='company'?row.id:row.companyId,owner:row.owner}};let type=`${entity}.${old?'updated':'created'}`;if(entity==='lead'&&old&&old.stage!=='Convertido'&&row.stage==='Convertido')type='lead.converted';else if(entity==='lead'&&old&&old.stage!=='Qualificado'&&row.stage==='Qualificado')type='lead.qualified';await dispatchDomainEvent({type,...base});if(entity==='lead'&&row.stage!=='Convertido'){const newScore=calculateLeadScore(row as unknown as Lead,activities),oldScore=old?calculateLeadScore(old as unknown as Lead,activities):undefined;if(oldScore&&oldScore.classification!==newScore.classification)await dispatchDomainEvent({type:'lead.score-changed',entity,recordId:row.id,actor:String(row.owner??'Mariana Costa'),origin:'system',changedFields:['score'],before:{score:oldScore.score,classification:oldScore.classification},after:{score:newScore.score,classification:newScore.classification},payload:{...base.payload,score:newScore.score,classification:newScore.classification}});if(newScore.classification==='Quente'&&oldScore?.classification!=='Quente')await dispatchDomainEvent({type:'lead.hot',entity,recordId:row.id,actor:String(row.owner??'Mariana Costa'),origin:'system',payload:{...base.payload,score:newScore.score,classification:newScore.classification}})}}}
  }).catch(()=>onNotify('Não foi possível gravar em IndexedDB'))};
  const beginCreate=()=>{setForm(kind==='Contatos'?{companyId:data.companies.find(company=>!company.archived)?.id??''}:kind==='Leads'?{interest:'Médio'}:{});setCreating(true)};
  const beginEdit=(record:RecordType)=>{setEditing(record);setForm({...record} as unknown as Record<string,string>)};
  const [openedTarget,setOpenedTarget]=useState('');
  useEffect(()=>{if(!initialRecordId||initialRecordId===openedTarget)return;const record=(data[collection] as RecordType[]).find(item=>item.id===initialRecordId);if(record){setQuery(record.name);beginEdit(record);setOpenedTarget(initialRecordId)}},[initialRecordId,data,collection,openedTarget]);
  const save=(event:React.FormEvent)=>{
    event.preventDefault();const id=editing?.id??`${collection.slice(0,1)}-${Date.now()}`;const next:CoreData={...data};
    if(kind==='Leads'){
      const previous=editing as Lead|null;
      const row:Lead={...previous,id,name:form.name?.trim()??'',company:form.company?.trim()??'',email:form.email?.trim()??'',source:form.source?.trim()||'Entrada manual',stage:(form.stage as Lead['stage'])??previous?.stage??'Novo',owner:form.owner?.trim()??'',segment:form.segment?.trim()||undefined,companySize:(form.companySize as Lead['companySize'])||undefined,role:form.role?.trim()||undefined,interest:(form.interest as Lead['interest'])||undefined,campaignId:form.campaignId||undefined,createdAt:previous?.createdAt??new Date().toISOString().slice(0,10),lastInteractionAt:previous?.lastInteractionAt};
      next.leads=editing?data.leads.map(item=>item.id===id?row:item):[row,...data.leads];
    }else if(kind==='Empresas'){
      const row:Company={id,name:form.name?.trim()??'',segment:form.segment?.trim()??'',owner:form.owner?.trim()??''};next.companies=editing?data.companies.map(item=>item.id===id?row:item):[row,...data.companies];
    }else{
      const row:Contact={id,name:form.name?.trim()??'',email:form.email?.trim()??'',companyId:form.companyId??'',role:form.role?.trim()??'',owner:form.owner?.trim()??''};next.contacts=editing?data.contacts.map(item=>item.id===id?row:item):[row,...data.contacts];
    }
    persist(next);setCreating(false);setEditing(null);onNotify(editing?'Registro atualizado':'Registro criado');
  };
  const convertLead=(id:string)=>{const previous=data.contacts.length;const next=convertLeadToContact(data,id);if(next===data)return;persist(next);onNotify(next.contacts.length===previous?'Lead convertido; contato existente mantido':'Lead convertido em contato e empresa')};
  const archive=(id:string)=>{const next={...data,[collection]:(data[collection] as RecordType[]).map(record=>record.id===id?{...record,archived:true}:record)} as CoreData;persist(next);onNotify('Registro arquivado')};
  const count=kind==='Leads'?{active:data.leads.filter(lead=>!lead.archived&&lead.stage!=='Convertido').length,sub:'leads em acompanhamento'}:kind==='Contatos'?{active:data.contacts.filter(contact=>!contact.archived).length,sub:'contatos relacionados a empresas'}:{active:data.companies.filter(company=>!company.archived).length,sub:'empresas na carteira'};
  const scoreFor=(lead:Lead)=>calculateLeadScore(lead,activities);
  return <section className="core-page">
    <div className="core-summary"><div className="core-summary-icon">{kind==='Leads'?<Users size={18}/>:kind==='Contatos'?<ContactRound size={18}/>:<Building2 size={18}/>}</div><div><b>{count.active}</b><span>{count.sub}</span></div><div className="core-summary-note">Os registros demonstrativos ficam salvos neste navegador.</div></div>
    <div className="core-toolbar"><label className="core-search"><Search size={15}/><input aria-label={`Buscar ${kind.toLocaleLowerCase('pt-BR')}`} value={query} onChange={event=>setQuery(event.target.value)} placeholder={`Buscar ${kind.toLocaleLowerCase('pt-BR')}...`}/></label><button className="button primary" onClick={beginCreate}><Plus size={15}/> Novo registro</button></div>
    <div className="core-table-wrap"><table className="core-table"><thead><tr>{kind==='Leads'?<><th>NOME</th><th>EMPRESA</th><th>ORIGEM</th><th>ETAPA</th><th>LEAD SCORE</th><th>RESPONSÁVEL</th></>:kind==='Empresas'?<><th>EMPRESA</th><th>SEGMENTO</th><th>CONTATOS</th><th>RESPONSÁVEL</th></>:<><th>NOME</th><th>CARGO</th><th>EMPRESA</th><th>E-MAIL</th><th>RESPONSÁVEL</th></>}<th></th></tr></thead>
      <tbody>{visible.map(record=>{const lead=record as Lead,contact=record as Contact,company=record as Company;const related=data.companies.find(item=>item.id===contact.companyId);const score=kind==='Leads'?scoreFor(lead):null;return <tr key={record.id}><td><b className="core-name">{record.name}</b></td>
        {kind==='Leads'?<><td>{lead.company}</td><td>{lead.source}</td><td><span className={`stage-pill ${lead.stage==='Qualificado'?'blue':'slate'}`}>{lead.stage}</span></td><td><div className="lead-score-cell"><b>{score?.score}/100</b><span className={`lead-score-badge ${score?.classification.toLocaleLowerCase('pt-BR')}`}>{score?.classification}</span><details><summary>Justificativa</summary>{score?.factors.map(factor=><small key={factor.key}>{factor.label}: {factor.score}/{factor.max} — {factor.reason}</small>)}<small>Próxima ação: {score?.nextAction}</small></details></div></td><td>{lead.owner}</td></>:kind==='Empresas'?<><td>{company.segment||'—'}</td><td>{data.contacts.filter(item=>!item.archived&&item.companyId===company.id).length} contatos</td><td>{company.owner}</td></>:<><td>{contact.role||'—'}</td><td>{related?.name??'Empresa não vinculada'}</td><td>{contact.email}</td><td>{contact.owner}</td></>}
        <td><div className="record-actions">{kind==='Leads'&&lead.stage!=='Convertido'&&<button aria-label={`Converter lead ${lead.name}`} title="Converter em contato" onClick={()=>convertLead(record.id)}><UserRoundCheck size={14}/></button>}<button aria-label={`Editar ${record.name}`} onClick={()=>beginEdit(record)}><Pencil size={14}/></button><button aria-label={`Arquivar ${record.name}`} onClick={()=>archive(record.id)}><Archive size={14}/></button></div></td></tr>})}</tbody></table>{visible.length===0&&<div className="empty-state">Nenhum registro encontrado.</div>}</div>
    <div className="core-table-footer">Mostrando {visible.length} de {records.length} registros</div>
    {data.companies.length===0&&kind==='Contatos'&&<div className="module-notice"><Building2 size={17}/><span>Crie uma empresa antes de vincular contatos.</span></div>}
    {(creating||editing)&&<div className="overlay" onMouseDown={event=>{if(event.target===event.currentTarget){setCreating(false);setEditing(null)}}}><form className="modal" onSubmit={save}>
      <div className="modal-head"><div><div className="modal-icon"><UserRound size={18}/></div><h2>{editing?'Editar':'Novo'} registro · {title}</h2><p>Informações demonstrativas, armazenadas localmente.</p></div><button className="icon-button" type="button" onClick={()=>{setCreating(false);setEditing(null)}} aria-label="Fechar"><X size={18}/></button></div>
      {fields[kind].map(field=><label key={field.key}>{field.label}{field.options?<select value={form[field.key]??''} onChange={event=>setForm({...form,[field.key]:event.target.value})}><option value="">Selecione...</option>{field.options.map(option=><option key={option}>{option}</option>)}</select>:<input required={field.required} value={form[field.key]??''} onChange={event=>setForm({...form,[field.key]:event.target.value})} placeholder={field.placeholder}/>}</label>)}
      {kind==='Leads'&&<><label>Campanha de aquisição (atribuição única)<select value={form.campaignId??''} onChange={event=>setForm({...form,campaignId:event.target.value})}><option value="">Sem campanha atribuída</option>{campaigns.filter(campaign=>!campaign.archived).map(campaign=><option key={campaign.id} value={campaign.id}>{campaign.name} · {campaign.channel}</option>)}</select></label><label>Etapa<select value={form.stage??(editing as Lead|null)?.stage??'Novo'} onChange={event=>setForm({...form,stage:event.target.value})}>{['Novo','Qualificado','Convertido'].map(stage=><option key={stage}>{stage}</option>)}</select></label></>}
      {kind==='Contatos'&&<label>Empresa<select required value={form.companyId??''} onChange={event=>setForm({...form,companyId:event.target.value})}><option value="">Selecione uma empresa</option>{data.companies.filter(item=>!item.archived).map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
      <div className="modal-actions"><button type="button" className="button secondary" onClick={()=>{setCreating(false);setEditing(null)}}>Cancelar</button><button className="button primary"><Check size={15}/> Salvar</button></div>
    </form></div>}
    <button className="restore-demo" onClick={()=>{if(window.confirm('Restaurar os registros fictícios de leads, contatos e empresas?')){const restored={leads:[...demoCoreData.leads],companies:[...demoCoreData.companies],contacts:[...demoCoreData.contacts]};persist(restored);onNotify('Registros de exemplo restaurados')}}}>Restaurar registros de exemplo</button>
  </section>;
}
