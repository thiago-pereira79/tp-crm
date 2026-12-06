import type { Lead } from './core';
import type { ActivityRecord } from './database';

export type LeadScoreFactor={key:string;label:string;score:number;max:number;reason:string};
export type LeadScore={score:number;classification:'Frio'|'Morno'|'Quente';factors:LeadScoreFactor[];nextAction:string};
const dayDiff=(today:string,then:string)=>Math.max(0,Math.floor((Date.parse(`${today}T12:00:00Z`)-Date.parse(`${then}T12:00:00Z`))/86_400_000));

/** Transparent fit/intent/engagement model, capped at 100. */
export function calculateLeadScore(lead:Lead,activities:ActivityRecord[]=[],today=new Date().toISOString().slice(0,10)):LeadScore{
  const industry=lead.segment?.trim()??'';
  const targetIndustries=['Tecnologia','Serviços profissionais','Finanças','Saúde'];
  const isTargetIndustry=targetIndustries.some(item=>industry.toLocaleLowerCase('pt-BR')===item.toLocaleLowerCase('pt-BR'));
  const profileScore=isTargetIndustry?20:industry?12:5;
  const sizes:Record<NonNullable<Lead['companySize']>,number>={'Grande (200+)':15,'Média (50–199)':13,'Pequena (10–49)':10,'Micro (1–9)':7};
  const sizeScore=lead.companySize?sizes[lead.companySize]:3;
  const role=lead.role?.toLocaleLowerCase('pt-BR')??'';
  const roleScore=/(ceo|president|founder|fundador|propriet|diretor|vp\b|decisor)/.test(role)?10:/(gerente|manager|head|coordenador|sócio)/.test(role)?8:role?5:2;
  const interestScore=lead.interest==='Alto'?20:lead.interest==='Médio'?12:lead.interest==='Baixo'?5:3;
  const leadActivities=activities.filter(activity=>activity.leadId===lead.id);
  const engagementScore=leadActivities.length===0?0:leadActivities.length===1?5:leadActivities.length<=3?10:15;
  const activityDates=leadActivities.filter(activity=>activity.status==='Concluída').map(activity=>(activity.completedAt??activity.dueAt).slice(0,10));
  const orderedInteractionDates=[lead.lastInteractionAt,lead.createdAt,...activityDates].filter((date):date is string=>Boolean(date)).sort();
  const interactionDate=orderedInteractionDates[orderedInteractionDates.length-1];
  const daysSince=interactionDate?dayDiff(today,interactionDate):undefined;
  const recencyScore=daysSince===undefined?0:daysSince<=7?10:daysSince<=30?7:daysSince<=90?4:1;
  const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email);
  const completenessScore=(validEmail?4:0)+(lead.company.trim()?2:0)+(lead.source.trim()?2:0)+(lead.owner.trim()?2:0);
  const factors:LeadScoreFactor[]=[
    {key:'profile',label:'Aderência de segmento',score:profileScore,max:20,reason:industry?(isTargetIndustry?`${industry} faz parte do perfil ideal`:`${industry} não está entre os segmentos prioritários`):'Segmento ainda não informado'},
    {key:'size',label:'Porte da empresa',score:sizeScore,max:15,reason:lead.companySize??'Porte não informado'},
    {key:'role',label:'Perfil do contato',score:roleScore,max:10,reason:lead.role||'Cargo não informado'},
    {key:'interest',label:'Interesse declarado',score:interestScore,max:20,reason:`Interesse ${lead.interest?.toLocaleLowerCase('pt-BR')??'não informado'}`},
    {key:'engagement',label:'Engajamento',score:engagementScore,max:15,reason:`${leadActivities.length} atividade(s) vinculada(s)`},
    {key:'recency',label:'Recência da interação',score:recencyScore,max:10,reason:daysSince===undefined?'Sem data de interação':`${daysSince} dia(s) desde a última interação`},
    {key:'completeness',label:'Completude cadastral',score:completenessScore,max:10,reason:`${[validEmail,Boolean(lead.company.trim()),Boolean(lead.source.trim()),Boolean(lead.owner.trim())].filter(Boolean).length} de 4 campos básicos válidos`},
  ];
  const score=factors.reduce((sum,factor)=>sum+factor.score,0);
  const classification=score>=70?'Quente':score>=40?'Morno':'Frio';
  const nextAction=classification==='Quente'&&leadActivities.length===0?'Contatar prioritariamente e validar necessidade':classification==='Quente'?'Agendar conversa de descoberta':classification==='Morno'?'Enviar conteúdo relevante e programar follow-up':'Completar cadastro e confirmar aderência';
  return {score,classification,factors,nextAction};
}
