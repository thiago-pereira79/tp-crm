import type { ActivityRecord, TicketRecord } from './database';

export type OnboardingStatus='Não iniciado'|'Em andamento'|'Concluído';
export type CustomerProfile={companyId:string;onboardingStatus:OnboardingStatus;lastInteractionAt:string};
export type ContractStatus='Ativo'|'Em renovação'|'Encerrado'|'Cancelado';
export type ContractRecord={id:string;companyId:string;name:string;valueCents:number;startDate:string;renewalDate:string;status:ContractStatus;cancelledAt?:string};
export type OrderRecord={id:string;companyId:string;number:string;totalCents:number;orderDate:string;status:'Aberto'|'Processando'|'Concluído'|'Cancelado'};
export type SurveyRecord={id:string;companyId:string;contactId?:string;kind:'NPS'|'CSAT';score:number;comment:string;createdAt:string};
export type HealthFactor={key:string;label:string;score:number;max:number;reason:string};
export type CustomerHealth={companyId:string;score:number;classification:'Saudável'|'Atenção'|'Em risco';factors:HealthFactor[];openTickets:number;overdueActivities:number;orderCount:number;historicalValueCents:number;nextRenewal?:string;satisfactionCount:number};
const daysBetween=(from:string,to:string)=>Math.floor((Date.parse(`${to}T12:00:00Z`)-Date.parse(`${from}T12:00:00Z`))/86_400_000);

export function calculateCustomerHealth(input:{companyId:string;profile:CustomerProfile;contracts:ContractRecord[];orders:OrderRecord[];surveys:SurveyRecord[];tickets:TicketRecord[];activities:ActivityRecord[];today?:string}):CustomerHealth{
  const today=input.today??new Date().toISOString().slice(0,10);
  const daysSinceContact=Math.max(0,daysBetween(input.profile.lastInteractionAt,today));
  const orders=input.orders.filter(item=>item.companyId===input.companyId&&item.status!=='Cancelado');
  const historicalValueCents=orders.reduce((sum,item)=>sum+item.totalCents,0);
  const openTickets=input.tickets.filter(item=>item.companyId===input.companyId&&!['Resolvido','Encerrado'].includes(item.status)).length;
  const overdueActivities=input.activities.filter(item=>item.companyId===input.companyId&&item.status==='Pendente'&&item.dueAt<today).length;
  const surveys=input.surveys.filter(item=>item.companyId===input.companyId);
  const satisfaction=surveys.length?surveys.reduce((sum,item)=>sum+(item.kind==='NPS'?item.score*1.5:item.score*3),0)/surveys.length:7.5;
  const contract=input.contracts.filter(item=>item.companyId===input.companyId&&!['Encerrado','Cancelado'].includes(item.status)).sort((a,b)=>a.renewalDate.localeCompare(b.renewalDate))[0];
  const renewalDays=contract?daysBetween(today,contract.renewalDate):undefined;
  const factors:HealthFactor[]=[
    {key:'interaction',label:'Frequência de interação',score:daysSinceContact<=7?20:daysSinceContact<=30?15:daysSinceContact<=60?10:2,max:20,reason:daysSinceContact<=7?`Interação há ${daysSinceContact} dias`:`Sem interação recente há ${daysSinceContact} dias`},
    {key:'purchases',label:'Histórico de compras',score:orders.length===0?0:historicalValueCents>=2_000_000?15:historicalValueCents>=800_000?12:8,max:15,reason:`${orders.length} pedidos concluídos somam R$ ${(historicalValueCents/100).toLocaleString('pt-BR',{minimumFractionDigits:2})}`},
    {key:'support',label:'Atendimento e atividades',score:Math.max(0,15-openTickets*4-overdueActivities*3),max:15,reason:`${openTickets} chamados em aberto e ${overdueActivities} atividades vencidas`},
    {key:'satisfaction',label:'Satisfação',score:Math.round(satisfaction),max:15,reason:surveys.length?`${surveys.length} respostas NPS/CSAT; média normalizada ${Math.round(satisfaction)}/15`:'Sem respostas de satisfação; aplicada pontuação neutra'},
    {key:'renewal',label:'Proximidade da renovação',score:renewalDays===undefined?0:renewalDays<=30?4:renewalDays<=60?7:renewalDays<=90?9:10,max:10,reason:renewalDays===undefined?'Sem contrato ativo':`Renovação em ${Math.max(0,renewalDays)} dias`},
    {key:'onboarding',label:'Onboarding',score:input.profile.onboardingStatus==='Concluído'?10:input.profile.onboardingStatus==='Em andamento'?6:2,max:10,reason:`Onboarding ${input.profile.onboardingStatus.toLocaleLowerCase('pt-BR')}`},
    {key:'relationship',label:'Continuidade da carteira',score:surveys.length>0&&orders.length>0?15:8,max:15,reason:surveys.length>0&&orders.length>0?'Há compra e feedback registrados':'Histórico de compra ou satisfação ainda limitado'},
  ];
  const score=Math.min(100,Math.max(0,factors.reduce((sum,factor)=>sum+factor.score,0)));
  return {companyId:input.companyId,score,classification:score>=75?'Saudável':score>=50?'Atenção':'Em risco',factors,openTickets,overdueActivities,orderCount:orders.length,historicalValueCents,nextRenewal:contract?.renewalDate,satisfactionCount:surveys.length};
}

export function calculateNps(surveys:SurveyRecord[]):number|null{
  const valid=surveys.filter(item=>item.kind==='NPS'&&Number.isInteger(item.score)&&item.score>=0&&item.score<=10);
  if(!valid.length)return null;
  const promoters=valid.filter(item=>item.score>=9).length, detractors=valid.filter(item=>item.score<=6).length;
  return Math.round((promoters-detractors)/valid.length*100);
}
export function calculateCsat(surveys:SurveyRecord[]):number|null{
  const valid=surveys.filter(item=>item.kind==='CSAT'&&Number.isInteger(item.score)&&item.score>=1&&item.score<=5);
  if(!valid.length)return null;
  return Math.round(valid.filter(item=>item.score>=4).length/valid.length*100);
}
export function calculateChurnRate(initialActiveCompanyIds:string[],cancelledCompanyIds:string[]):number|null{
  if(!initialActiveCompanyIds.length)return null;
  const initial=new Set(initialActiveCompanyIds);
  const churned=new Set(cancelledCompanyIds.filter(id=>initial.has(id)));
  return Math.round(churned.size/initial.size*100);
}
export function calculateMonthlyChurn(contracts:ContractRecord[],monthStart:string):number|null{
  const month=monthStart.slice(0,7);
  const initialCompanies=[...new Set(contracts.filter(item=>item.startDate<monthStart&&item.renewalDate>=monthStart&&(item.status!=='Cancelado'||(item.cancelledAt??'')>=monthStart)).map(item=>item.companyId))];
  const cancelledCompanies=contracts.filter(item=>item.status==='Cancelado'&&item.cancelledAt?.slice(0,7)===month).map(item=>item.companyId);
  return calculateChurnRate(initialCompanies,cancelledCompanies);
}
