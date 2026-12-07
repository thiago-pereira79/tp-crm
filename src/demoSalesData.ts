import type { Deal } from './App';

export const initialDeals: Deal[] = [
  { id: 1, company: 'Atlas Tecnologia', owner: 'Mariana Costa', value: 2_400_000, stage: 'Negociação', color: 'violet', createdAt: '2026-12-01' },
  { id: 2, company: 'Orbe Consultoria', owner: 'Rafael Lima', value: 1_850_000, stage: 'Proposta', color: 'blue', createdAt: '2026-12-02' },
  { id: 3, company: 'Vertex Soluções', owner: 'Ana Ribeiro', value: 3_200_000, stage: 'Qualificação', color: 'amber', createdAt: '2026-12-03' },
  { id: 4, company: 'Norte Logística', owner: 'Pedro Alves', value: 1_275_000, stage: 'Prospecção', color: 'slate', createdAt: '2026-12-04' },
];
