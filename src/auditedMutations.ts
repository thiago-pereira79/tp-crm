import { crmDb, type ActivityRecord, type TicketRecord } from './database';
import type { ContractRecord } from './customerSuccess';
import type { CampaignRecord } from './campaigns';
import type { SavedSegment } from './intelligence';
import { assertCanPerform } from './authorization';
import { persistDomainMutation } from './governance';
import { toggleTicketSla, type SlaPolicy } from './ticketSla';

export async function setActivityStatus(item: ActivityRecord, status: ActivityRecord['status'], actor: string, at = new Date().toISOString()) {
  const changes = { status, completedAt: status === 'Concluída' ? at : undefined };
  return persistDomainMutation({ type: status === 'Concluída' ? 'activity.completed' : 'activity.updated', entity: 'activity', recordId: item.id, actor, origin: 'manual', changedFields: ['status', 'completedAt'], before: { status: item.status, completedAt: item.completedAt }, after: changes, payload: { ...item, ...changes, name: item.title } }, [crmDb.activities], () => crmDb.activities.update(item.id, changes));
}

export async function setTicketStatus(item: TicketRecord, status: TicketRecord['status'], actor: string, at = new Date().toISOString()) {
  const firstResponseAt = status === 'Em atendimento' && !item.firstResponseAt ? at : item.firstResponseAt;
  const changes = { status, firstResponseAt, resolvedAt: status === 'Resolvido' ? at : undefined };
  const type = status === 'Resolvido' ? 'ticket.resolved' : firstResponseAt !== item.firstResponseAt ? 'ticket.first-response' : 'ticket.updated';
  return persistDomainMutation({ type, entity: 'ticket', recordId: item.id, actor, origin: 'manual', changedFields: Object.keys(changes), before: { status: item.status, firstResponseAt: item.firstResponseAt, resolvedAt: item.resolvedAt }, after: changes, payload: { ...item, ...changes, name: item.title, owner: item.assignee } }, [crmDb.tickets], () => crmDb.tickets.update(item.id, changes));
}

export async function toggleTicketSlaState(item: TicketRecord, actor: string, at: number, policy: SlaPolicy) {
  const changes = toggleTicketSla(item, at, policy);
  const type = item.slaPausedAt ? 'ticket.sla-resumed' : 'ticket.sla-paused';
  return persistDomainMutation({ type, entity: 'ticket', recordId: item.id, actor, origin: 'manual', changedFields: Object.keys(changes), before: { slaPausedAt: item.slaPausedAt, slaDueAt: item.slaDueAt, slaPausedMs: item.slaPausedMs }, after: changes, payload: { ...item, ...changes, name: item.title, owner: item.assignee } }, [crmDb.tickets], () => crmDb.tickets.update(item.id, changes));
}

export async function setContractStatus(item: ContractRecord, status: ContractRecord['status'], actor: string, date = new Date().toISOString().slice(0, 10)) {
  const changes = { status, cancelledAt: status === 'Cancelado' ? date : undefined };
  return persistDomainMutation({ type: 'contract.status-changed', entity: 'contract', recordId: item.id, actor, origin: 'manual', changedFields: Object.keys(changes), before: { status: item.status, cancelledAt: item.cancelledAt }, after: changes, payload: { companyId: item.companyId, status } }, [crmDb.contracts], () => crmDb.contracts.update(item.id, changes));
}

export async function persistCampaignRecord(record: CampaignRecord, before: CampaignRecord | undefined, actor: string, action: 'created'|'updated'|'archived'|'audience-refreshed' = before ? 'updated' : 'created') {
  const type = `campaign.${action}`;
  const changedFields = before ? Object.keys(record).filter(key => JSON.stringify((record as unknown as Record<string, unknown>)[key]) !== JSON.stringify((before as unknown as Record<string, unknown>)[key])) : Object.keys(record);
  return persistDomainMutation({ type, entity: 'campaign', recordId: record.id, actor, origin: 'manual', changedFields, before: before as unknown as Record<string, unknown>|undefined, after: record as unknown as Record<string, unknown>, payload: { id: record.id, name: record.name, owner: record.owner, audienceSegmentId: record.audienceSegmentId } }, [crmDb.campaigns], () => crmDb.campaigns.put(record));
}

export async function persistSegmentRecord(record: SavedSegment, before: SavedSegment | undefined, actor: string) {
  return persistDomainMutation({ type: before ? 'segment.updated' : 'segment.created', entity: 'segment', recordId: record.id, actor, origin: 'manual', changedFields: before ? Object.keys(record).filter(key => JSON.stringify((record as unknown as Record<string, unknown>)[key]) !== JSON.stringify((before as unknown as Record<string, unknown>)[key])) : Object.keys(record), before: before as unknown as Record<string, unknown>|undefined, after: record as unknown as Record<string, unknown>, payload: { id: record.id, name: record.name, target: record.target } }, [crmDb.segments], () => crmDb.segments.put(record));
}

/** Deleting a segment atomically detaches campaign references while preserving each materialized audience. */
export async function deleteSegmentPreservingCampaigns(segment: SavedSegment, actor: string) {
  assertCanPerform(actor, 'segment', 'delete');
  const now = new Date().toISOString();
  return crmDb.transaction('rw', [crmDb.segments, crmDb.campaigns, crmDb.domainEvents, crmDb.auditLogs], async () => {
    const campaigns = (await crmDb.campaigns.toArray()).filter(campaign => campaign.audienceSegmentId === segment.id);
    await crmDb.segments.delete(segment.id);
    for (const campaign of campaigns) {
      const after = { ...campaign, audienceSegmentId: undefined };
      const eventId = crypto.randomUUID(), correlationId = crypto.randomUUID();
      await crmDb.campaigns.put(after);
      await crmDb.domainEvents.add({ id: eventId, type: 'campaign.audience-detached', entity: 'campaign', recordId: campaign.id, occurredAt: now, actor, origin: 'manual', correlationId, payload: { id: campaign.id, segmentId: segment.id } });
      await crmDb.auditLogs.add({ id: crypto.randomUUID(), entity: 'campaign', recordId: campaign.id, action: 'campaign.audience-detached', occurredAt: now, actor, origin: 'manual', result: 'success', correlationId, changedFields: ['audienceSegmentId'], before: { audienceSegmentId: segment.id, audienceLeadIds: campaign.audienceLeadIds }, after: { audienceSegmentId: undefined, audienceLeadIds: campaign.audienceLeadIds }, eventId });
    }
    const eventId = crypto.randomUUID(), correlationId = crypto.randomUUID();
    await crmDb.domainEvents.add({ id: eventId, type: 'segment.deleted', entity: 'segment', recordId: segment.id, occurredAt: now, actor, origin: 'manual', correlationId, payload: { id: segment.id, name: segment.name } });
    await crmDb.auditLogs.add({ id: crypto.randomUUID(), entity: 'segment', recordId: segment.id, action: 'segment.deleted', occurredAt: now, actor, origin: 'manual', result: 'success', correlationId, changedFields: Object.keys(segment), before: segment as unknown as Record<string, unknown>, eventId });
  });
}

export async function markAllNotificationsRead(actor: string) {
  assertCanPerform(actor, 'notification', 'update');
  const now = new Date().toISOString(), correlationId = crypto.randomUUID(), eventId = crypto.randomUUID();
  return crmDb.transaction('rw', [crmDb.notifications, crmDb.domainEvents, crmDb.auditLogs], async () => {
    const pending = await crmDb.notifications.where('status').equals('Não lida').toArray();
    if (!pending.length) return 0;
    for (const item of pending) await crmDb.notifications.update(item.id, { status: 'Lida' });
    await crmDb.domainEvents.add({ id: eventId, type: 'notifications.marked-all-read', entity: 'notification', recordId: 'all', occurredAt: now, origin: 'manual', actor, correlationId, payload: { count: pending.length } });
    await crmDb.auditLogs.add({ id: crypto.randomUUID(), entity: 'notification', recordId: 'all', action: 'notifications.marked-all-read', occurredAt: now, actor, origin: 'manual', result: 'success', correlationId, changedFields: ['status'], before: { unread: pending.length }, after: { unread: 0 }, eventId });
    return pending.length;
  });
}
