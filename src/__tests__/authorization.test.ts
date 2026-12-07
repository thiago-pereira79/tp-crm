import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { crmDb } from '../database';
import { assertCanPerform, canAccessModule, canPerform, AuthorizationError } from '../authorization';
import { persistCoreMutation, persistDomainMutation, type DomainEventRecord } from '../governance';
import { exportCrmBackup, restoreOriginalDemoDatabase } from '../backup';
import { importCsvPreview } from '../csvImport';
import { mergeDuplicateRecords } from '../dataQuality';
import { executeAutomationsForEvent } from '../automationEngine';

const actors={admin:'Mariana Costa',manager:'Rafael Lima',crm:'Camila Nunes',consultant:'Ana Ribeiro',cs:'Julia Martins',support:'Pedro Alves'};
afterEach(async()=>{if(crmDb.isOpen())await crmDb.delete()});

describe('política RBAC demonstrativa',()=>{
 it.each([
  [actors.admin,'audit','read',true],[actors.crm,'audit','read',true],[actors.manager,'audit','read',false],
  [actors.consultant,'lead','create',true],[actors.support,'lead','create',false],[actors.cs,'contract','create',true],
  [actors.crm,'dataQuality','merge',true],[actors.manager,'dataQuality','merge',false],
  [actors.admin,'automation','execute',true],[actors.crm,'automation','execute',false],
  [actors.admin,'backup','restore',true],[actors.crm,'backup','restore',false],
  ['not a demo user','lead','create',false],['','lead','create',false],
 ] as const)('decide %s / %s / %s => %s',(actor,resource,action,expected)=>{
  expect(canPerform(actor,resource,action)).toBe(expected);
 });
 it('nega recursos e operações desconhecidos por padrão e compartilha módulo com a navegação',()=>{
  expect(canPerform(actors.admin,'unknown-resource','read')).toBe(false);
  expect(canPerform(actors.admin,'lead','superuser')).toBe(false);
  expect(canAccessModule('Analista de atendimento','Atendimento')).toBe(true);
  expect(canAccessModule('Analista de atendimento','Auditoria')).toBe(false);
  expect(()=>assertCanPerform(undefined,'lead','create')).toThrow(AuthorizationError);
 });
 it('bloqueia mutação direta negada antes de gravar registro, evento ou auditoria',async()=>{
  await crmDb.open();
  const before={leads:[],contacts:[],companies:[]},lead={id:'denied-lead',name:'Denied',company:'Example',email:'x@example.test',source:'manual',stage:'Novo' as const,owner:'Ana Ribeiro'};
  await expect(persistCoreMutation(before,{...before,leads:[lead]},actors.support)).rejects.toBeInstanceOf(AuthorizationError);
  await expect(persistDomainMutation({type:'ticket.created',entity:'ticket',recordId:'denied-ticket',actor:actors.consultant,origin:'manual'},[crmDb.tickets],()=>crmDb.tickets.add({id:'denied-ticket',title:'x',customer:'x',priority:'Baixa',status:'Aberto',assignee:actors.consultant,createdAt:new Date().toISOString()}))).rejects.toBeInstanceOf(AuthorizationError);
  expect(await crmDb.leads.count()).toBe(0);expect(await crmDb.tickets.count()).toBe(0);
  expect(await crmDb.domainEvents.count()).toBe(0);expect(await crmDb.auditLogs.count()).toBe(0);
 });
 it('permite escrita conforme perfil e não concede exportação/redefinição privilegiadas',async()=>{
  await crmDb.open();
  const before={leads:[],contacts:[],companies:[]},lead={id:'allowed-lead',name:'Allowed',company:'Example',email:'x@example.test',source:'manual',stage:'Novo' as const,owner:actors.consultant};
  await persistCoreMutation(before,{...before,leads:[lead]},actors.consultant);
  expect(await crmDb.leads.get(lead.id)).toEqual(lead);
  await expect(exportCrmBackup(actors.consultant)).rejects.toBeInstanceOf(AuthorizationError);
  await expect(restoreOriginalDemoDatabase(actors.crm)).rejects.toBeInstanceOf(AuthorizationError);
  expect((await crmDb.auditLogs.toArray()).filter(item=>item.recordId===lead.id)).toHaveLength(1);
 });
 it('nega importação, mesclagem e execução manual no serviço sem trilha de sucesso',async()=>{
  await crmDb.open();
  const preview={rows:[{row:2,values:{name:'Novo',company:'Example',email:'new@example.test',source:'Site',owner:actors.consultant},status:'Pronto' as const,messages:[]}],ready:1,duplicates:0,invalid:0};
  const existing={leads:[],contacts:[],companies:[]};
  await expect(importCsvPreview('Leads',preview,existing,actors.consultant)).rejects.toBeInstanceOf(AuthorizationError);
  await expect(mergeDuplicateRecords('leads','a','b',{},actors.consultant)).rejects.toBeInstanceOf(AuthorizationError);
  const event:DomainEventRecord={id:'manual-denied-event',type:'lead.created',entity:'lead',recordId:'a',occurredAt:new Date().toISOString(),origin:'manual',actor:actors.crm,correlationId:'denied-correlation',payload:{id:'a',name:'Denied',owner:actors.crm}};
  await expect(executeAutomationsForEvent(event,['some-rule'])).rejects.toBeInstanceOf(AuthorizationError);
  expect(await crmDb.leads.count()).toBe(0);expect(await crmDb.domainEvents.count()).toBe(0);
  expect(await crmDb.auditLogs.count()).toBe(0);expect(await crmDb.automationRuns.count()).toBe(0);
 });
});
