import { completeActivityDetail } from "@/lib/onboardingEvidence";
import { useState } from 'react';
import { Plus, Trash2, Users, Award, Clock } from 'lucide-react';
import { ActionButton, Screen } from '@/components/ui';
import { useOnboarding } from '@/onboarding/store';
import { lettersFor, recomputeScores, OVR_WEIGHTS, NO_TEST_OVR_WEIGHTS } from '@/lib/scoring';
import { recommenderScore } from '@/lib/recommendation';
import { orderedCategories, categoryLabel } from '@/onboarding/data';
import type { ActivityDetail, Letter } from '@/onboarding/types';
import './courses.css';
export function EvidenceScore({section}:{section:'activities'|'recommendations'|'improvement'}) {
 const {profile} = useOnboarding(); const scores = recomputeScores(profile);
 const weight = (profile.testOptional ? NO_TEST_OVR_WEIGHTS : OVR_WEIGHTS)[section];
 return <div className="evidence-score" aria-live="polite"><div><small>{section === 'recommendations' ? 'Recommenders' : section === 'activities' ? 'Activities' : 'Growth'}</small><strong>{scores[section]}<span> / 100</span></strong></div><div><small>Weight in overall</small><strong>{Math.round(weight*100)}%</strong></div><div><small>Student Overall</small><strong>{scores.overall}<span> / 100</span></strong></div></div>;
}
export function RecommendationsScreen() {
 const {profile,update,push} = useOnboarding();
 const rows = lettersFor(profile);
 const [editing,setEditing] = useState<number|null>(null);
 const [draft,setDraft] = useState({name:'',impact:'',how:''});
 function saveRows(letters:Letter[]) {update({letters, recCount:letters.length, recs:letters.map(l => [l.name,l.impact,l.how].join(' — '))});}
 const valid = draft.name.trim().length >= 2 && draft.impact.trim().length >= 5 && draft.how.trim().length >= 5;
 function save() {
  if (!valid) return;
  const letter = {...draft,name:draft.name.trim(),score:recommenderScore(draft.how,draft.impact),sourceScore: editing !== null && editing < rows.length ? rows[editing].sourceScore : undefined};
  saveRows(editing !== null && editing < rows.length ? rows.map((l,i) => i === editing ? letter : l) : [...rows,letter]); setEditing(null);
 }
 return <Screen header="progress" bubble="Who knows your best work?" footer={<><ActionButton enabled={editing === null} onClick={() => push({step:'activities'})}>Continue</ActionButton>{editing === null && !rows.length && <p className="course-hint text-center mt-3">No recommenders yet? You can add them later.</p>}</>}><div className="course-layout"><p className="course-eyebrow">RECOMMENDERS</p><h2 className="course-title">People who can tell your story</h2><p className="course-hint">Add someone who knows your work, how they know you, and a specific example they’ve seen.</p><EvidenceScore section="recommendations"/>
 {rows.map((r,i) => <div className="course-row" key={i}><span className="course-icon"><Users size={22}/></span><button className="course-row-content text-left" onClick={() => {setDraft({name:r.name,how:r.how,impact:r.impact});setEditing(i);}}><strong>{r.name}</strong><small className="block text-white/60">Edit relationship & example</small></button><button aria-label={`Remove ${r.name}`} onClick={() => {saveRows(rows.filter((_,j)=>j!==i));setEditing(null);}}><Trash2 size={18}/></button></div>)}
 {editing === null ? <button className="course-upload" onClick={() => {setDraft({name:'',impact:'',how:''});setEditing(rows.length);}}><Plus size={22}/>Add a recommender</button> : <div className="evidence-form"><label>Name & role<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="Ms. Lee · Biology teacher"/></label><label>Your relationship<textarea value={draft.impact} onChange={e=>setDraft({...draft,impact:e.target.value})} placeholder="How long have they known you, and how closely have you worked together?"/></label><label>A specific example<textarea value={draft.how} onChange={e=>setDraft({...draft,how:e.target.value})} placeholder="Describe something you did that they personally observed."/></label><div className="flex gap-3"><ActionButton enabled={valid} onClick={save}>Save recommender</ActionButton><button onClick={()=>setEditing(null)}>Cancel</button></div></div>}
 <p className="course-hint text-xs">This is a provisional estimate based on your descriptions, not a review of the actual letter. Adding a name alone does not earn points.</p></div></Screen>;
}
export function ActivityDetailScreen({category,index}:{category:string;index:number}) {
 const {profile,updateDetail,push} = useOnboarding();
 const names = profile.activities[category] ?? []; const name = names[index]; const key = `${category}#${index}`;
 const detail:ActivityDetail = profile.details[key] ?? {role:'',impact:'',unit:'years',duration:0,hours:0,stillInvolved:true,level:null};
 const valid = completeActivityDetail(detail);
 function change(patch:Partial<ActivityDetail>) {updateDetail(key,{...detail,...patch});}
 function next() {
  if (!valid) return;
  const categories=orderedCategories(profile.categories), position=categories.indexOf(category);
  if(index < names.length-1) push({step:'activity-detail',category,index:index+1});
  else if(position >= 0 && position < categories.length-1) push({step:'activity-lines',category:categories[position+1]});
  else push({step:'improvement'});
 }
 if (!name) return <Screen header="progress" bubble="Choose an activity to get started." footer={<ActionButton onClick={()=>push({step:'activities'})}>Choose activities</ActionButton>}>{null}</Screen>;
 return <Screen header="progress" bubble="Make your contribution count." footer={<ActionButton enabled={valid} onClick={next}>Save and continue</ActionButton>}><div className="course-layout"><p className="course-eyebrow">{categoryLabel(category)}</p><h2 className="course-title">{name}</h2><p className="course-hint">Tell us what you actually did. Specific achievements and sustained involvement matter more than adding lots of activities.</p><EvidenceScore section="activities"/><div className="evidence-form"><label><span className="flex gap-2"><Users size={17}/> Your role</span><input value={detail.role ?? ''} onChange={e=>change({role:e.target.value})} placeholder="Member, volunteer, captain, founder…"/></label><label><span className="flex gap-2"><Award size={17}/> Your contribution & results</span><textarea value={detail.impact} onChange={e=>change({impact:e.target.value})} placeholder="What did you do? Include real outcomes, numbers, or recognition where relevant."/></label><div className="evidence-duration"><label><span className="flex gap-2"><Clock size={17}/> Time involved</span><input type="number" min="0" max={detail.unit === 'years' ? 12 : 144} step="0.5" value={detail.duration || ''} onChange={e=>change({duration:Number(e.target.value)})}/></label><label>Unit<select value={detail.unit} onChange={e=>change({unit:e.target.value as 'months'|'years',duration:0})}><option value="years">Years</option><option value="months">Months</option></select></label></div><label>Hours per week (optional)<input type="number" min="0" max="168" value={detail.hours || ''} onChange={e=>change({hours:Number(e.target.value)})}/></label><label className="flex-row"><input type="checkbox" checked={detail.stillInvolved} onChange={e=>change({stillInvolved:e.target.checked})}/> I’m still involved</label></div><p className="course-hint text-xs">Your role, results and duration feed the current activity rubric. Hours are recorded without inventing extra points. Ratings are estimates and can be updated.</p></div></Screen>;
}
