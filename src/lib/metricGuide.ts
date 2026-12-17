import { AP_COURSES } from '@/onboarding/apCatalog';
import type { Profile } from '@/onboarding/types';
import { metricsOf, visibleClasses } from './update';
import { patchFor } from './metricsEntry';
import {
  numberError,
  validateMetricsDraft,
  type MetricDraft as Draft,
  type MetricSection as Section,
} from './metricsValidation';

export type Prompt = {
  key: string;
  label: string;
  ask: string;
  options?: string[];
  kind?: string;
  optional?: boolean;
};
const f = (
  key: string,
  label: string,
  ask: string,
  options?: string[],
  kind = 'text',
  optional = false
): Prompt => ({ key, label, ask, options, kind, optional });
const num = (key: string, label: string, ask: string) => f(key, label, ask, undefined, 'number');
const list = (key: string, label: string, ask: string) => f(key, label, ask, undefined, 'textarea');
export function prompts(section: Section, id: string, d: Draft): Prompt[][] {
  if (section === 'Academics' && id === 'gpa')
    return [
      [
        num('gpa', 'Unweighted GPA', 'What is your unweighted GPA on a 4.0 scale?'),
        f('weight', 'Weighted GPA offered?', 'Does your school report a weighted GPA?', [
          'Yes',
          'No',
        ]),
      ],
      ...(d.weight === 'Yes'
        ? [
            [
              num('weighted', 'Weighted GPA', 'What weighted GPA appears on your transcript?'),
              f('weightedScale', 'Weighted scale', 'Which scale does your school use?', [
                '4',
                '5',
                '6',
                '100',
              ]),
            ],
          ]
        : []),
      [
        num('ap', 'AP courses', 'How many AP courses have you taken, including current classes?'),
        num('honors', 'Honors', 'How many honors courses have you taken?'),
        num('ib', 'IB courses', 'How many IB courses have you taken?'),
        num('dual', 'Dual enrollment', 'How many dual enrollment courses have you taken?'),
      ],
      [
        f('trend', 'Grade trend', 'How have your grades changed?', [
          'Improving',
          'Consistent',
          'Declining',
          'First term',
        ]),
        f('rank', 'Class rank', 'What is your rank? Enter a rank like 12/300 or “Unranked”.'),
      ],
      [
        f(
          'awards',
          'Academic honors (optional)',
          'Which honors or awards have you earned?',
          undefined,
          'text',
          true
        ),
      ],
    ];
  if (section === 'Academics')
    return [
      [
        f('rigor', 'Course level', 'Which level is this class?', ['Regular', 'Honors', 'AP']),
        f('schoolYear', 'School year', 'When did you take this class?', [
          'Freshman',
          'Sophomore',
          'Junior',
          'Senior',
        ]),
      ],
      [
        f(
          'name',
          d.rigor === 'AP' ? 'AP class' : 'Course name',
          'Which course did you take?',
          d.rigor === 'AP'
            ? Array.from(new Set([...AP_COURSES.map(c => c.name), d.name].filter(Boolean)))
            : undefined
        ),
      ],
      [
        f('grade', 'Grade', 'What grade did you earn?', [
          'In progress',
          'A+',
          'A',
          'A-',
          'B+',
          'B',
          'B-',
          'C+',
          'C',
          'C-',
          'D+',
          'D',
          'D-',
          'F',
        ]),
        f('teacher', 'Teacher (optional)', 'Who taught this course?', undefined, 'text', true),
      ],
      ...(d.rigor === 'AP'
        ? [
            [
              f(
                'exam',
                'AP exam',
                'What is the exam status for ' + (d.name || 'this course') + '?',
                ['Score received', 'Scheduled', 'Awaiting score', 'Not taking']
              ),
            ],
            ...(d.exam === 'Score received'
              ? [
                  [
                    f(
                      'examScore',
                      'AP exam score',
                      'What score did you earn on the ' + d.name + ' exam?',
                      ['1', '2', '3', '4', '5']
                    ),
                  ],
                ]
              : []),
          ]
        : []),
    ];
  if (section === 'Testing')
    return [
      [
        f('test', 'Exam', 'Which exam did you take?', ['SAT', 'ACT']),
        f('source', 'Score type', 'Was this an official test or a practice exam?', [
          'Official',
          'Practice',
        ]),
        f('date', 'Test date', 'When did you sit for this exam?', undefined, 'date'),
      ],
      [
        num(
          'score',
          d.test === 'ACT' ? 'Composite score' : 'Total score',
          'What score did you receive?'
        ),
        num('goal', 'Target score', 'What score are you aiming for?'),
      ],
      [
        ...(d.test === 'SAT'
          ? [
              f(
                'reading',
                'Reading & Writing (optional)',
                'Reading & Writing',
                undefined,
                'number',
                true
              ),
              f('math', 'Math (optional)', 'Math', undefined, 'number', true),
            ]
          : []),
        f('plan', 'Next step', 'What is your testing plan?', [
          'Retake this exam',
          'Try another exam',
          'Submit existing score',
          'Decide later',
        ]),
      ],
      ...(d.plan === 'Retake this exam'
        ? [
            [
              f('next', 'Next test date', 'When is your next test?', undefined, 'date'),
              num('study', 'Study hours / week', 'How many hours can you practice each week?'),
            ],
          ]
        : []),
      [
        f(
          'focus',
          'Practice focus',
          'Which skill would you most like to improve?',
          d.test === 'ACT'
            ? ['English', 'Math', 'Reading', 'Science', 'Timing']
            : ['Reading and writing', 'Math', 'Timing', 'No further practice']
        ),
      ],
    ];
  if (section === 'Activities')
    return [
      [
        f('title', 'Activity name', 'What activity do you participate in?'),
        f('category', 'Category', 'Where does it fit?', [
          'STEM',
          'Service',
          'Sports',
          'Arts',
          'Work',
          'Family',
          'Club',
          'Other',
        ]),
      ],
      [
        f('role', 'Role', 'What is your role?'),
        f('year', 'Grades', 'Which grades did you participate in?'),
      ],
      [
        num('hours', 'Hours / week', 'How many hours do you spend each week?'),
        num('weeks', 'Weeks / year', 'How many weeks per year?'),
        num('duration', 'Years', 'How many years have you participated?'),
      ],
      [
        list('what', 'Responsibilities', 'What did you personally do?'),
        list('impact', 'Impact', 'What changed because of your work? Include numbers if useful.'),
      ],
    ];
  if (section === 'Essays')
    return [
      [
        f('title', 'Essay title', 'What title will help you find this essay?'),
        f('application', 'Application', 'Where are you submitting it?', [
          'Common App',
          'Coalition',
          'School application',
          'Scholarship',
          'Other',
        ]),
      ],
      [
        f('topic', 'Topic', 'What experience do you want the reader to remember?'),
        f('stage', 'Draft stage', 'How far along are you?', [
          'Outline',
          'First draft',
          'Revising',
          'Final',
        ]),
      ],
      [list('body', 'Writing draft', 'Paste or write your draft here.')],
      [
        f('deadline', 'Review deadline', 'When should the review be finished?', undefined, 'date'),
        f('reviewer', 'Reviewer', 'Who will review it? Enter “Self” if working independently.'),
      ],
    ];
  return [
    [
      f('name', 'Letter of rec · name', 'Who is writing your letter of recommendation?'),
      f('relationship', 'Relationship', 'How do you know this person?'),
    ],
    [
      f('course', 'Course or context', 'Where did you work together?'),
      num('years', 'Years known', 'How many years have they known you?'),
    ],
    [
      list(
        'did',
        'Shared experience',
        'What did you accomplish together that they could describe?'
      ),
    ],
    [
      f('status', 'Request status', 'Where does this request stand?', [
        'Requested',
        'Received',
        'Complete',
      ]),
      f('due', 'Due date', 'When is the letter due?', undefined, 'date'),
    ],
    [
      f('materials', 'Materials shared', 'What have you shared with them?', [
        'Résumé',
        'Project examples',
        'Both',
        'Nothing yet',
      ]),
      ...(d.status === 'Requested'
        ? [f('follow', 'Follow-up date', 'When will you check in?', undefined, 'date')]
        : []),
    ],
  ];
}
export function detailKey(section: Section, id: string) {
  return section + ':' + id;
}
export function extra(p: Profile, s: Section, id: string): Draft {
  const details = metricsOf(p).details?.[detailKey(s, id)] ?? {};
  if (s === 'Academics' && id !== 'gpa') {
    const course = visibleClasses(p).find(c => c.id === id);
    if (course?.rigor === 'AP') return { ...details, ...examFields(p, course.name) };
  }
  if (id !== 'gpa') return s === 'Testing' ? { source: 'Official', ...details } : { ...details };
  const classes = visibleClasses(p);
  const count = (n: number, key: string, level?: string) => {
    const value = Math.max(n || 0, level ? classes.filter(c => c.rigor === level).length : 0);
    return value || (details[key] !== undefined && details[key] !== '') ? String(value) : '';
  };
  return {
    ...details,
    type: 'unweighted',
    scale: '4',
    gpa: p.gpaUnweighted,
    weight: p.gpaWeighted ? 'Yes' : details.weight || '',
    weighted: p.gpaWeighted,
    weightedScale: String(p.gpaWeightedScale ?? 5),
    rank: p.classRank,
    ap: count(p.apCourseCount, 'ap', 'AP'),
    honors: count(p.honorsCourseCount, 'honors', 'Honors'),
    ib: count(p.ibCourseCount, 'ib'),
    dual: count(p.dualCourseCount, 'dual'),
  };
}
export function examFields(p: Profile, name: string): Draft {
  const e = p.apTests.find(t => t.name === name);
  if (!e) return {};
  if (e.score) return { exam: 'Score received', examScore: e.score };
  return { exam: e.status === 'taking' ? 'Scheduled' : 'Awaiting score' };
}
export function issueFor(s: Section, id: string, d: Draft) {
  if (
    s === 'Academics' &&
    d.rigor === 'AP' &&
    d.exam === 'Score received' &&
    !/^[1-5]$/.test(d.examScore || '')
  )
    return 'Select an AP exam score from 1 to 5.';
  if (s === 'Testing' && d.test === 'SAT') {
    for (const k of ['reading', 'math'])
      if (d[k]) {
        const error = numberError(d[k], 'SAT section', 200, 800, { multiple: 10 });
        if (error) return error;
      }
    if (d.math && d.reading && Number(d.math) + Number(d.reading) !== Number(d.score))
      return 'SAT sections must add up to your total.';
  }
  for (const field of prompts(s, id, d).flat()) {
    const v = d[field.key]?.trim();
    if (!v) continue;
    if (['reading', 'math'].includes(field.key)) continue;
    if (field.kind === 'number') {
      const score = ['goal', 'score'].includes(field.key);
      const max = score
        ? d.test === 'SAT'
          ? 1600
          : 36
        : field.key === 'weighted'
          ? Number(d.weightedScale)
          : field.key === 'gpa'
            ? 4
            : field.key === 'weeks'
              ? 52
              : ['hours', 'study'].includes(field.key)
                ? 168
                : 100;
      const err = numberError(v, field.label, score ? (d.test === 'SAT' ? 400 : 1) : 0, max, {
        integer: score || ['ap', 'ib', 'honors', 'dual', 'weeks'].includes(field.key),
        multiple: score && d.test === 'SAT' ? 10 : undefined,
        decimals: 2,
      });
      if (err) return err;
    }
  }
  if (id === 'gpa' && d.weight === 'Yes' && !d.weighted) return 'Enter your weighted GPA.';
  if (s === 'Rec Letters' && d.status === 'Requested' && d.follow && d.due && d.follow > d.due)
    return 'Choose a follow-up on or before the due date.';
  return validateMetricsDraft(s, id, { ...d, grade: d.grade === 'In progress' ? '' : d.grade });
}
export function buildPatch(p: Profile, s: Section, id: string, d: Draft) {
  const patch = patchFor(p, s, id, { ...d, grade: d.grade === 'In progress' ? '' : d.grade });
  const metrics = patch.metrics ?? metricsOf(p);
  const base = [
    'name',
    'schoolYear',
    'teacher',
    'rigor',
    'grade',
    'title',
    'body',
    'score',
    'test',
    'role',
    'year',
    'what',
    'hours',
    'impact',
    'did',
    'relationship',
    'status',
    'gpa',
    'rank',
    'weighted',
    'weightedScale',
  ];
  const details = Object.fromEntries(
    prompts(s, id, d)
      .flat()
      .filter(f => !base.includes(f.key))
      .map(f => [f.key, d[f.key] || ''])
  );
  if (s === 'Academics' && id !== 'gpa' && d.grade === 'In progress') details.grade = 'In progress';
  patch.metrics = { ...metrics, details: { ...metrics.details, [detailKey(s, id)]: details } };
  if (id === 'gpa')
    Object.assign(patch, {
      gpaWeighted: d.weight === 'No' ? '' : d.weighted,
      gpaWeightedScale: Number(d.weightedScale),
      classRank: d.rank,
      apCourseCount: d.ap ? Number(d.ap) : p.apCourseCount,
      honorsCourseCount: d.honors ? Number(d.honors) : p.honorsCourseCount,
      ibCourseCount: d.ib ? Number(d.ib) : p.ibCourseCount,
      dualCourseCount: d.dual ? Number(d.dual) : p.dualCourseCount,
    });
  if (s === 'Academics' && id !== 'gpa')
    patch.honorsCourseCount = Math.max(
      p.honorsCourseCount,
      metrics.classes.filter(c => c.rigor === 'Honors').length
    );
  if (s === 'Academics' && d.rigor === 'AP' && d.exam) {
    const exams = p.apTests.filter(e => e.name !== d.name);
    if (d.exam !== 'Not taking')
      exams.push({
        name: d.name,
        score: d.exam === 'Score received' ? d.examScore : '',
        status:
          d.exam === 'Score received' ? 'completed' : d.exam === 'Scheduled' ? 'taking' : 'pending',
      });
    patch.apTests = exams;
  }
  return patch;
}

// Group by field key so conditional questions stay with their parent.
const topics: Record<Section, [string, string[]][]> = {
  Academics: [
    ['GPA & grading scale', ['gpa', 'weight', 'weighted', 'weightedScale']],
    ['Course load', ['ap', 'honors', 'ib', 'dual']],
    ['Grades & class rank', ['trend', 'rank']],
    ['Academic honors', ['awards']],
    ['Course details', ['rigor', 'name']],
    ['Year & grade', ['schoolYear', 'grade', 'teacher']],
    ['AP exam', ['exam', 'examScore']],
  ],
  Testing: [
    ['Test details', ['test', 'source', 'date']],
    ['Scores & goals', ['score', 'goal', 'reading', 'math']],
    ['Practice plan', ['plan', 'next', 'study', 'focus']],
  ],
  Activities: [
    ['Activity & role', ['title', 'category', 'role']],
    ['Time commitment', ['year', 'hours', 'weeks', 'duration']],
    ['Contribution & impact', ['what', 'impact']],
  ],
  Essays: [
    ['Essay details', ['title', 'application', 'topic']],
    ['Writing', ['stage', 'body']],
    ['Feedback & deadlines', ['reviewer', 'deadline']],
  ],
  'Rec Letters': [
    ['Recommender', ['name', 'relationship']],
    ['Experience together', ['course', 'years', 'did']],
    ['Request & deadlines', ['status', 'due', 'materials', 'follow']],
  ],
};
export function guideTopics(section: Section, id: string, d: Draft) {
  const fields = prompts(section, id, d).flat();
  return topics[section]
    .map(([title, keys]) => {
      const questions = fields.filter(f => keys.includes(f.key));
      const needed = questions.filter(f => !f.optional);
      const remaining = needed.filter(f => !d[f.key]?.trim());
      return { title, questions, remaining, total: needed.length };
    })
    .filter(t => t.questions.length);
}
