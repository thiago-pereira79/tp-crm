import type { ActivityRecord } from './database';
import type { CampaignRecord } from './campaigns';
import type { Lead } from './core';
import { filterBySegment, leadToSegmentCandidate, type SavedSegment } from './intelligence';
import { calculateLeadScore } from './leadScoring';

export function eligibleCampaignLeads(segment:SavedSegment|undefined,leads:Lead[],activities:ActivityRecord[],campaigns:CampaignRecord[],today=new Date().toISOString().slice(0,10)):Lead[]{
 if(!segment||segment.target!=='Leads')return [];
 const base=leads.filter(lead=>!lead.archived&&lead.stage!=='Convertido').map(lead=>{
  const completed=activities.filter(activity=>activity.leadId===lead.id&&activity.status==='Concluída');
  const dates=completed.map(activity=>activity.completedAt??activity.dueAt).sort();const last=dates[dates.length-1]??lead.lastInteractionAt??lead.createdAt;
  const days=last?Math.max(0,Math.floor((Date.parse(`${today}T12:00:00Z`)-Date.parse(`${last.slice(0,10)}T12:00:00Z`))/86_400_000)):9999;
  return leadToSegmentCandidate(lead,calculateLeadScore(lead,activities),completed.length,campaigns,days);
 });
 const selected=new Set(filterBySegment(base,segment).map(candidate=>candidate.id));
 return leads.filter(lead=>selected.has(lead.id));
}
