import { describe,it,expect } from 'vitest';
import { initialProfile, type Profile, type ActivityDetail } from '@/onboarding/types';
import { replaceActivityNames } from './onboardingEvidence';
import { withScoringEvidence, recomputeScores, scoringInputs, lettersFor } from './scoring';
import { recommenderScore } from './recommendation';
const base=():Profile=>structuredClone(initialProfile);
const detail=(impact:string):ActivityDetail=>({role:'Captain',impact,duration:3,unit:'years',hours:4,stillInvolved:true,level:null});
describe('onboarding evidence stays connected to overall',()=>{
 it('new activity details replace stale canonical cards and survive persistence',()=>{
  const p={...base(),categories:['clubs'],activities:{clubs:['Debate']},details:{'clubs#0':detail('Participated in school meetings')},activityCards:[{name:'Debate',role:'Member',impact:'Participated in school meetings',duration:'1',unit:'years' as const}]};
  const next=withScoringEvidence(p,{details:{'clubs#0':detail('Won a national debate award')}});
  expect(recomputeScores(next).activities).toBeGreaterThan(recomputeScores(p).activities);
  expect(recomputeScores(next).overall).toBeGreaterThan(recomputeScores(p).overall);
  expect(recomputeScores({...base(),...scoringInputs(next)})).toEqual(recomputeScores(next));
 });
 it('removing an activity keeps the remaining detail attached correctly',()=>{
  const p={...base(),categories:['clubs'],activities:{clubs:['Debate','Chess']},details:{'clubs#0':detail('Won national debate award'),'clubs#1':detail('Played chess after school')}};
  const next=withScoringEvidence(p,replaceActivityNames(p,'clubs',['Chess']));
  expect(next.details['clubs#0'].impact).toBe('Played chess after school');
  expect(next.activityCards.map(c=>c.name)).toEqual(['Chess']);
  expect(recomputeScores(next).activities).toBeLessThan(recomputeScores(p).activities);
 });
 it('deselecting a category removes its scoring evidence',()=>{
  const p={...base(),categories:['clubs'],activities:{clubs:['Debate']},details:{'clubs#0':detail('Won national debate award')}};
  const next=withScoringEvidence(p,{categories:[]});
  expect(recomputeScores(next).activities).toBe(0);
 });
 it('editing and deleting recommenders updates overall without stale fallbacks',()=>{
  const relationship='My close mentor has known me for 3 years';
  const how='I led a project and helped classmates master challenging material';
  const letters=[{name:'Ms Lee',impact:relationship,how,score:recommenderScore(how,relationship)}];
  const next=withScoringEvidence(base(),{letters,recs:[['Ms Lee',relationship,how].join(' — ')]});
  expect(recomputeScores(next).recommendations).toBeGreaterThan(0);
  expect(recomputeScores(next).overall).toBeGreaterThan(0);
  expect(lettersFor({...base(),...scoringInputs(next)})).toEqual(letters);
  expect(recomputeScores(withScoringEvidence(next,{letters:[],recs:[]})).recommendations).toBe(0);
 });
 it('names and category selections alone earn no points',()=>{
  expect(recomputeScores({...base(),categories:['clubs'],activities:{clubs:['Debate']},recs:['Ms Lee'] })).toMatchObject({activities:0,recommendations:0,overall:0});
 });
});
