import { crmDb } from './database';
import { initializeCampaignDatabase, initializeCoreDatabase, initializeCustomerSuccessDatabase, initializeOpportunityDatabase } from './database';
import { initialDeals } from './demoSalesData';
import type { AuditRecord, DomainEventRecord } from './governance';
import { assertCanPerform } from './authorization';

export const CRM_BACKUP_SCHEMA_VERSION = 1;
const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

type BackupPayload = { schemaVersion: number; exportedAt: string; app: 'TP CRM'; tables: Record<string, unknown[]> };

export async function exportCrmBackup(actor:string): Promise<BackupPayload> {
  assertCanPerform(actor,'backup','export');
  const tables: Record<string, unknown[]> = {};
  for (const table of crmDb.tables) tables[table.name] = await table.toArray();
  return { schemaVersion: CRM_BACKUP_SCHEMA_VERSION, exportedAt: new Date().toISOString(), app: 'TP CRM', tables };
}

export function validateCrmBackup(input: unknown): BackupPayload {
  if (!input || typeof input !== 'object') throw new Error('O arquivo não contém um backup TP CRM válido.');
  const value = input as Partial<BackupPayload>;
  if (value.app !== 'TP CRM' || value.schemaVersion !== CRM_BACKUP_SCHEMA_VERSION || typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt)) || !value.tables || typeof value.tables !== 'object') {
    throw new Error('Formato ou versão do backup incompatível com esta versão do TP CRM.');
  }
  const tableNames = crmDb.tables.map(table => table.name);
  if (Object.keys(value.tables).some(name => !tableNames.includes(name))) throw new Error('O backup contém tabelas desconhecidas para este schema.');
  for (const name of tableNames) {
    const rows = value.tables[name];
    if (!Array.isArray(rows)) throw new Error(`Backup incompleto: tabela ${name} ausente ou inválida.`);
    const table = crmDb.table(name);
    const keyPath = table.schema.primKey.keyPath;
    const keys = new Set<string>();
    for (const row of rows) {
      if (!row || typeof row !== 'object') throw new Error(`Registro inválido na tabela ${name}.`);
      const key = Array.isArray(keyPath) ? keyPath.map(k => (row as Record<string, unknown>)[k]).join('\u001f') : (row as Record<string, unknown>)[keyPath as string];
      if (key === undefined || key === null || key === '' || keys.has(JSON.stringify(key))) throw new Error(`Identificador ausente ou duplicado na tabela ${name}.`);
      keys.add(JSON.stringify(key));
    }
  }
  const rows = (name: string) => value.tables![name] as Record<string, unknown>[];
  const ids = (name: string, key: string) => new Set(rows(name).map(row => row[key]));
  const requireRefs = (name: string, field: string, targets: Set<unknown>) => {
    for (const row of rows(name)) if (row[field] !== undefined && row[field] !== null && row[field] !== '' && !targets.has(row[field])) throw new Error(`Relacionamento inválido: ${name}.${field}.`);
  };
  const companies = ids('companies', 'id');
  const contacts = ids('contacts', 'id');
  const leads = ids('leads', 'id');
  const campaigns = ids('campaigns', 'id');
  const segments = ids('segments', 'id');
  requireRefs('contacts', 'companyId', companies);
  requireRefs('activities', 'companyId', companies); requireRefs('activities', 'leadId', leads);
  requireRefs('tickets', 'companyId', companies); requireRefs('tickets', 'contactId', contacts);
  for (const name of ['customerProfiles', 'contracts', 'orders', 'surveys']) requireRefs(name, 'companyId', companies);
  requireRefs('surveys', 'contactId', contacts); requireRefs('opportunities', 'sourceLeadId', leads);
  requireRefs('leads', 'campaignId', campaigns); requireRefs('campaigns', 'audienceSegmentId', segments);
  return value as BackupPayload;
}

export async function parseCrmBackupFile(file: File): Promise<BackupPayload> {
  if (file.size > MAX_BACKUP_BYTES) throw new Error('O backup excede o limite de 20 MB.');
  if (!file.size) throw new Error('O arquivo de backup está vazio.');
  let parsed: unknown;
  try { parsed = JSON.parse(await file.text()) as unknown; } catch { throw new Error('O arquivo não contém JSON válido.'); }
  return validateCrmBackup(parsed);
}

export async function restoreCrmBackup(backup: BackupPayload, actor:string): Promise<void> {
  assertCanPerform(actor,'backup','restore');
  const validated = validateCrmBackup(backup);
  const tables = crmDb.tables;
  await crmDb.transaction('rw', tables, async () => {
    for (const table of tables) await table.clear();
    for (const table of tables) {
      const records = validated.tables[table.name] as never[];
      if (records.length) await table.bulkAdd(records);
    }
    const occurredAt=new Date().toISOString(),correlationId=crypto.randomUUID(),eventId=crypto.randomUUID();
    const event:DomainEventRecord={id:eventId,type:'backup.restored',entity:'system',recordId:'crm-database',occurredAt,origin:'manual',actor,correlationId,payload:{schemaVersion:validated.schemaVersion,tableCount:tables.length}};
    const audit:AuditRecord={id:crypto.randomUUID(),entity:'system',recordId:'crm-database',action:'backup.restored',occurredAt,actor,origin:'manual',result:'success',correlationId,changedFields:tables.map(table=>table.name),after:{schemaVersion:validated.schemaVersion,tableCount:tables.length},eventId};
    await crmDb.domainEvents.add(event);await crmDb.auditLogs.add(audit);
  });
}

export async function restoreOriginalDemoDatabase(actor:string): Promise<void> {
  assertCanPerform(actor,'demo','reset');
  const storageKeys=['tpcrm-core-v1','tpcrm-deals-v2','tpcrm-theme','tpcrm-language'] as const;
  const previousStorage=Object.fromEntries(storageKeys.map(key=>[key,localStorage.getItem(key)]));
  try {
    // IndexedDB and LocalStorage cannot share a transaction. Update only TP CRM keys first;
    // if the IndexedDB transaction fails, restore their exact prior values as compensation.
    localStorage.removeItem('tpcrm-core-v1');
    localStorage.removeItem('tpcrm-deals-v2');
    localStorage.setItem('tpcrm-theme','light');
    localStorage.setItem('tpcrm-language','pt-BR');
    await crmDb.transaction('rw', crmDb.tables, async () => {
      for (const table of crmDb.tables) await table.clear();
      await initializeCoreDatabase();
      await initializeOpportunityDatabase(initialDeals);
      await initializeCustomerSuccessDatabase();
      await initializeCampaignDatabase();
      const occurredAt=new Date().toISOString(),correlationId=crypto.randomUUID(),eventId=crypto.randomUUID();
      await crmDb.domainEvents.add({id:eventId,type:'demo.reset',entity:'system',recordId:'crm-database',occurredAt,origin:'manual',actor,correlationId,payload:{scope:'TP CRM stores; previous history replaced'}});
      await crmDb.auditLogs.add({id:crypto.randomUUID(),entity:'system',recordId:'crm-database',action:'demo.reset',occurredAt,actor,origin:'manual',result:'success',correlationId,changedFields:['demo-data','domain-events','audit-logs','automation-runs','notifications'],after:{scope:'TP CRM stores; previous history replaced'},eventId});
    });
  } catch (error) {
    for(const key of storageKeys){const value=previousStorage[key];try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}catch{/* Preserve the original failure; browser storage may remain unavailable. */}}
    throw error;
  }
}

