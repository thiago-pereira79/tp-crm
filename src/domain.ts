export type Opportunity = { id: number; company: string; owner: string; value: number; stage: string };

/** Keeps monetary amounts as integer cents in business operations. */
export function sumOpportunityValues(items: Opportunity[]): number {
  return items.reduce((sum, item) => sum + item.value, 0);
}

export function searchOpportunities<T extends Opportunity>(items: T[], query: string): T[] {
  const term = query.trim().toLocaleLowerCase('pt-BR');
  if (!term) return items;
  return items.filter(item => `${item.company} ${item.owner}`.toLocaleLowerCase('pt-BR').includes(term));
}
