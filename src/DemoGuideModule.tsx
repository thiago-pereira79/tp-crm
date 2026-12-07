import { ArrowRight, BriefcaseBusiness, ChartNoAxesCombined, HeartPulse, ShieldCheck, Workflow, LifeBuoy } from 'lucide-react';
import { guidedJourneys, type GuidedJourney } from './demoGuides';

const icons=[BriefcaseBusiness,ChartNoAxesCombined,HeartPulse,ShieldCheck,Workflow,LifeBuoy];
export default function DemoGuideModule({onStart}:{onStart:(journey:GuidedJourney)=>void}) {
  return <div className="demo-guide-module"><section className="card demo-about"><div><span className="eyebrow">TP CRM · PROJETO DE PORTFÓLIO</span><h2>Um CRM B2B local-first para demonstrar fluxos integrados</h2><p>Este projeto explora aquisição, vendas, atendimento e relacionamento com dados fictícios no navegador. A arquitetura usa React, TypeScript e IndexedDB, sem backend ou comunicações externas.</p></div><div className="demo-about-facts"><b>Problema</b><span>Informações do cliente e do processo comercial dispersas.</span><b>Solução</b><span>Registros relacionados, regras explicáveis, rastreabilidade e indicadores operacionais.</span><b>Competências demonstradas</b><span>Modelagem, regras de negócio, experiência operacional, testes e governança.</span><b>Limitações</b><span>Login/perfis simulados; auditoria local mutável; nenhum dado real ou sincronização entre dispositivos.</span></div></section>
    <section className="demo-journey-grid" aria-label="Jornadas guiadas">{guidedJourneys.map((journey,index)=>{const Icon=icons[index];return <article className="card demo-journey" key={journey.id}><span className="demo-journey-icon"><Icon size={18}/></span><h3>{journey.title}</h3><p>{journey.objective}</p><small>{journey.steps.length} etapas · navegação somente leitura</small><button className="button secondary" onClick={()=>onStart(journey)}>Iniciar jornada <ArrowRight size={15}/></button></article>})}</section>
  </div>;
}

export function GuidedTourOverlay({journey,index,onBack,onNext,onExit,onRestart}:{journey:GuidedJourney;index:number;onBack:()=>void;onNext:()=>void;onExit:()=>void;onRestart:()=>void}) {
  const step=journey.steps[index];
  return <aside className="guided-tour" role="region" aria-label={`Jornada guiada: ${journey.title}`} aria-live="polite"><div className="guided-tour-head"><div><small>{journey.title} · etapa {index+1} de {journey.steps.length}</small><h2>{step.title}</h2></div><button className="icon-button" aria-label="Sair da demonstração guiada" onClick={onExit}>×</button></div><p>{step.explanation}</p><div className="guided-tour-actions"><button className="button secondary" disabled={index===0} onClick={onBack}>Voltar</button><button className="button secondary" onClick={onRestart}>Reiniciar</button>{index<journey.steps.length-1?<button className="button primary" onClick={onNext}>Avançar</button>:<button className="button primary" onClick={onExit}>Concluir</button>}</div></aside>;
}

