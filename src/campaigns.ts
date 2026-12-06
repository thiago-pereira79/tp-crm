import type { Lead } from './core';
import type { Deal } from './App';

export const campaignChannels=['E-mail','Conteúdo','Mídia paga','Evento','Indicação','Parceria','Outro'] as const;
export type CampaignChannel=typeof campaignChannels[number];
export type CampaignStatus='Planejada'|'Ativa'|'Pausada'|'Concluída';
export type CampaignRecord={id:string;name:string;channel:CampaignChannel;budgetCents:number;spendCents:number;startDate:string;endDate:string;owner:string;status:CampaignStatus;createdAt:string;audienceSegmentId?:string;audienceLeadIds?:string[];audienceUpdatedAt?:string;archived?:boolean};
export type CampaignMetrics={leadCount:number;convertedCount:number;opportunityCount:number;revenueCents:number;cplCents:number|null;cpaCents:number|null;conversionRate:number|null;roas:number|null};

/** Single-touch acquisition attribution: every lead has at most one campaignId; opportunities inherit it only through sourceLeadId. */
export function calculateCampaignMetrics(campaign:CampaignRecord,leads:Lead[],deals:Deal[]):CampaignMetrics{
  const campaignLeads=[...new Map(leads.filter(lead=>lead.campaignId===campaign.id).map(lead=>[lead.id,lead])).values()];
  const leadIds=new Set(campaignLeads.map(lead=>lead.id));
  const convertedCount=campaignLeads.filter(lead=>lead.stage==='Convertido').length;
  const attributedDeals=[...new Map(deals.filter(deal=>deal.sourceLeadId&&leadIds.has(deal.sourceLeadId)).map(deal=>[deal.id,deal])).values()];
  const revenueCents=attributedDeals.filter(deal=>deal.stage==='Ganha').reduce((sum,deal)=>sum+deal.value,0);
  return {leadCount:campaignLeads.length,convertedCount,opportunityCount:attributedDeals.length,revenueCents,cplCents:campaignLeads.length?Math.round(campaign.spendCents/campaignLeads.length):null,cpaCents:convertedCount?Math.round(campaign.spendCents/convertedCount):null,conversionRate:campaignLeads.length?convertedCount/campaignLeads.length*100:null,roas:campaign.spendCents?revenueCents/campaign.spendCents:null};
}
