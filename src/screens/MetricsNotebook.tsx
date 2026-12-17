import { AP_COURSES } from '@/onboarding/apCatalog';
import { guideTopics, examFields } from '@/lib/metricGuide';
import { celebrateSavedScore } from '@/lib/scoreCelebration';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, GraduationCap, Mail, PenLine, Plus, BookOpen } from 'lucide-react';
import { openPaywall, useIsPremium } from '@/components/Paywall';
import { saveHomeProfile } from '@/lib/account';
import { tierFor } from '@/lib/rank';
import { displayedScores, isSenior, recomputeScores, withScoringEvidence } from '@/lib/scoring';
import {
  metricsOf,
  saveMetrics,
  testRows,
  visibleActivities,
  visibleClasses,
  visibleRecommenders,
} from '@/lib/update';
import { useOnboarding } from '@/onboarding/store';
import type { Profile } from '@/onboarding/types';
import './metrics-studio.css';
import { FramedPhoto } from '@/components/FramedPhoto';
import { readPhotoFrame } from '@/lib/photoFrame';
import { prompts, extra, issueFor, buildPatch, type Prompt } from '@/lib/metricGuide';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CircleCheck,
  Circle,
  Layers,
  CalendarDays,
  Users,
  BookOpenCheck,
  ChartColumn,
} from 'lucide-react';
function firstQuestion(section: Section, id: string, d: Draft) {
  const fields = guideTopics(section, id, d).flatMap(t => t.questions);
  return Math.max(
    0,
    fields.findIndex(f => !f.optional && !d[f.key]?.trim())
  );
}
function makeDraft(p: Profile, s: Section, id: string) {
  return { ...baseDraft(p, s, id), ...extra(p, s, id) } as Draft;
}

type Section = 'Academics' | 'Testing' | 'Activities' | 'Essays' | 'Rec Letters';
type Draft = Record<string, string>;
const SECTIONS: Section[] = ['Academics', 'Testing', 'Activities', 'Essays', 'Rec Letters'];
const ICONS = {
  Academics: GraduationCap,
  Testing: ChartColumn,
  Activities: Users,
  Essays: PenLine,
  'Rec Letters': Mail,
};
const NEW = {
  Academics: 'course',
  Testing: 'test',
  Activities: 'activity',
  Essays: 'essay',
  'Rec Letters': 'recommender',
};
const ID = () => Math.random().toString(36).slice(2, 10);

function allTests(p: Profile) {
  return [...testRows(p), ...metricsOf(p).tests.filter(t => t.practice)];
}
function items(profile: Profile, section: Section) {
  const metrics = metricsOf(profile);
  if (section === 'Academics')
    return [
      {
        id: 'gpa',
        title: 'GPA',
        detail: profile.gpaUnweighted || profile.gpaWeighted || 'Missing',
      },
      ...visibleClasses(profile).map(course => ({
        id: course.id,
        title: course.name,
        detail: course.grade || course.rigor,
      })),
    ];
  if (section === 'Testing')
    return allTests(profile).map(test => ({
      id: test.id,
      title: test.test + ('practice' in test && test.practice ? ' practice' : ''),
      detail: String(test.score),
    }));
  if (section === 'Activities')
    return visibleActivities(profile).map(activity => ({
      id: activity.id,
      title: activity.title,
      detail: activity.role || 'Member',
    }));
  if (section === 'Essays')
    return [
      ...metrics.essays.map(essay => ({
        id: essay.id,
        title: essay.title || 'Untitled essay',
        detail: `${essay.body.trim().split(/\s+/).filter(Boolean).length} words`,
      })),
      ...(metrics.commonApp.trim() && !metrics.essays.length
        ? [{ id: 'common', title: 'Common App', detail: 'Saved draft' }]
        : []),
    ];
  return visibleRecommenders(profile).map(person => ({
    id: person.id,
    title: person.name,
    detail: person.status || 'Requested',
  }));
}

function baseDraft(profile: Profile, section: Section, id: string): Draft {
  const metrics = metricsOf(profile);
  if (section === 'Academics') {
    if (id === 'gpa')
      return {
        gpa: profile.gpaWeighted || profile.gpaUnweighted,
        scale: String(profile.gpaWeighted ? (profile.gpaWeightedScale ?? 5) : 4),
        type: profile.gpaWeighted ? 'weighted' : 'unweighted',
      };
    const course = visibleClasses(profile).find(row => row.id === id);
    return {
      schoolYear: course?.schoolYear || '',
      name: course?.name || '',
      grade: course?.grade || '',
      rigor: course?.rigor || 'Regular',
      teacher: course?.teacher || '',
    };
  }
  if (section === 'Testing') {
    const row = allTests(profile).find(test => test.id === id);
    return { test: row?.test || 'SAT', score: row ? String(row.score) : '', date: '' };
  }
  if (section === 'Activities') {
    const row = visibleActivities(profile).find(activity => activity.id === id);
    return {
      title: row?.title || '',
      role: row?.role || '',
      duration: row?.duration || '',
      category: row?.category === 'Activity' ? '' : row?.category || '',
      year: row?.year || '',
      hours: row?.hours || '',
      what: row?.what || '',
      impact: row?.impact || '',
    };
  }
  if (section === 'Essays') {
    const row = metrics.essays.find(essay => essay.id === id);
    return {
      title: row?.title || (id === 'common' ? metrics.essayTopic : ''),
      body: row?.body || (id === 'common' ? metrics.commonApp : ''),
    };
  }
  const row = visibleRecommenders(profile).find(person => person.id === id);
  return {
    name: row?.name || '',
    did: row?.did || '',
    relationship: row?.relationship || '',
    status: row?.status || '',
  };
}

export function MetricsNotebook() {
  const { hydrated, profile, update } = useOnboarding();
  const premium = useIsPremium();

  const [section, setSection] = useState<Section>('Academics');
  const [selected, setSelected] = useState('gpa');
  const [draft, setDraft] = useState<Draft>(() => makeDraft(profile, 'Academics', 'gpa'));
  const [baseline, setBaseline] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [saving, setSaving] = useState(false);
  const initialized = useRef(false);
  const rows = useMemo(() => items(profile, section), [profile, section]);
  const [editing, setEditing] = useState(false);
  const [picker, setPicker] = useState(false);
  const [chosen, setChosen] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const chat = useRef<HTMLElement>(null);
  function focusChat() {
    if (chat.current?.closest('.mq')?.clientWidth! <= 555)
      requestAnimationFrame(() => chat.current?.scrollIntoView({ block: 'start' }));
  }
  const [step, setStep] = useState(0);
  const dirty = baseline !== '' && JSON.stringify(draft) !== baseline;
  useEffect(() => {
    if (!hydrated || initialized.current) return;
    initialized.current = true;
    const next = makeDraft(profile, 'Academics', 'gpa');
    setStep(firstQuestion('Academics', 'gpa', next));
    setDraft(next);
    setBaseline(JSON.stringify(next));
  }, [hydrated, profile]);

  function select(nextSection: Section, id: string, ap = false) {
    if (dirty && !window.confirm('Discard unsaved changes?')) return;
    setPicker(false);
    setEditing(false);
    const next = makeDraft(profile, nextSection, id);
    if (ap) next.rigor = 'AP';
    setStep(firstQuestion(nextSection, id, next));
    setSection(nextSection);
    setSelected(id);
    setDraft(next);
    if (nextSection === section) focusChat();
    setBaseline(JSON.stringify(next));
    setError('');
    setNotice('');
  }
  function change(key: string, value: string) {
    setDraft(current => ({ ...current, [key]: value }));
    setError('');
    setNotice('');
  }
  const isAP = section === 'Academics' && selected !== 'gpa' && draft.rigor === 'AP';
  const courses = visibleClasses(profile).filter(c => (c.rigor === 'AP') === isAP);

  async function save(batch: string[] = []) {
    const adding = batch.length > 0;
    if (saving || !hydrated) return;
    if (section === 'Essays' && !isSenior(profile.grade)) return;
    if (!adding && isAP && !draft.schoolYear) return setError('Choose a school year.');
    if (
      !adding &&
      isAP &&
      courses.some(
        c => c.id !== selected && c.name === draft.name && c.schoolYear === draft.schoolYear
      )
    )
      return setError('This AP class is already saved for that year.');
    const issue = issueFor(section, selected, draft);
    if (
      !adding &&
      selected === 'gpa' &&
      (Number(draft.ap) < visibleClasses(profile).filter(c => c.rigor === 'AP').length ||
        Number(draft.honors) < visibleClasses(profile).filter(c => c.rigor === 'Honors').length)
    )
      return setError('Course totals must include your saved classes.');
    if (!adding && issue) {
      setError(issue);
      return;
    }
    if (profile.signedIn && !premium) {
      openPaywall(`Update your ${section.toLowerCase()} with Premium.`);
      return;
    }
    setSaving(true);
    setError('');
    const savedId = adding || selected === NEW[section] ? ID() : selected;
    let patch: Partial<Profile> = {};
    if (adding) {
      for (const [i, name] of batch.entries()) {
        patch = {
          ...patch,
          ...buildPatch({ ...profile, ...patch }, 'Academics', i === 0 ? savedId : ID(), {
            name,
            rigor: 'AP',
            grade: '',
            teacher: '',
            schoolYear: '',
          }),
        };
      }
    } else patch = buildPatch(profile, section, savedId, draft);
    const next = withScoringEvidence(profile, patch);
    const savedScores = recomputeScores(next);
    const add = (values: number[], value: number) => [...values, value].slice(-8);
    const series = next.improvementSeries;
    const improvementSeries = {
      ovr: add(series.ovr, savedScores.overall),
      academics: add(series.academics, savedScores.academics),
      extracurriculars: add(series.extracurriculars, savedScores.activities),
      essay: add(series.essay, savedScores.essay),
      testing: add(series.testing, savedScores.testing),
      recommendations: add(series.recommendations, savedScores.recommendations),
    };
    const stored = {
      ...next,
      savedScores,
      improvementSeries,
      rankTier: tierFor(savedScores.overall).name,
    };
    try {
      if (profile.signedIn) {
        await saveHomeProfile(stored);
        await saveMetrics(stored);
      }
      update({
        ...patch,
        improvementEvidence: next.improvementEvidence,
        savedScores,
        improvementSeries,
        rankTier: stored.rankTier,
      });
      celebrateSavedScore(displayedScores(profile).overall, savedScores.overall);
      const fresh = makeDraft(stored, section, savedId);
      setPicker(false);
      setEditing(false);
      setDraft(fresh);
      setStep(firstQuestion(section, savedId, fresh));
      setSelected(savedId);
      setNotice('Saved successfully');
      setBaseline(JSON.stringify(fresh));
    } catch {
      setError('Could not save. Your edits are still here. Please try again.');
    } finally {
      setSaving(false);
    }
  }
  const locked = section === 'Essays' && !isSenior(profile.grade);
  const titles = {
    Academics: 'Academics',
    Testing: 'Testing',
    Activities: 'Activities',
    Essays: 'Essays',
    'Rec Letters': 'Letters of Rec',
  };
  const descriptions = {
    Academics: 'Grades, course rigor and academic honors',
    Testing: 'Practice scores stay separate from official results.',
    Activities: 'Leadership, commitment and impact',
    Essays: 'Personal statements and writing progress',
    'Rec Letters': 'Letters of recommendation and deadlines',
  };
  const topics = guideTopics(section, selected, draft);
  const required = topics.flatMap(t => t.questions);
  const q = required[Math.min(step, required.length - 1)];
  const missing = (d: Draft, id: string) =>
    prompts(section, id, d)
      .flat()
      .filter(f => !f.optional && !d[f.key]?.trim());
  const ids = [...new Set([...rows.map(r => r.id), selected])];
  const entries = ids.map(id => {
    const d = id === selected ? draft : makeDraft(profile, section, id);
    const fields = prompts(section, id, d)
      .flat()
      .filter(f => !f.optional);
    const gaps = missing(d, id);
    const invalid = !gaps.length && !!issueFor(section, id, d);
    return { id, gaps, all: fields.length, done: fields.length - gaps.length - Number(invalid) };
  });
  const done = entries.reduce((n, e) => n + e.done, 0),
    total = entries.reduce((n, e) => n + e.all, 0);
  const percent = done === total ? 100 : Math.min(99, Math.round((100 * done) / total));
  const Icon = ICONS[section];
  const firstMissing = required.findIndex(f => !f.optional && !draft[f.key]?.trim());
  const other =
    entries.find(e => e.id !== selected && e.id !== 'gpa' && e.done < e.all) ??
    entries.find(e => e.id !== selected && e.done < e.all);
  const words = draft.body?.trim().split(/\s+/).filter(Boolean).length || 0;
  const name =
    [profile.firstName, profile.lastName].filter(Boolean).join(' ') ||
    profile.name ||
    profile.username ||
    'Student';
  function edit(key: string, value: string) {
    if (key === 'name' && isAP && value !== draft.name) {
      const old = examFields(profile, value);
      change('exam', old.exam || '');
      change('examScore', old.examScore || '');
    }
    if (key === 'exam' && value !== 'Score received') change('examScore', '');

    if (key === 'weight' || key === 'plan' || key === 'status')
      setStep(i =>
        Math.min(
          i,
          prompts(section, selected, { ...draft, [key]: value })
            .flat()
            .filter(f => !f.optional).length - 1
        )
      );
    if (key === 'rigor' && value !== draft.rigor && (value === 'AP' || isAP)) change('name', '');
    if (key === 'test' && value !== draft.test) {
      change('score', '');
      change('goal', '');
      change('focus', '');
    }
    change(key, value);
  }
  function control(f: Prompt, guide = false) {
    const val = draft[f.key] ?? '';
    const props = {
      value: val,
      'aria-label': guide ? 'Questy · ' + f.label : f.label,
      onChange: (e: { target: { value: string } }) => edit(f.key, e.target.value),
    };
    if (f.options) {
      if (guide && f.options.length <= 5)
        return (
          <div className="mq-answers">
            {f.options.map(o => (
              <button key={o} aria-pressed={val === o} onClick={() => edit(f.key, o)}>
                {o}
                {val === o ? <CircleCheck /> : <Circle />}
              </button>
            ))}
          </div>
        );
      return (
        <select {...props}>
          <option value="">Choose…</option>
          {[...new Set([...f.options, ...(val ? [val] : [])])].map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
      );
    }
    return f.kind === 'textarea' ? (
      <textarea
        {...props}
        rows={f.key === 'body' ? 6 : 3}
        maxLength={f.key === 'body' ? 20000 : 2000}
      />
    ) : (
      <input
        {...props}
        type={f.kind}
        step="any"
        maxLength={120}
        placeholder={f.key === 'rank' ? '12/300 or Unranked' : f.label}
      />
    );
  }
  function advance() {
    if (!q.optional && !draft[q.key]?.trim()) return;
    const next = required.indexOf(nextField);
    if (next >= 0) ask(next);
    else if (dirty || issueFor(section, selected, draft)) void save();
    else if (other) select(section, other.id);
    else {
      const nextSection = SECTIONS[(SECTIONS.indexOf(section) + 1) % 5];
      select(nextSection, items(profile, nextSection)[0]?.id || NEW[nextSection]);
    }
  }
  const complete = firstMissing < 0 && !issueFor(section, selected, draft);
  const topic = topics.find(t => t.questions.includes(q))!;
  const nextField =
    required.find((f, i) => i > step && !f.optional && !draft[f.key]?.trim()) ??
    required[firstMissing];
  const nextTopic = topics.find(t => t.questions.includes(nextField));

  function chooseTopic(t: typeof topic) {
    ask(required.indexOf(t.remaining[0] ?? t.questions[0]));
  }
  const assigned = visibleClasses(profile)
    .filter(c => c.rigor === 'AP')
    .map(c => c.name);
  const available = AP_COURSES.filter(
    c => !assigned.includes(c.name) && c.name.toLowerCase().includes(query.toLowerCase().trim())
  );
  const review = complete && !dirty && !editing;
  const activeTitle =
    selected === 'gpa'
      ? 'Academic profile'
      : draft.name || draft.title || draft.test || 'New ' + NEW[section];
  function ask(i: number) {
    setEditing(true);
    setError('');
    setNotice('');
    setStep(i);
    setPicker(false);
    focusChat();
  }
  function startAP() {
    if (dirty && !window.confirm('Discard unsaved changes and choose AP courses?')) return;
    if (dirty) setDraft(JSON.parse(baseline));
    setError('');
    setPicker(true);
    setQuery('');
    setChosen([]);
    focusChat();
  }
  return (
    <main className="mq">
      <h1>Metrics</h1>
      <p>Choose a section. Questy will guide you through the rest.</p>
      <header>
        <div className="mq-avatar">
          {profile.photo ? (
            <FramedPhoto
              src={profile.photo}
              alt={name}
              frame={readPhotoFrame(profile.photoFrame)}
            />
          ) : (
            name
              .split(' ')
              .map(x => x[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()
          )}
        </div>
        <div className="mq-name">
          <h2>{name}</h2>
          <p>{[profile.grade, profile.major].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="mq-progress">
          <div
            role="progressbar"
            aria-label={titles[section] + ' completion'}
            aria-valuenow={locked ? 0 : percent}
            className="mq-ring"
            style={{
              background:
                'conic-gradient(#20e9fa,#62ffbc ' + (locked ? 0 : percent) + '%,#254d91 0)',
            }}
          >
            <b>{locked ? '—' : percent + '%'}</b>
          </div>
          <div>
            <h3>{titles[section]}</h3>
            <p>
              {locked ? 'Available senior year' : done + ' of ' + total + ' details complete'}
              {dirty ? ' · Unsaved' : ''}
            </p>
          </div>
        </div>
      </header>
      <nav aria-label="Metrics sections">
        {SECTIONS.map(s => {
          const I = ICONS[s];
          return (
            <button
              disabled={saving}
              key={s}
              aria-pressed={section === s}
              onClick={() => {
                if (s !== section) select(s, items(profile, s)[0]?.id || NEW[s]);
              }}
            >
              <I />
              {titles[s]}
            </button>
          );
        })}
      </nav>
      <div className="mq-grid">
        <article>
          <div className="mq-top">
            <span>
              <Icon />
            </span>
            <div>
              <h2>{titles[section]}</h2>
              <p>{descriptions[section]}</p>
            </div>
          </div>
          {locked ? (
            <p>Essay editing opens in senior year.</p>
          ) : (
            <fieldset disabled={saving || !hydrated}>
              <div className="mq-records">
                <select
                  aria-label="Choose entry"
                  value={selected}
                  onChange={e => select(section, e.target.value)}
                >
                  {entries.map(entry => {
                    const row = rows.find(r => r.id === entry.id);
                    const label =
                      entry.id === 'gpa' ? 'Academic profile' : row?.title || activeTitle;
                    return (
                      <option key={entry.id} value={entry.id}>
                        {label}
                        {row && entry.id !== 'gpa' && row.detail ? ' · ' + row.detail : ''} (
                        {entry.done}/{entry.all})
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="mq-topics">
                {topics.map((t, i) => {
                  const open = t === topic && !picker;
                  const done = t.total > 0 && !t.remaining.length;
                  return (
                    <section className="mq-topic" key={t.title} data-active={open}>
                      <button
                        className="mq-topic-header"
                        aria-expanded={open}
                        onClick={() => chooseTopic(t)}
                      >
                        {done ? <CircleCheck /> : <span>{i + 1}</span>}
                        <b>{t.title}</b>
                        <small>
                          {!t.total
                            ? 'Optional'
                            : done
                              ? 'Done'
                              : t.total - t.remaining.length + ' / ' + t.total}
                        </small>
                      </button>
                      {open &&
                        t.questions.map(f => {
                          const value = draft[f.key]?.trim();
                          return (
                            <button
                              className="mq-line"
                              key={f.key}
                              aria-current={f === q && !review ? 'step' : undefined}
                              onClick={() => ask(required.indexOf(f))}
                            >
                              {value ? <CircleCheck /> : <Circle />}
                              <span>{f.label.replace(' (optional)', '')}</span>
                              <b title={value}>
                                {value
                                  ? f.key === 'body'
                                    ? words + ' words'
                                    : value
                                  : f.optional
                                    ? 'Optional'
                                    : 'Add'}
                              </b>
                            </button>
                          );
                        })}
                    </section>
                  );
                })}
              </div>
              <div className="mq-actions">
                <button onClick={() => select(section, NEW[section])}>
                  <Plus />
                  Add {section === 'Rec Letters' ? 'letter' : NEW[section]}
                </button>
                {section === 'Academics' && (
                  <button className="mq-save" onClick={startAP}>
                    <Plus />
                    AP courses
                  </button>
                )}
              </div>
            </fieldset>
          )}
        </article>
        <aside ref={chat}>
          <div className="mq-intro">
            <img src="/questy-pencil.png" alt="" />
            <div>
              <h2>
                <Sparkles /> Questy
              </h2>
              <p>{picker ? 'AP coursework' : activeTitle}</p>
            </div>
          </div>
          {locked ? (
            <p>Essay questions open in senior year.</p>
          ) : (
            <fieldset disabled={saving || !hydrated}>
              {picker ? (
                <>
                  <div className="mq-bubble">
                    Which AP courses have you taken or started? Pick all that apply. We’ll go
                    through each one together.
                  </div>
                  <input
                    type="search"
                    aria-label="Search AP courses"
                    placeholder="Search AP courses"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                  />
                  <div className="mq-picker">
                    {available.map(c => (
                      <button
                        key={c.name}
                        aria-pressed={chosen.includes(c.name)}
                        onClick={() =>
                          setChosen(prev =>
                            prev.includes(c.name)
                              ? prev.filter(x => x !== c.name)
                              : [...prev, c.name]
                          )
                        }
                      >
                        {c.name}
                        {chosen.includes(c.name) ? <CircleCheck /> : <Circle />}
                      </button>
                    ))}
                    {!available.length && <p>No more matching courses.</p>}
                  </div>
                  <div className="mq-actions">
                    <button onClick={() => setPicker(false)}>Cancel</button>
                    <button
                      disabled={!chosen.length}
                      className="mq-save"
                      onClick={() => save(chosen)}
                    >
                      Add selected ({chosen.length})
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {review ? (
                    <>
                      <div className="mq-bubble">
                        {activeTitle} is saved.{' '}
                        {other
                          ? 'Let’s finish ' +
                            (other.id === 'gpa'
                              ? 'your academic profile'
                              : rows.find(r => r.id === other.id)?.title) +
                            '.'
                          : 'You’ve completed this section. Choose any detail to edit it.'}
                      </div>
                      <button onClick={() => ask(0)}>
                        <PenLine />
                        Review answers
                      </button>
                      <button className="mq-next" onClick={advance}>
                        {other ? 'Next entry' : 'Next section'}
                        <ArrowRight />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="mq-context">
                        <b>{topic.title}</b>
                        <span>
                          {topic.questions.indexOf(q) + 1} of {topic.questions.length}
                        </span>
                      </div>
                      <div className="mq-bubble" aria-live="polite">
                        {q.ask}
                      </div>
                      {control(q, true)}
                      {q.key === 'body' && <small>{words} words</small>}
                      <div className="mq-controls">
                        <button disabled={!step} onClick={() => ask(step - 1)}>
                          <ArrowLeft />
                          Back
                        </button>
                        <small>{q.optional ? 'Optional' : ''}</small>
                        <button onClick={() => ask((required.indexOf(q) + 1) % required.length)}>
                          Skip
                        </button>
                      </div>
                      <button
                        className="mq-next"
                        disabled={!q.optional && !draft[q.key]?.trim()}
                        onClick={advance}
                      >
                        {complete
                          ? dirty
                            ? 'Save answers'
                            : other
                              ? 'Next entry'
                              : 'Next section'
                          : firstMissing < 0
                            ? 'Check answers'
                            : nextTopic && nextTopic !== topic
                              ? 'Next · ' + nextTopic.title
                              : 'Continue'}
                        <ArrowRight />
                      </button>
                      {dirty && (
                        <div className="mq-actions">
                          <button
                            onClick={() => {
                              setDraft(JSON.parse(baseline));
                              setStep(0);
                              setError('');
                            }}
                          >
                            Cancel
                          </button>
                          {!complete && <button onClick={() => save()}>Save progress</button>}
                        </div>
                      )}
                    </>
                  )}
                  {notice && <small role="status">{notice}</small>}
                </>
              )}
              {error && (
                <span role="alert" className="mq-error">
                  {error}
                </span>
              )}
            </fieldset>
          )}
        </aside>
      </div>
    </main>
  );
}
