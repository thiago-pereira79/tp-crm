import type { Company, Lead } from './core';
import type { CampaignRecord } from './campaigns';
import type { OrderRecord } from './customerSuccess';
import type { LeadScore } from './leadScoring';

export type SavedSegment={id:string;name:string;target:'Leads'|'Clientes';logic:'Todas'|'Qualquer';rules:SegmentRule[];createdAt:string;updatedAt:string};
export type SegmentRule={id:string;field:string;operator:'igual a'|'contém'|'maior ou igual'|'menor ou igual';value:string};
export type SegmentCandidate={id:string;name:string;company:string;segment:string;owner:string;source:string;stage:string;size:string;interest:string;campaign:string;score:number;healthScore:number;health:string;purchaseCount:number;revenueCents:number;daysSinceInteraction:number;renewalDays:number|null;engagementCount:number};
export type RfmClassification='Campeões'|'Clientes fiéis'|'Alto valor'|'Novos clientes'|'Promissores'|'Precisam de atenção'|'Em risco'|'Inativos'|'Regulares';
export type RfmRow={company:Company;recencyDays:number;frequency:number;monetaryCents:number;r:number;f:number;m:number;code:string;classification:RfmClassification;recommendation:string};
export type AbcRow={company:Company;revenueCents:number;share:number;cumulativeShare:number;classification:'A'|'B'|'C'};
const dateDays=(date:string)=>Math.floor(Date.parse(`${date}T12:00:00Z`)/86_400_000);

/** Ties share a score; a one-value cohort receives neutral 3. */
function rankScore(value:number,cohort:number[],ascendingGood:boolean):number{
  const unique=[...new Set(cohort)].sort((a,b)=>a-b);if(unique.length<=1)return 3;
  const rank=unique.indexOf(value);const percentile=rank/(unique.length-1);
  return 1+Math.round((ascendingGood?1-percentile:percentile)*4);
}
export function calculateRfm(companies:Company[],orders:OrderRecord[],today:string,periodDays:number|null=365):RfmRow[]{
  const end=dateDays(today),start=periodDays===null?Number.NEGATIVE_INFINITY:end-periodDays;
  const completed=orders.filter(order=>order.status==='Concluído');
  const historyByCompany=new Map<string,OrderRecord[]>();
  for(const order of completed){const items=historyByCompany.get(order.companyId)??[];items.push(order);historyByCompany.set(order.companyId,items)}
  const population=companies.filter(company=>!company.archived&&historyByCompany.has(company.id));
  const raw=population.map(company=>{const history=historyByCompany.get(company.id)!;const recent=history.filter(order=>dateDays(order.orderDate)<=end&&dateDays(order.orderDate)>=start);const latest=Math.max(...history.map(order=>dateDays(order.orderDate)));return {company,recencyDays:Math.max(0,end-latest),frequency:recent.length,monetaryCents:recent.reduce((sum,order)=>sum+order.totalCents,0)}});
  return raw.map(item=>{
    const r=rankScore(item.recencyDays,raw.map(x=>x.recencyDays),true),f=rankScore(item.frequency,raw.map(x=>x.frequency),false),m=rankScore(item.monetaryCents,raw.map(x=>x.monetaryCents),false);
    let classification:RfmClassification,recommendation:string;
    if(item.recencyDays>365){classification='Inativos';recommendation='Reativar com conversa de descoberta e confirmar cenário atual'}
    else if(r<=2&&f>=3){classification='Em risco';recommendation='Abrir contato de retenção e investigar queda de frequência'}
    else if(r>=4&&f>=4&&m>=4){classification='Campeões';recommendation='Reconhecer parceria e avaliar expansão de conta'}
    else if(f>=4&&m>=3){classification='Clientes fiéis';recommendation='Manter cadência e solicitar indicação ou feedback'}
    else if(m>=4){classification='Alto valor';recommendation='Proteger experiência e revisar plano de relacionamento'}
    else if(item.frequency<=1&&item.recencyDays<=90){classification='Novos clientes';recommendation='Acompanhar adoção e próximos passos do onboarding'}
    else if(r>=4&&f>=2){classification='Promissores';recommendation='Estimular segunda compra com acompanhamento consultivo'}
    else if(r<=3){classification='Precisam de atenção';recommendation='Agendar contato e revisar necessidades pendentes'}
    else {classification='Regulares';recommendation='Manter acompanhamento proporcional ao histórico'}
    return {...item,r,f,m,code:`${r}${f}${m}`,classification,recommendation};
  }).sort((a,b)=>b.monetaryCents-a.monetaryCents||a.company.name.localeCompare(b.company.name,'pt-BR'));
}

/** A tie at an 80%/95% boundary is split by descending revenue then company name. */
export function calculateAbc(companies:Company[],orders:OrderRecord[],periodStart:string,periodEnd:string):AbcRow[]{
  const revenue=new Map<string,number>();
  for(const order of orders){if(order.status==='Concluído'&&order.orderDate>=periodStart&&order.orderDate<=periodEnd)revenue.set(order.companyId,(revenue.get(order.companyId)??0)+order.totalCents)}
  const rows=companies.filter(company=>!company.archived&&(revenue.get(company.id)??0)>0).map(company=>({company,revenueCents:revenue.get(company.id)!})).sort((a,b)=>b.revenueCents-a.revenueCents||a.company.name.localeCompare(b.company.name,'pt-BR'));
  const total=rows.reduce((sum,row)=>sum+row.revenueCents,0);let cumulative=0;
  return rows.map(row=>{const share=row.revenueCents/total*100,prior=cumulative;cumulative+=share;return {...row,share,cumulativeShare:cumulative,classification:prior<80?'A':prior<95?'B':'C'}});
}

export function matchesSegment(rule:SegmentRule,candidate:SegmentCandidate):boolean{
  const raw=candidate[rule.field as keyof SegmentCandidate];
  const numericFields=new Set(['score','healthScore','purchaseCount','revenueCents','daysSinceInteraction','renewalDays','engagementCount']);
  if(numericFields.has(rule.field)){const actual=raw===null?Number.POSITIVE_INFINITY:Number(raw);const target=Number(rule.value);if(!Number.isFinite(target))return false;return rule.operator==='maior ou igual'?actual>=target:rule.operator==='menor ou igual'?actual<=target:actual===target}
  const actual=String(raw??'').toLocaleLowerCase('pt-BR'),value=rule.value.toLocaleLowerCase('pt-BR');
  return rule.operator==='contém'?actual.includes(value):actual===value;
}
export function filterBySegment(candidates:SegmentCandidate[],segment:Pick<SavedSegment,'rules'|'logic'>):SegmentCandidate[]{
  return candidates.filter(candidate=>segment.rules.length>0&&(segment.logic==='Todas'?segment.rules.every(rule=>matchesSegment(rule,candidate)):segment.rules.some(rule=>matchesSegment(rule,candidate))));
}
export function leadToSegmentCandidate(lead:Lead,score:LeadScore,engagementCount:number,campaigns:CampaignRecord[],daysSinceInteraction:number):SegmentCandidate{
  return {id:lead.id,name:lead.name,company:lead.company,segment:lead.segment??'',owner:lead.owner,source:lead.source,stage:lead.stage,size:lead.companySize??'',interest:lead.interest??'',campaign:campaigns.find(campaign=>campaign.id===lead.campaignId)?.name??'',score:score.score,healthScore:0,health:'',purchaseCount:0,revenueCents:0,daysSinceInteraction,renewalDays:null,engagementCount};
}
