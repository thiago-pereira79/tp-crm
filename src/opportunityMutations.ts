import { crmDb } from './database';
import { persistDomainMutation } from './governance';
import type { Deal } from './App';

export const LOSS_REASONS = ['Preço','Concorrência','Ausência de orçamento','Falta de interesse','Momento inadequado','Produto ou serviço incompatível','Ausência de retorno','Outros'] as const;
export type LossReason = typeof LOSS_REASONS[number];
export type LossEntry = { reason: LossReason; description?: string; closedAt: string; actor: string };
export type OpportunityWithLoss = Deal & { lossReason?: LossReason; lossReasonDetails?: string; lossHistory?: LossEntry[] };

export function validateLossReason(reason: string | undefined, description?: string): asserts reason is LossReason {
  if (!reason || !LOSS_REASONS.includes(reason as LossReason)) throw new Error('Selecione um motivo válido para marcar a oportunidade como perdida.');
  if (reason === 'Outros' && !description?.trim()) throw new Error('Descreva o motivo quando selecionar Outros.');
}

export async function moveOpportunity(id: number, stage: string, actor: string, reason?: string, description?: string) {
  const previous = await crmDb.opportunities.get(id) as OpportunityWithLoss | undefined;
  if (!previous) throw new Error('Oportunidade não encontrada.');
  if (previous.stage === stage) return undefined;
  if (stage === 'Perdida') validateLossReason(reason, description);
  const now = new Date().toISOString();
  const next: OpportunityWithLoss = { ...previous, stage, color: stage === 'Ganha' ? 'violet' : stage === 'Perdida' ? 'slate' : previous.color };
  if (stage === 'Perdida') {
    next.lossReason = reason as LossReason;
    next.lossReasonDetails = reason === 'Outros' ? description!.trim() : undefined;
    next.lossHistory = [...(previous.lossHistory ?? []), { reason: reason as LossReason, description: next.lossReasonDetails, closedAt: now, actor }];
  } else if (previous.stage === 'Perdida') {
    // Keep the historical loss entry; clear only the current closed-lost snapshot.
    delete next.lossReason;
    delete next.lossReasonDetails;
  }
  const type = stage === 'Ganha' ? 'opportunity.won' : stage === 'Perdida' ? 'opportunity.lost' : stage === 'Proposta' ? 'opportunity.proposal' : 'opportunity.stage-changed';
  const changedFields = ['stage','color', ...(stage === 'Perdida' ? ['lossReason','lossReasonDetails','lossHistory'] : previous.stage === 'Perdida' ? ['lossReason','lossReasonDetails'] : [])];
  return persistDomainMutation({ type, entity: 'opportunity', recordId: String(id), actor, origin: 'manual', changedFields, before: previous as unknown as Record<string, unknown>, after: next as unknown as Record<string, unknown>, payload: { ...next, id: String(id), name: next.company, owner: next.owner } }, [crmDb.opportunities], async () => {
    const current = await crmDb.opportunities.get(id) as OpportunityWithLoss | undefined;
    if (!current || current.stage !== previous.stage) throw new Error('A oportunidade foi alterada por outra operação. Atualize e tente novamente.');
    return crmDb.opportunities.put(next);
  });
}

export async function assignOpportunityOwner(id: number, owner: string, actor: string) {
  const previous = await crmDb.opportunities.get(id) as OpportunityWithLoss | undefined;
  if (!previous) throw new Error('Oportunidade não encontrada.');
  const next = { ...previous, owner: owner.trim() };
  if (!next.owner) throw new Error('Informe um responsável válido.');
  if (next.owner === previous.owner) return undefined;
  return persistDomainMutation({ type: 'opportunity.assigned', entity: 'opportunity', recordId: String(id), actor, origin: 'manual', changedFields: ['owner'], before: previous as unknown as Record<string, unknown>, after: next as unknown as Record<string, unknown>, payload: { ...next, id: String(id), name: next.company } }, [crmDb.opportunities], async () => {
    const current = await crmDb.opportunities.get(id) as OpportunityWithLoss | undefined;
    if (!current || current.owner !== previous.owner) throw new Error('A oportunidade foi alterada por outra operação. Atualize e tente novamente.');
    return crmDb.opportunities.put(next);
  });
}
