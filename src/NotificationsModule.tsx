import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Bell, Check } from 'lucide-react';
import { crmDb } from './database';
import { persistDomainMutation } from './governance';
import type { NotificationCategory, NotificationRecord } from './governance';
import { markAllNotificationsRead } from './auditedMutations';
const categories:NotificationCategory[]=['Comercial','Customer Success','Atendimento','SLA','Atividades','Automações','Qualidade de dados','Sistema'];
export default function NotificationsModule({onNavigate,onNotify,actor}:{onNavigate:(entity?:string,id?:string)=>void;onNotify:(message:string)=>void;actor:string}){
 const notifications=useLiveQuery(()=>crmDb.notifications.orderBy('createdAt').reverse().toArray(),[],[])??[];
 const [category,setCategory]=useState('Todas'),[status,setStatus]=useState('Todas');
 const visible=useMemo(()=>notifications.filter(item=>(category==='Todas'||item.category===category)&&(status==='Todas'||item.status===status)),[notifications,category,status]);
 const unread=notifications.filter(item=>item.status==='Não lida').length;
 const markRead=async(item:NotificationRecord)=>{if(item.status==='Lida')return;await persistDomainMutation({type:'notification.read',entity:'notification',recordId:item.id,actor,origin:'manual',changedFields:['status'],before:{status:item.status},after:{status:'Lida'},payload:{notificationId:item.id}},[crmDb.notifications],()=>crmDb.notifications.update(item.id,{status:'Lida'}))};
 const markAll=async()=>{const count=await markAllNotificationsRead(actor);if(count)onNotify('Notificações marcadas como lidas')};
 return <section className="governance-module"><div className="core-summary"><Bell size={20}/><div><b>{unread}</b><span>notificações não lidas</span></div><button className="button secondary" disabled={!unread} onClick={()=>void markAll()}><Check size={14}/> Marcar todas como lidas</button></div><div className="core-toolbar"><select aria-label="Categoria da notificação" value={category} onChange={e=>setCategory(e.target.value)}><option>Todas</option>{categories.map(item=><option key={item}>{item}</option>)}</select><select aria-label="Status da notificação" value={status} onChange={e=>setStatus(e.target.value)}><option>Todas</option><option>Não lida</option><option>Lida</option></select></div><div className="notification-list">{visible.map(item=><article className={`notification-item ${item.status==='Não lida'?'unread':''}`} key={item.id}><span className={`notification-priority ${item.priority.toLowerCase()}`}/><div><div className="notification-item-head"><b>{item.title}</b><span>{new Date(item.createdAt).toLocaleString('pt-BR')}</span></div><p>{item.message}</p><small>{item.category} · {item.recipient||'Workspace'} · {item.status}</small></div><div className="notification-actions">{item.relatedEntity&&<button className="text-button" onClick={()=>{void markRead(item);onNavigate(item.relatedEntity,item.relatedId)}}>Abrir registro</button>}{item.status==='Não lida'&&<button className="text-button" onClick={()=>void markRead(item)}>Marcar lida</button>}</div></article>)}{!visible.length&&<div className="empty-state">Nenhuma notificação para os filtros selecionados.</div>}</div></section>
}
