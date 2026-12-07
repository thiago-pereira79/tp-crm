import type { DemoRole } from './Login';

export type DemoActor = { name: string; role: DemoRole };
export type Resource = 'lead'|'contact'|'company'|'opportunity'|'activity'|'ticket'|'customer'|'contract'|'order'|'survey'|'campaign'|'segment'|'automation'|'notification'|'dataQuality'|'audit'|'backup'|'slaPolicy'|'demo'|'insight';
export type Action = 'read'|'create'|'update'|'archive'|'delete'|'convert'|'move'|'assign'|'merge'|'import'|'export'|'execute'|'manage'|'restore'|'reset';
export class AuthorizationError extends Error { constructor(message='Operação não autorizada para o perfil demonstrativo ativo.'){super(message);this.name='AuthorizationError'} }

export const DEMO_ACTORS: Record<DemoRole,string> = {
  'Administrador':'Mariana Costa','Gestor comercial':'Rafael Lima','Analista de CRM':'Camila Nunes',
  'Consultor comercial':'Ana Ribeiro','Analista de Customer Success':'Julia Martins','Analista de atendimento':'Pedro Alves',
};
const roleByName = new Map(Object.entries(DEMO_ACTORS).map(([role,name])=>[name,role as DemoRole]));
export function roleForActor(actor:unknown):DemoRole|undefined { return typeof actor==='string' ? roleByName.get(actor) : undefined }
export function isDemoRole(role:unknown):role is DemoRole { return typeof role==='string' && Object.prototype.hasOwnProperty.call(DEMO_ACTORS,role) }

const modules: Record<DemoRole,Set<string>> = {
  'Administrador':new Set(['Visão geral','Leads','Contatos','Empresas','Oportunidades','Pipeline','Atividades','Atendimento','Customer Success','Campanhas','Inteligência','Insights','Relatórios','Automações','Auditoria','Notificações','Qualidade de dados','Configurações']),
  'Gestor comercial':new Set(['Visão geral','Leads','Contatos','Empresas','Oportunidades','Pipeline','Atividades','Campanhas','Inteligência','Insights','Relatórios','Notificações','Configurações']),
  'Analista de CRM':new Set(['Visão geral','Leads','Contatos','Empresas','Oportunidades','Pipeline','Campanhas','Inteligência','Insights','Relatórios','Auditoria','Notificações','Qualidade de dados','Configurações']),
  'Consultor comercial':new Set(['Visão geral','Leads','Contatos','Oportunidades','Pipeline','Atividades','Notificações','Configurações']),
  'Analista de Customer Success':new Set(['Visão geral','Contatos','Empresas','Customer Success','Atividades','Atendimento','Inteligência','Insights','Relatórios','Notificações','Configurações']),
  'Analista de atendimento':new Set(['Visão geral','Contatos','Atividades','Atendimento','Notificações','Configurações']),
};
export function canAccessModule(role:unknown,module:string):boolean { return isDemoRole(role) && modules[role].has(module) }
const moduleFor:Record<Resource,string>={lead:'Leads',contact:'Contatos',company:'Empresas',opportunity:'Oportunidades',activity:'Atividades',ticket:'Atendimento',customer:'Customer Success',contract:'Customer Success',order:'Customer Success',survey:'Customer Success',campaign:'Campanhas',segment:'Inteligência',automation:'Automações',notification:'Notificações',dataQuality:'Qualidade de dados',audit:'Auditoria',backup:'Configurações',slaPolicy:'Configurações',demo:'Configurações',insight:'Insights'};
const restricted:Partial<Record<Resource,Partial<Record<Action,DemoRole[]>>>>={
  audit:{read:['Administrador','Analista de CRM']},
  automation:{read:['Administrador'],'create':['Administrador'],'update':['Administrador'],'archive':['Administrador'],delete:['Administrador'],execute:['Administrador'],manage:['Administrador']},
  dataQuality:{import:['Administrador','Analista de CRM'],merge:['Administrador','Analista de CRM']},
  backup:{export:['Administrador','Analista de CRM'],restore:['Administrador'],reset:['Administrador']},
  slaPolicy:{manage:['Administrador']}, demo:{reset:['Administrador']},
};
export function canPerform(actor:unknown,resource:Resource|string,action:Action|string):boolean {
  const role=roleForActor(actor); if(!role)return false;
  if(!['read','create','update','archive','delete','convert','move','assign','merge','import','export','execute','manage','restore','reset'].includes(action))return false;
  if(!(resource in moduleFor))return false;
  const allowed=restricted[resource as Resource]?.[action as Action];
  if(allowed)return allowed.includes(role);
  if(!canAccessModule(role,moduleFor[resource as Resource]))return false;
  return ['read','create','update','archive','delete','convert','move','assign','export'].includes(action as Action);
}
export function assertCanPerform(actor:unknown,resource:Resource|string,action:Action|string):asserts actor is string { if(!canPerform(actor,resource,action))throw new AuthorizationError() }

export function permissionForMutation(entity:string,type:string):{resource:Resource;action:Action} {
  const aliases:Record<string,Resource>={'customer-profile':'customer','automation-rule':'automation','sla-policy':'slaPolicy'};
  const resource=(aliases[entity]??entity) as Resource;
  let action:Action='update';
  if(resource==='slaPolicy')action='manage';
  if(/\.created$/.test(type))action='create';
  else if(/\.deleted$/.test(type))action='delete';
  else if(/\.archived$/.test(type))action='archive';
  else if(/\.converted$/.test(type))action='convert';
  else if(/\.merged$/.test(type))action='merge';
  else if(/\.imported$/.test(type))action='import';
  else if(/\.stage-changed$|\.proposal$|\.won$|\.lost$/.test(type))action='move';
  else if(/\.assigned$/.test(type))action='assign';
  return {resource,action};
}
