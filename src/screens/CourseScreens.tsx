import { useState } from 'react';
import { Atom, BookOpen, Calculator, Globe2, Landmark, Palette, Laptop, GraduationCap, Plus, X, ImagePlus, Check } from 'lucide-react';
import { Screen, ActionButton, SearchField } from '@/components/ui';
import { OnboardingSheet } from '@/components/OnboardingSheet';
import { useOnboarding } from '@/onboarding/store';
import { CLASS_CATALOG, LETTER_GRADES } from '@/onboarding/data';
import { AP_COURSES } from '@/onboarding/apCatalog';
import { validCourseName, validSchedule } from '@/lib/classValidation';
import { readSchedulePhoto } from '@/lib/scheduleImport';
import { cn } from '@/lib/utils';
import './courses.css';
const subjects = [
  { name: 'Math', icon: Calculator, names: ['Algebra I', 'Algebra II', 'Geometry', 'Precalculus', 'Calculus', 'Statistics'] },
  { name: 'Science', icon: Atom, names: ['Biology', 'Chemistry', 'Physics', 'Environmental Science'] },
  { name: 'English', icon: BookOpen, names: ['English I', 'English II', 'English III', 'English IV', 'Creative Writing'] },
  { name: 'History', icon: Landmark, names: ['World History', 'United States History', 'Government', 'Economics'] },
  { name: 'Languages', icon: Globe2, names: ['Spanish I', 'Spanish II', 'French I', 'French II', 'Latin I'] },
  { name: 'Arts', icon: Palette, names: ['Visual Arts', 'Music Theory', 'Band', 'Orchestra', 'Photography'] },
  { name: 'Technology', icon: Laptop, names: ['Computer Science', 'Programming', 'Engineering', 'Web Design'] },
];
function SubjectIcon({ name }: { name: string }) {
 const Icon = subjects.find(s => s.names.some(n => name.toLowerCase().includes(n.toLowerCase())))?.icon ?? GraduationCap;
 return <span className="course-icon"><Icon size={22}/></span>;
}
export function ClassesScreen() {
 const { profile, update, push } = useOnboarding();
 const [subject, setSubject] = useState('Math');
 const [query, setQuery] = useState('');
 const [error, setError] = useState('');
 const [busy, setBusy] = useState(false);
 const [percent, setPercent] = useState(0);
 const [review, setReview] = useState<string[] | null>(null);
 const classes = profile.classes.filter(c => c.name.trim() || c.grade.trim());
 const ready = validSchedule(classes);
 const options = query.trim() ? [...new Set([...CLASS_CATALOG, ...subjects.flatMap(s => s.names), ...AP_COURSES.map(c => c.name)])].filter(n => n.toLowerCase().includes(query.toLowerCase())).slice(0, 12) : subjects.find(s => s.name === subject)!.names;
 function add(names: string[]) {
   const next = [...classes];
   names.forEach(name => { if (validCourseName(name) && !next.some(c => c.name.trim().toLowerCase() === name.trim().toLowerCase())) next.push({ name: name.trim(), grade: '', standing: '' }); });
   update({ classes: next }); setQuery('');
 }
 async function upload(file?: File) {
   if (!file) return; setBusy(true); setError(''); setPercent(0);
   try { setReview(await readSchedulePhoto(file, setPercent)); }
   catch (e) { setError(e instanceof Error ? e.message : 'Could not read this photo. Please try again.'); }
   finally { setBusy(false); }
 }
 return <Screen header="progress" bubble="What’s on your schedule?" footer={<><ActionButton enabled={ready && !busy} onClick={() => { if (ready) push({ step: 'ap-courses' }); }}>Continue</ActionButton><button className="course-skip" onClick={() => push({ step: 'ap-courses' })}>Skip for now</button></>}>
  <div className="course-layout">
   <div><p className="course-eyebrow">YOUR ACADEMICS</p><h2 className="course-title">Build your class list</h2><p className="course-hint">Choose a subject, tap your course, then add a grade if you have one.</p></div>
   <label className={cn('course-upload', busy && 'opacity-60')}><ImagePlus size={26}/><span><strong>{busy ? `Reading photo${percent ? ` · ${percent}%` : '…'}` : 'Upload a schedule photo'}</strong><small>JPG, PNG or WebP · Review before adding</small></span><Plus size={20}/><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e => { void upload(e.target.files?.[0]); e.target.value = ''; }}/></label>
   {error && <p role="alert" className="text-rose-200 text-sm">{error}</p>}
   <SearchField value={query} onChange={setQuery} placeholder="Search or enter a course name"/>
   {!query && <div className="subject-grid">{subjects.map(s => <button key={s.name} onClick={() => setSubject(s.name)} aria-pressed={subject === s.name} className={cn('subject-tile', subject === s.name && 'selected')}><s.icon size={22}/><span>{s.name}</span></button>)}</div>}
   <div className="course-options">{options.map(name => { const added = classes.some(c => c.name === name); return <button key={name} disabled={added} onClick={() => add([name])}>{added ? <Check size={15}/> : <Plus size={15}/>} {name}</button>; })}{query.trim() && validCourseName(query) && !options.includes(query.trim()) && <button onClick={() => add([query])}><Plus size={15}/>Add “{query.trim()}”</button>}</div>
   <div className="course-list-heading"><h3>Your classes</h3><span>{classes.length} added</span></div>
   {classes.length === 0 && <p className="course-hint">Your selected courses will appear here.</p>}
   {classes.map((c, i) => <div className="course-row" key={i}><SubjectIcon name={c.name}/><div className="course-row-content"><input aria-label={`Course ${i + 1} name`} value={c.name} onChange={e => update({ classes: classes.map((x,j) => j === i ? {...x, name: e.target.value} : x) })}/>{!validCourseName(c.name) && <small className="text-rose-200">Enter a full course name.</small>}<select aria-label={`Grade for ${c.name}`} value={c.grade} onChange={e => update({ classes: classes.map((x,j) => j === i ? {...x, grade: e.target.value} : x) })}><option value="">In progress · no grade yet</option>{LETTER_GRADES.map(g => <option key={g}>{g}</option>)}</select></div><button aria-label={`Remove ${c.name}`} onClick={() => update({ classes: classes.filter((_,j) => j !== i) })}><X size={18}/></button></div>)}
   {classes.length > 0 && !ready && <p className="text-rose-200 text-sm">Use full course names and remove duplicates to continue.</p>}
  </div>
  {review && <OnboardingSheet title="Review your schedule" onClose={() => setReview(null)}><p className="course-hint">Photo reading can make mistakes. Check each course name against your schedule. Grades are added manually.</p><div className="course-layout">{review.map((name,i) => <div className="course-row" key={i}><input aria-label={`Detected course ${i+1}`} value={name} onChange={e => setReview(review.map((n,j) => i === j ? e.target.value : n))}/><button aria-label={`Remove detected course ${i+1}`} onClick={() => setReview(review.filter((_,j) => i !== j))}><X size={18}/></button></div>)}<ActionButton enabled={review.length > 0 && review.every(validCourseName)} onClick={() => { add(review); setReview(null); }}>Confirm and add classes</ActionButton></div></OnboardingSheet>}
 </Screen>;
}
export function APCoursesScreen() {
 const { profile, update, push } = useOnboarding();
 const [query, setQuery] = useState('');
 const exams = profile.apTests;
 const options = AP_COURSES.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
 const ready = exams.every(e => e.status === 'taking' || e.status === 'pending' || /^[1-5]$/.test(e.score));
 function change(index: number, patch: Partial<typeof exams[number]>) { update({ apTests: exams.map((e,i) => i === index ? {...e, ...patch} : e) }); }
 return <Screen header="progress" bubble="Your AP journey" footer={<><ActionButton enabled={ready} onClick={() => { if (ready) push({ step: 'scores' }); }}>Continue</ActionButton><button className="course-skip" onClick={() => push({ step: 'scores' })}>Skip for now</button></>}><div className="course-layout">
  <div><p className="course-eyebrow">AP COURSES</p><h2 className="course-title">Challenge yourself. Track your progress.</h2><p className="course-hint">Add AP courses you’ve taken or are taking now. Exam scores are separate from class grades.</p></div>
  <SearchField value={query} onChange={setQuery} placeholder="Find an AP course"/>
  <div className="ap-catalog" aria-label="AP course catalog">{options.map(c => { const added = exams.some(e => e.name === c.name); return <button key={c.name} disabled={added} onClick={() => update({ apTests: [...exams, { name: c.name, score: '', status: 'taking' }] })}><SubjectIcon name={c.name}/><span><strong>{c.name}</strong><small>{c.subject}</small></span>{added ? <Check size={18}/> : <Plus size={18}/>}</button>; })}{!options.length && <p className="course-hint">No matching AP courses. Try a different subject.</p>}</div>
  <div className="course-list-heading"><h3>Your AP courses</h3><span>{exams.length} added</span></div>
  {exams.map((e,i) => <div className="ap-entry" key={i}><div className="course-list-heading"><strong>{e.name}</strong><button aria-label={`Remove ${e.name}`} onClick={() => update({ apTests: exams.filter((_,j) => j !== i) })}><X size={18}/></button></div><div className="course-options">{(['taking','completed','pending'] as const).map(status => <button aria-pressed={(e.status ?? 'completed') === status} className={cn((e.status ?? 'completed') === status && 'selected')} key={status} onClick={() => change(i, {status, score: status === 'completed' ? e.score : ''})}>{status === 'taking' ? 'Currently taking' : status === 'completed' ? 'Have a score' : 'No score yet'}</button>)}</div>{(!e.status || e.status === 'completed') && <div className="ap-scores" aria-label={`Exam score for ${e.name}`}><span>Exam score</span>{[1,2,3,4,5].map(n => <button key={n} aria-pressed={e.score === String(n)} className={cn(e.score === String(n) && 'selected')} onClick={() => change(i, {score: String(n)})}>{n}</button>)}</div>}</div>)}
  <p className="course-hint text-xs">Course catalog: <a href="https://apcentral.collegeboard.org/courses" target="_blank" rel="noreferrer" className="underline">College Board</a>. Only reported exam scores contribute to AP testing points.</p>
 </div></Screen>;
}
