import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  ClipboardList,
  GraduationCap,
  Info,
  Layers,
  Percent,
  Plus,
  RefreshCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useOnboarding } from '@/onboarding/store';

import { CollegeLogo } from '@/components/CollegeLogo';
import { DREAM_SCHOOL_LIMIT as limit, saveDreamSchools } from '@/lib/dreamSchools';
import { saveDiscover } from '@/lib/discover';
import {
  assess,
  compare,
  directory,
  rate,
  record,
  historicalRange,
  opposite,
  resolveSchool,
  search,
  student,
  type Directory,
  type Exam,
  type School,
  type Values,
} from '@/lib/dreamAssessment';
import type { Profile, DreamSchoolRecord } from '@/onboarding/types';
import './dream-dashboard.css';

function DreamQuesty() {
  return (
    <div className="ds-mascot">
      <img src="/questy-trophy.png" alt="" />
    </div>
  );
}

const marks: Record<string, string> = {
  'miami.edu': 'miami',
  'usc.edu': 'usc',
  'unc.edu': 'unc',
  'duke.edu': 'duke',
  'ucla.edu': 'ucla',
  'harvard.edu': 'harvard',
  'umich.edu': 'umich',
  'stanford.edu': 'stanford',
};
function Mark({ school: s }: { school: School }) {
  const id = marks[s.domain || ''];
  return (
    <span className="ds-logo" data-logo={id} aria-hidden>
      {id ? (
        <img alt="" src={`/questy/schools/${id}.png`} />
      ) : s.domain === 'ufl.edu' ? (
        <img src="/welcome/florida-logo.png" alt="" />
      ) : (
        <>
          <b>
            {s.name
              .split(/\s+/)
              .filter(w => /^[A-Z]/.test(w))
              .map(w => w[0])
              .join('')
              .slice(0, 3)}
          </b>
          <CollegeLogo large domain={s.domain} />
        </>
      )}
    </span>
  );
}
function saved(p: Profile): DreamSchoolRecord[] {
  return p.dreamSchoolRecords.length
    ? p.dreamSchoolRecords
    : p.dreamSchools
        .filter(n => n.trim() && n !== 'Undecided')
        .map(name => ({ id: name, name, domain: null, averageSat: null, acceptancePercent: null }));
}
type Mode = 'add' | 'replace' | 'remove' | 'info' | 'manage';
export function DreamSchoolsTab({ onSheet }: { onSheet: (open: boolean) => void }) {
  const { profile, update } = useOnboarding();
  const [data, setData] = useState<Directory>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [mode, setMode] = useState<Mode>();
  const [slot, setSlot] = useState(-1);
  const [query, setQuery] = useState('');
  const [error, setError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const version = useRef(0);
  useEffect(() => {
    let live = true;
    setFailed(false);
    directory()
      .then(d => {
        if (live) setData(d);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [attempt]);
  useEffect(() => {
    onSheet(!!mode);
    if (mode) dialog.current?.showModal();
    else dialog.current?.close();
  }, [mode, onSheet]);
  const list = saved(profile);
  const rows = data?.schools ?? [];
  const schools = list.map(s => resolveSchool(rows, s));
  const index = Math.max(
    0,
    list.findIndex(s => s.id === profile.selectedDreamSchoolId)
  );
  const school = schools[index];
  const shown = schools.map((_, i) => i).slice(0, limit);
  if (index >= limit) shown[limit - 1] = index;
  const duplicate = (s: School) =>
    schools.some(row => row.id === s.id || row.name.toLowerCase() === s.name.toLowerCase());
  const results = query.trim()
    ? search(rows, query).slice(0, 30)
    : rows.filter(s => ['135726', '123961', '199120', '198419', '110662'].includes(s.id));
  function persist(p: Profile) {
    const token = ++version.current;
    setError(false);
    void saveDreamSchools(p).catch(() => {
      if (token === version.current) setError(true);
    });
  }
  function commit(next: DreamSchoolRecord[], id: string | null, removed?: string) {
    const names = next.map(s => s.name);
    const favorites = [
      ...new Set([...(profile.favorites || []).filter(name => name !== removed), ...names]),
    ];
    const patch = {
      dreamSchoolRecords: next,
      dreamSchools: names,
      dreamSchool: names[0] ?? null,
      selectedDreamSchoolId: id,
      favorites,
      ...(!next.some(s => s.id === profile.earlyDecisionSchoolId)
        ? { applyingEarlyDecision: false, earlyDecisionSchoolId: '' }
        : {}),
    };
    update(patch);
    const p = { ...profile, ...patch };
    persist(p);
    void saveDiscover(p);
    setMode(undefined);
  }
  function choose(i: number) {
    const id = list[i].id;
    if (id !== profile.selectedDreamSchoolId) {
      update({ selectedDreamSchoolId: id });
      persist({ ...profile, selectedDreamSchoolId: id });
    }
    setMode(undefined);
  }
  function open(i = -1) {
    setQuery('');
    setSlot(i);
    setMode(i < 0 && list.length >= limit ? 'replace' : 'add');
  }
  function add(s: School) {
    if (duplicate(s) || (slot < 0 && list.length >= limit)) return;
    const next = [...list];
    next[slot < 0 ? list.length : slot] = record(s);
    commit(next, s.id, list[slot]?.name);
  }
  function remove() {
    const next = list.filter((_, i) => i !== slot);
    commit(
      next,
      (index === slot ? (next[slot] ?? next[slot - 1]) : list[index])?.id ?? null,
      list[slot].name
    );
  }
  const problem = failed ? (
    <button className="ds-link" onClick={() => retry(n => n + 1)}>
      Catalog unavailable · Retry
    </button>
  ) : !data ? (
    <p role="status">Loading schools…</p>
  ) : null;
  return (
    <div className="ds">
      <header>
        <h1>Dream Schools</h1>
        <button className="ds-primary" onClick={() => open()}>
          <Plus /> Add School
        </button>
      </header>
      {error && (
        <button className="ds-link" role="alert" onClick={() => persist(profile)}>
          Account sync failed. Retry save
        </button>
      )}
      {school ? (
        <>
          <div className="ds-count">
            Your Dream Schools ({schools.length}){' '}
            <button onClick={() => setMode('manage')}>Manage</button>
          </div>
          <div className="ds-schools">
            {shown.map(i => (
              <div key={list[i].id}>
                <button
                  title={schools[i].name}
                  aria-label={schools[i].name}
                  aria-pressed={i === index}
                  onClick={() => choose(i)}
                >
                  <Mark school={schools[i]} />
                </button>
                <button
                  className="ds-x"
                  aria-label={'Remove ' + schools[i].name}
                  onClick={() => {
                    setSlot(i);
                    setMode('remove');
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>
          {problem ?? (
            <Dashboard
              key={school.id + ':' + !!data}
              school={school}
              profile={profile}
              info={() => setMode('info')}
              early={
                profile.applyingEarlyDecision && list[index].id === profile.earlyDecisionSchoolId
              }
            />
          )}
        </>
      ) : (
        <section className="ds-empty">
          <DreamQuesty />
          <h2>Which school is on your list?</h2>
          <p>Choose up to five schools to compare with your profile.</p>
          <button className="ds-primary" onClick={() => open()}>
            <Plus /> Add School
          </button>
        </section>
      )}
      <dialog
        ref={dialog}
        onCancel={() => setMode(undefined)}
        aria-labelledby="ds-title"
        onClick={e => {
          if (e.target === dialog.current) setMode(undefined);
        }}
      >
        <div key={mode}>
          <header>
            <h2 id="ds-title">
              {mode === 'add'
                ? slot < 0
                  ? 'Add School'
                  : 'Replace ' + schools[slot]?.name
                : mode === 'replace'
                  ? 'Choose a school to replace'
                  : mode === 'remove'
                    ? 'Remove school?'
                    : mode === 'info'
                      ? 'Sources & method'
                      : 'Manage schools'}
            </h2>
            <button aria-label="Close" onClick={() => setMode(undefined)}>
              <X />
            </button>
          </header>
          {mode === 'add' && (
            <>
              <label className="ds-search">
                <Search />
                <input
                  autoFocus
                  maxLength={100}
                  placeholder="Search colleges"
                  aria-label="Search colleges"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </label>
              {problem ??
                (results.length ? (
                  results.map(s => (
                    <button
                      className="ds-option"
                      key={s.id}
                      disabled={duplicate(s)}
                      onClick={() => add(s)}
                    >
                      <Mark school={s} />
                      <span>
                        {s.name}
                        <small>
                          {s.city}, {s.state}
                        </small>
                      </span>
                      {duplicate(s) ? <Check /> : <Plus />}
                    </button>
                  ))
                ) : (
                  <p>No results. Try a full school name.</p>
                ))}
            </>
          )}
          {(mode === 'replace' || mode === 'manage') &&
            schools.map((s, i) => (
              <div className="ds-option" key={list[i].id}>
                <Mark school={s} />
                <button onClick={() => (mode === 'replace' ? open(i) : choose(i))}>{s.name}</button>
                <button className="ds-link" onClick={() => open(i)}>
                  Replace
                </button>
                {mode === 'manage' && (
                  <button
                    aria-label={'Remove ' + s.name}
                    onClick={() => {
                      setSlot(i);
                      setMode('remove');
                    }}
                  >
                    <X />
                  </button>
                )}
              </div>
            ))}
          {mode === 'manage' && (
            <label className="ds-round">
              Early Decision plan
              <select
                value={profile.applyingEarlyDecision ? profile.earlyDecisionSchoolId : ''}
                onChange={e => {
                  const patch = {
                    earlyDecisionSchoolId: e.target.value,
                    applyingEarlyDecision: !!e.target.value,
                  };
                  update(patch);
                  persist({ ...profile, ...patch });
                }}
              >
                <option value="">None</option>
                {list.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {mode === 'remove' && (
            <>
              <p>Remove {schools[slot]?.name} from your list and Discover favorites?</p>
              <button className="ds-primary" onClick={remove}>
                Remove school
              </button>
            </>
          )}
          {mode === 'info' && school && <Sources s={school} data={data} />}
        </div>
      </dialog>
    </div>
  );
}

function Sources({ s, data }: { s: School; data?: Directory }) {
  return (
    <div className="ds-source">
      <h3>
        {s.name} · Fall {s.year ?? data?.year}
      </h3>
      <p>
        {s.source ? 'First-year applicants and fall admits.' : data?.population} Acceptance rate
        equals admits divided by applications. {s.note}
      </p>
      {data && (
        <p>
          <a href={s.source ?? data.counts} target="_blank" rel="noreferrer">
            {s.source ? 'University profile' : 'IPEDS via Urban Institute'}
          </a>{' '}
          ·{' '}
          {s.enrolledSource ? (
            <a href={s.enrolledSource} target="_blank" rel="noreferrer">
              2025–26 Common Data Set
            </a>
          ) : (
            !s.source && (
              <a href={data.scores} target="_blank" rel="noreferrer">
                College Scorecard
              </a>
            )
          )}{' '}
          Updated {data.updated}
        </p>
      )}
      <p>
        {s.enrolledSource
          ? 'Test ranges show the middle 50% of enrolled score submitters.'
          : s.source
            ? 'Ranges show the middle 50% of admitted students.'
            : 'SAT is the Scorecard SAT-equivalent average. ACT shows the middle 50% of enrolled score submitters.'}{' '}
        Scores are self-reported. Confirm current testing and superscore rules with the school.
      </p>
      {s.prior && (
        <p>
          <a href={s.prior.source} target="_blank" rel="noreferrer">
            Fall {s.prior.year}
          </a>{' '}
          · {s.prior.admitted.toLocaleString('en-US')} admitted from{' '}
          {s.prior.applications.toLocaleString('en-US')} applicants. The range compares these two
          annual school rates. It does not predict your individual odds.
        </p>
      )}
      <h3>How to read the comparison</h3>
      <p>
        Green marks the higher side and red the lower. Yellow on both sides means a match, including
        either endpoint of a range. Gray means no compatible comparison. AP access varies by school.
      </p>
      <p>
        Activity descriptions reflect recorded commitment, leadership, outcomes and initiative.
        These labels describe evidence in your profile.
      </p>
      <p>
        Planning labels are estimates, never guarantees. Below 25% admitted or below a comparable
        benchmark is a Reach. Safety requires at least 75% admitted, a 3.5+ UW GPA, activity
        evidence and an upper-quartile score. Other comparable profiles are Target. Missing data can
        require further review. Slider colors show low to high values only. A white marker indicates
        the published benchmark or range.
      </p>
      <p>
        These are planning rules. No calibrated individual probabilities, program adjustments or
        early decision boosts are available.
      </p>
    </div>
  );
}

function Dashboard({
  school: s,
  profile: p,
  info,
  early,
}: {
  school: School;
  profile: Profile;
  info: () => void;
  early: boolean;
}) {
  const savedExam = (): Exam =>
    student(p, 'SAT').values.score == null && student(p, 'ACT').values.score != null
      ? 'ACT'
      : 'SAT';
  const [exam, setExam] = useState<Exam>(savedExam);
  const history = historicalRange(s);
  const [changes, setChanges] = useState<Partial<Values>>({});
  const [exclude, setExclude] = useState(!!p.testOptional);
  const { values: v, activity, raw, scale } = student(p, exam);
  const sim = { ...v, ...changes };
  const actual = assess(s, v, exam, !!p.testOptional, activity);
  const outcome = assess(s, sim, exam, exclude, activity);
  const acceptance = rate(s);
  const fmt = (n: number | null, places = 0) => (n == null ? '—' : n.toFixed(places));
  const delta = (k: keyof Values, label: string) => {
    const prior = v[k],
      next = sim[k];
    if (prior === next || next == null) return '';
    return (
      label +
      ' ' +
      (prior == null
        ? fmt(next, k === 'gpa' ? 2 : 0)
        : (next > prior ? '+' : '') + fmt(next - prior, k === 'gpa' ? 2 : 0))
    );
  };
  const diff = [delta('gpa', 'GPA'), delta('score', exam), delta('aps', 'APs')]
    .filter(Boolean)
    .join(' · ');
  const outcomeColor =
    outcome.level === actual.level || !actual.comparable || !outcome.comparable
      ? 'neutral'
      : outcome.level === 'Below benchmark' || actual.level === 'Meets benchmark'
        ? 'red'
        : 'green';
  const insight = () => {
    const label = s.name;
    const target = outcome.test?.[0];
    if (sim.aps !== v.aps)
      return `For ${label}, check whether your planned courses match ${p.major || 'your intended major'}. Balance APs with honors, IB or dual enrollment available at your school.`;
    if (sim.gpa !== v.gpa)
      return actual.gpa
        ? `A ${fmt(sim.gpa, 2)} GPA is ${(sim.gpa ?? 0) < actual.gpa[0] ? 'below' : 'at or above'} the lower end of the published range at ${label}. Ask your counselor which remaining grades could make that goal realistic.`
        : `${label} has no comparable GPA here. Review your remaining coursework with your counselor before setting a ${fmt(sim.gpa, 2)} goal.`;
    if (s.blind)
      return `Check the course requirements for ${label} before choosing classes. Focus on grades and describe your impact in one activity.`;
    if (exclude)
      return `Confirm that ${label} accepts applications without scores for your entry year. Highlight a specific result from your activities.`;
    if (target && sim.score != null && sim.score < target)
      return `Your ${exam} ${diff ? 'scenario' : 'score'} is ${target - sim.score} points below ${s.name}’s ${outcome.test?.length === 1 ? 'average' : 'lower quartile'}. Review your weakest section before your next test.`;
    const standing =
      outcome.test?.length === 2
        ? sim.score != null && sim.score > outcome.test[1]
          ? 'above the middle 50%'
          : 'within the middle 50%'
        : 'at or above the average';
    if (diff && target && sim.score != null)
      return `A ${sim.score} ${exam} is ${standing} at ${label}. Check submission rules before deciding whether to send scores.`;
    if (early || p.grade === 'Senior')
      return `Check ${label}’s ${early ? 'Early Decision' : 'application'} deadline and confirm which materials your counselor needs to send.`;
    if (v.gpa == null)
      return `Add your unweighted GPA and grading scale in Metrics. Check which courses ${label} includes in its GPA review.`;
    if (!target || v.score == null)
      return `Check the current testing policy at ${label} and confirm whether your ${exam} score can be submitted.`;
    return `Your ${exam} is ${standing} at ${label}. ${activity ? 'Quantify the impact of your strongest activity.' : 'Add an activity in Metrics with your role and time commitment.'}`;
  };
  const rows = [
    {
      icon: GraduationCap,
      name: 'GPA (UW)',
      value: fmt(raw, 2) + (raw != null && scale !== 4 ? '/' + scale : ''),
      band: s.reportedGpa ? [s.reportedGpa] : s.gpa,
      tone: compare(v.gpa, actual.gpa),
      hint: s.note || 'Unweighted GPA on a 4.0 scale',
    },
    {
      icon: BarChart3,
      name: exam,
      value: fmt(v.score),
      band: s.blind ? undefined : s[exam],
      tone: compare(v.score, actual.test),
      hint: s.blind
        ? 'Scores excluded'
        : s[exam]?.length === 1
          ? 'SAT-equivalent average'
          : 'Middle 50% of score submitters',
    },
    {
      icon: Layers,
      name: '# APs',
      value: String(v.aps),
      band: undefined,
      tone: 'neutral',
      hint: 'Reported AP courses, excluding exam-only entries',
    },
    {
      icon: Users,
      name: 'Activities',
      value: activity ?? '—',
      band: undefined,
      tone: 'neutral',
      hint: 'Recorded leadership, impact, initiative and commitment',
    },
  ];
  const stats = [
    [ClipboardList, 'Applications', s.applications?.toLocaleString('en-US')],
    [Users, 'Admitted', s.admitted?.toLocaleString('en-US')],
    [Percent, 'Acceptance Rate', acceptance == null ? null : acceptance.toFixed(1) + '%'],
  ] as const;
  return (
    <div className="ds-grid">
      <section className="ds-school">
        <div className="ds-identity">
          <Mark school={s} />
          <div>
            <h2>{s.name}</h2>
            <p>
              {[[s.city, s.state].filter(Boolean).join(', '), s.control]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <button onClick={info} className={'ds-badge ' + actual.badge}>
            {actual.badge === 'Safety' && <Check size={18} />} {actual.badge}
          </button>
        </div>
        <div className="ds-stats">
          <div>
            <button
              onClick={info}
              aria-label="Sources and method"
              title="Academic comparison only. No guarantee of admission."
            >
              {history ? 'Acceptance range' : 'Academic fit'} <Info size={15} />
            </button>
            <strong className="ds-royal">{history ?? actual.level}</strong>
            <small>
              {history
                ? s.prior?.year + '–' + s.year + ' · ' + actual.level
                : actual.comparable
                  ? 'Academic comparison only'
                  : 'See review criteria'}
            </small>
          </div>
          {stats.map(([Icon, label, value]) => (
            <div key={label}>
              <Icon />
              <b>{value ?? '—'}</b>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <div className="ds-table">
          <table>
            <thead>
              <tr>
                <th>Metric</th>
                <th>You</th>
                <th>
                  {s.source && !s.enrolledSource ? 'Admitted Students' : 'School benchmark'}
                  {(s.enrolledSource || (!s.source && exam === 'ACT')) && (
                    <small className="ds-cohort">Enrolled students</small>
                  )}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ icon: Icon, name, value, band, tone, hint }) => {
                const meaning = (
                  {
                    neutral: 'No compatible comparison',
                    red: 'Below benchmark',
                    yellow: 'Matches the value or falls within the published range',
                    green: 'Above the published value or range',
                  } as Record<string, string>
                )[tone];
                return (
                  <tr key={name}>
                    <th>
                      <span>
                        <Icon />
                        {name}
                      </span>
                    </th>
                    <td className={tone}>
                      <button title={meaning} aria-label={value + ' · ' + meaning} onClick={info}>
                        {value}
                      </button>
                    </td>
                    <td className={opposite(tone)}>
                      <button onClick={info} title={hint + ' · ' + meaning}>
                        {band
                          ? band.map(n => fmt(n, name === 'GPA (UW)' ? 2 : 0)).join(' – ') +
                            (name === 'GPA (UW)' ? (s.reportedGpa ? ' avg.*' : ' / 4') : '')
                          : 'Not reported'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {s.reportedGpa && (
          <small style={{ color: '#bcd3f5', marginTop: 6 }}>
            * GPA weighting unspecified. Excluded from fit.
          </small>
        )}
      </section>
      <section className="ds-sim">
        <header>
          <h2>
            <SlidersHorizontal /> What-If Simulator
          </h2>
          <button
            className="ds-reset"
            onClick={() => {
              setChanges({});
              setExam(savedExam());
              setExclude(!!p.testOptional);
            }}
          >
            <RefreshCcw size={14} /> Reset
          </button>
        </header>
        <p>Adjust your profile to compare academic fit.</p>
        <Slider
          title="GPA (UW)"
          field="gpa"
          value={sim.gpa}
          low={0}
          high={4}
          step={0.01}
          band={actual.gpa}
          set={setChanges}
        />
        <div className="ds-exams">
          {(['SAT', 'ACT'] as const).map(t => (
            <button
              key={t}
              aria-pressed={exam === t}
              onClick={() => {
                if (t !== exam) {
                  setExam(t);
                  setChanges({});
                }
              }}
            >
              {t}
            </button>
          ))}
          {!s.blind && (
            <label>
              <input
                type="checkbox"
                checked={exclude}
                onChange={e => setExclude(e.target.checked)}
              />{' '}
              Exclude scores
            </label>
          )}
        </div>
        <Slider
          title={exam}
          field="score"
          value={sim.score}
          low={exam === 'SAT' ? 400 : 1}
          high={exam === 'SAT' ? 1600 : 36}
          step={exam === 'SAT' ? 10 : 1}
          band={outcome.test}
          set={setChanges}
        />
        <Slider
          title="# APs"
          field="aps"
          value={sim.aps}
          low={0}
          high={Math.max(20, v.aps + 5)}
          step={1}
          set={setChanges}
        />
        <div className={'ds-result ' + outcomeColor} aria-live="polite">
          <small>Simulated academic fit</small>
          <strong className="ds-royal">{outcome.level}</strong>
          <small>
            {diff ||
              (exclude !== !!p.testOptional
                ? exclude
                  ? 'Scores excluded'
                  : 'Scores included'
                : 'Current profile')}
          </small>
        </div>
      </section>
      <section className="ds-insight">
        <DreamQuesty />
        <div>
          <h2>
            <Sparkles /> Questy Insight
          </h2>
          <p key={insight()}>{insight()}</p>
        </div>
      </section>
    </div>
  );
}

function Slider({
  title,
  field,
  value,
  low,
  high,
  step,
  band,
  set,
}: {
  title: string;
  field: keyof Values;
  value: number | null;
  low: number;
  high: number;
  step: number;
  band?: number[];
  set: React.Dispatch<React.SetStateAction<Partial<Values>>>;
}) {
  const stop = (n: number) => (100 * (n - low)) / (high - low) + '%';
  const background =
    'linear-gradient(90deg,#ff365f 0%,#ff784c 19%,#ffd83b 41%,#fff542 54%,#82ef54 72%,#00eb57 100%)';
  return (
    <label className="ds-slider">
      {field !== 'score' && <b>{title}</b>}
      <span>
        <span
          className="ds-track"
          title={
            band
              ? 'Published benchmark ' + band.join(' – ')
              : 'Low to high values · no school benchmark'
          }
        >
          {band && (
            <i
              aria-hidden
              style={{
                left: stop(band[0]),
                width: band.length === 2 ? stop(low + band[1] - band[0]) : '2px',
              }}
            />
          )}
          <input
            type="range"
            aria-label={title}
            min={low}
            max={high}
            step={step}
            value={value ?? low}
            aria-valuetext={value == null ? 'Not entered' : String(value)}
            style={{ background }}
            onChange={e => {
              const n = e.target.valueAsNumber;
              if (Number.isFinite(n) && n >= low && n <= high)
                set(prev => ({ ...prev, [field]: n }));
            }}
          />
        </span>
        <output key={String(value)}>
          {value == null ? '—' : value.toFixed(field === 'gpa' ? 2 : 0)}
        </output>
      </span>
    </label>
  );
}
