import { admissionChance, ADMISSION_LABEL } from "@/lib/admission";
import type { ChatPrompt } from "@/lib/counseling";
import { displayedScores } from "@/lib/scoring";
import { visibleActivities, visibleClasses } from "@/lib/update";
import { ACTIVITY_CATEGORIES } from "@/onboarding/data";
import type { ActivityCard, Profile } from "@/onboarding/types";

export type QuestyHistory = { role: "user" | "questy"; text: string; prompt?: ChatPrompt };

export type QuestyTurn = { text: string; prompt?: ChatPrompt; patch?: Partial<Profile> };

const EXPERIENCE = ["Good", "It's easy", "It's hard", "It's interesting", "I'm struggling"];

const GRADES = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F"];

type Course = { name: string; rigor: "AP" | "Honors" | "Regular"; grade: string; rank: number | null };

function gradeRank(raw: string): number | null {
  const token = raw.trim().toUpperCase().match(/A\+|A-|A|B\+|B-|B|C\+|C-|C|D\+|D-|D|F/);
  if (token) return GRADES.length - GRADES.indexOf(token[0]);
  const number = Number(raw);
  if (!Number.isFinite(number) || number <= 0) return null;
  if (number >= 97) return 13;
  if (number >= 93) return 12;
  if (number >= 90) return 11;
  if (number >= 87) return 10;
  if (number >= 83) return 9;
  if (number >= 80) return 8;
  if (number >= 77) return 7;
  if (number >= 73) return 6;
  if (number >= 70) return 5;
  if (number >= 60) return 3;
  return 1;
}

function coursesOf(profile: Profile): Course[] {
  return visibleClasses(profile)
    .filter((item) => item.name.trim())
    .map((item) => {
      const blob = `${item.name} ${item.rigor}`;
      const rigor = /ap|ib/i.test(blob) ? "AP" : /honor/i.test(blob) ? "Honors" : "Regular";
      const grade = (item.grade || item.entries[0]?.score || "").trim();
      return { name: item.name.trim(), rigor, grade, rank: gradeRank(grade) };
    });
}

function activitiesOf(profile: Profile): { title: string; detail: string }[] {
  const rows = visibleActivities(profile)
    .filter((item) => item.title.trim())
    .map((item) => ({ title: item.title.trim(), detail: [item.role, item.impact].filter(Boolean).join(", ") }));
  for (const [category, names] of Object.entries(profile.activities ?? {})) {
    for (const name of names ?? []) {
      if (name.trim() && !rows.some((row) => row.title.toLowerCase() === name.trim().toLowerCase())) {
        rows.push({ title: name.trim(), detail: category });
      }
    }
  }
  return rows;
}

export function isSmallTalk(text: string): boolean {
  const key = text.toLowerCase().replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
  return /^(hi|hey|hello|yo|sup|thanks|thank you|ok|okay|cool|lol|haha|huh|hows it going|how's it going|how are you|whats up|what's up|good morning|good night)$/.test(key);
}

export function questionCategory(text: string): ChatPrompt["category"] | null {
  const key = text.toLowerCase().replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
  if (isSmallTalk(text)) return null;
  if (/\b(club|clubs|sport|activity|activities|extracurricular|volunteer|internship|job)\b/.test(key)) return "Extracurriculars";
  if (/\b(honor|honors|ap|gpa|grade|grades|class|classes|schedule|rigor)\b/.test(key)) return "Academics";
  if (/\b(sat|act|psat|test score|testing)\b/.test(key)) return "Testing";
  if (/\bessay/.test(key)) return "Essays";
  if (/\b(recommendation|recommender|letter of rec)\b/.test(key)) return "Recommendations";
  if (/\b(scholarship|financial aid|fafsa|tuition|net cost)\b/.test(key)) return "Aid";
  if (/\b(dream school|college|chance|admission|major|apply)\b/.test(key)) return "Colleges";
  return null;
}

function prompt(category: string, question: string, options: string[]): ChatPrompt {
  return prompts(category, [{ question, options }]);
}

function prompts(category: string, items: { question: string; options: string[] }[]): ChatPrompt {
  const questions = items
    .map((item) => ({
      question: item.question.trim(),
      options: item.options.filter((option, index) => option.trim() && item.options.findIndex((other) => other.toLowerCase() === option.toLowerCase()) === index).slice(0, 6),
    }))
    .filter((item) => item.question && item.options.length >= 2)
    .slice(0, 4);
  const first = questions[0] ?? { question: "", options: [] };
  return { category, question: first.question, options: first.options, questions };
}

export function promptQuestions(prompt?: ChatPrompt): { question: string; options: string[] }[] {
  if (!prompt) return [];
  const questions = prompt.questions?.length ? prompt.questions : prompt.question ? [{ question: prompt.question, options: prompt.options }] : [];
  return questions.filter((item) => item.question && item.options.length >= 2 && !/which part|what should we work on|which topic/i.test(item.question)).slice(0, 4);
}

function otherActivities(owned: { title: string; detail?: string }[]): string[] {
  const have = owned.map((item) => `${item.title} ${item.detail ?? ""}`.toLowerCase()).join(" ");
  const missing = ACTIVITY_CATEGORIES.map((item) => item.label).filter((label) => {
    if (label === "Clubs" && /club/.test(have)) return false;
    return !have.includes(label.toLowerCase());
  });
  return missing.length ? missing : ["Stay with what I have"];
}

function namedCourse(text: string, rows: Course[]): Course | null {
  const key = text.toLowerCase();
  return rows.find((row) => key.includes(row.name.toLowerCase())) ?? null;
}

function mentionedSubject(text: string): string | null {
  const match = text.match(/\b(ap|honors|ib)\s+([a-z0-9]+(?:\s+[a-z0-9]+){0,3})/i);
  if (!match) return null;
  const stop = new Set(["or", "and", "class", "classes", "course", "courses", "if", "is", "are", "do", "should", "stay", "leave", "worse", "better", "than", "to", "in", "my", "the", "a", "an"]);
  const kept: string[] = [];
  for (const word of match[2].split(/\s+/)) {
    if (stop.has(word.toLowerCase())) break;
    kept.push(word);
  }
  if (!kept.length) return null;
  const prefix = /^(ap|ib)$/i.test(match[1]) ? match[1].toUpperCase() : "Honors";
  const subject = kept.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
  return `${prefix} ${subject}`;
}

function stayOrLeave(course: Course): string {
  const grade = course.grade || "saved";
  if (course.rank == null) {
    return `I can see ${course.name} on your schedule, but the grade is missing. Add that grade and I can tell you whether to stay.`;
  }
  if (course.rank >= gradeRank("B-")!) {
    return `With your ${grade} in ${course.name}, you should stay. A ${grade} in ${course.rigor} already shows you can handle the harder class, and colleges read that above an easier A.`;
  }
  return `With your ${grade} in ${course.name}, you should step back to Honors. A ${grade} in ${course.rigor} is the grade readers see first, and a stronger Honors grade is the better trade.`;
}

function academicsTurn(profile: Profile, text: string): QuestyTurn {
  const rows = coursesOf(profile);
  const named = namedCourse(text, rows);
  const focus = named ?? rows.filter((row) => row.rigor === "AP").sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99))[0] ?? rows.find((row) => row.rigor === "Honors");
  const specific = Boolean(named) || /\b(honor|ap|rigor|worse|better)\b/i.test(text);
  if (specific && focus?.grade) return { text: stayOrLeave(focus) };
  if (rows.length && rows.every((row) => row.grade)) {
    const listed = rows.map((row) => `${row.grade} in ${row.name}`).slice(0, 3).join(", ");
    return { text: `Your schedule already has ${listed}. Stay in a harder class when that grade is a B or better, and step back when it is a C or lower.` };
  }
  const subject = mentionedSubject(text) || focus?.name;
  const gradeOptions = subject ? ["A", "B", "C", "D or lower", "No grade yet"] : ["Mostly A's", "Mostly B's", "Mostly C's or lower", "No grades yet"];
  return {
    text: subject
      ? `I can tell you whether to stay in ${subject} after these answers. How the class feels and the grade both change the call.`
      : "I can tell you whether to stay in the harder classes after these answers. How they feel and the grades both change the call.",
    prompt: prompts("Academics", [
      { question: subject ? `How do you like ${subject}?` : "How are the harder classes going?", options: EXPERIENCE },
      { question: subject ? `What grade do you have in ${subject}?` : "What grades are in the harder classes?", options: gradeOptions },
    ]),
  };
}

function academicsAnswer(choice: string, profile: Profile): QuestyTurn {
  const key = choice.toLowerCase();
  if (/\b(good|easy|interesting)\b/.test(key)) {
    return { text: "Stay with the harder class. Good, easy, or interesting means the rigor is already working, and dropping it would throw that away." };
  }
  if (/\b(hard|struggling)\b/.test(key)) {
    return { text: "If it is hard and the grade is under a B, step that class back to Honors. If you can still hold a B, stay and fix the one part that is hard." };
  }
  const rows = coursesOf(profile);
  const match = rows.find((row) => choice.toLowerCase().includes(row.name.toLowerCase()));
  if (match) return academicsTurn(profile, match.name);
  if (/mostly a/.test(choice.toLowerCase())) {
    return {
      text: "Stay with the harder classes. Mostly A's means the AP load is already working, and dropping to Honors would throw away rigor you are handling.",
      prompt: prompt("Academics", "What do you want to do with that load?", ["Keep the AP classes", "I'll add my schedule"]),
    };
  }
  if (/mostly b/.test(choice.toLowerCase())) {
    return {
      text: "Stay. Mostly B's in AP is the useful line. Step one class back only if a single grade is sliding toward a C.",
      prompt: prompt("Academics", "What should we do next?", ["Keep the AP classes", "Drop the hardest one"]),
    };
  }
  if (/mostly c|drop the hardest/.test(choice.toLowerCase())) {
    return {
      text: "Step the weakest AP class back to Honors. A C in AP is the grade colleges notice, and an A or B in Honors is the stronger result.",
      prompt: prompt("Academics", "Which move fits the class that is slipping?", ["Drop the hardest one", "Keep the AP classes"]),
    };
  }
  if (/keep the ap/.test(choice.toLowerCase())) {
    return {
      text: "Keep the AP classes. The grade you described is still in the range colleges can read as rigor, so dropping now would waste a load you are already carrying.",
      prompt: prompt("Academics", "What do you want to check next?", ["I'll add my schedule", "Mostly A's", "Mostly B's"]),
    };
  }
  return {
    text: "Add each class and its grade in Metrics, then ask me again. I will use that grade to say whether you should stay or step back.",
    prompt: prompt("Academics", "Once the grades are in, where do they sit?", ["Mostly A's", "Mostly B's", "Mostly C's or lower"]),
  };
}

function extracurricularTurn(profile: Profile): QuestyTurn {
  const rows = activitiesOf(profile);
  const clubs = rows.filter((row) => /club/i.test(`${row.title} ${row.detail}`));
  const major = profile.major?.trim();
  if (!rows.length) {
    return {
      text: "I do not see clubs or other activities on your profile yet. I need both answers before I tell you whether a club is worth adding.",
      prompt: prompts("Extracurriculars", [
        { question: "What are you doing instead of clubs?", options: ["A sport", "A job", "Family responsibilities", "Community service", "I have not started yet"] },
        { question: "How many hours a week could you give a club?", options: ["Under 2 hours", "2–5 hours", "More than 5 hours"] },
      ]),
    };
  }
  const names = rows.map((row) => row.title).slice(0, 3).join(", ");
  const lead = rows.find((row) => row.detail) ?? rows[0];
  const because = lead.detail ? ` You can already point to ${lead.title}${lead.detail ? ` (${lead.detail})` : ""}.` : "";
  const clubLine = clubs.length
    ? `You already have ${names}. Stay with ${lead.title} unless a new club connects to ${major || "your major"} and you can lead it.`
    : `You have ${names}, and no club yet. Join a club only if it connects to ${major || "your major"}.${because}`;
  return { text: clubLine };
}

function extracurricularAnswer(choice: string, profile: Profile): QuestyTurn {
  const key = choice.toLowerCase();
  const major = profile.major?.trim() || "your major";
  const rows = activitiesOf(profile);
  const owned = rows.find((row) => key.includes(row.title.toLowerCase()));
  if (key === "stay with what i have" || owned) {
    const name = owned?.title || rows[0]?.title || "what you already do";
    return {
      text: `Stay with ${name}. Depth beats adding another activity you will not have time to lead. Put one result from it on your activity list this week.`,
      prompt: prompt("Extracurriculars", "Which other extracurricular should we compare it with?", otherActivities(rows)),
    };
  }
  if (key.includes("not started")) {
    return {
      text: "Start one thing you can still be doing next semester. A club, a sport, or a job is enough. Pick the one that fits your week, then stay with it.",
      prompt: prompt("Extracurriculars", "Which one can you start this month?", ["Clubs", "Sports", "Work", "Community service"]),
    };
  }
  const advice =
    key.includes("job") || key === "work"
      ? `A job counts. Keep it if you can name the hours and what you were trusted to do. Add a club on top only when it connects to ${major}.`
      : key.includes("sport")
        ? "A sport is enough for this part of the application when you can name the role and the season. You do not also need a club unless the season is over and the hours disappeared."
        : key.includes("family")
          ? "Family responsibilities count when you name who you help and how many hours a week. That is as readable as a club if the description is specific."
          : key.includes("service") || key.includes("community")
            ? "Community service helps when you stay with one organization and name who it helped. A stack of one-day events is weaker than that."
            : `${choice} is worth doing if you will still be in it next semester and can name a result. Connect it to ${major} when you write it up.`;
  const patch = rememberActivity(profile, choice === "A job" ? "Work" : choice === "A sport" ? "Sports" : choice);
  return {
    text: advice,
    prompt: prompt("Extracurriculars", "Which other extracurricular are you considering?", otherActivities([...rows, { title: choice }])),
    patch,
  };
}

function rememberActivity(profile: Profile, name: string): Partial<Profile> | undefined {
  const title = name.trim();
  if (!title || /not started|stay with/i.test(title)) return undefined;
  if (activitiesOf(profile).some((row) => row.title.toLowerCase() === title.toLowerCase())) return undefined;
  const cards = profile.activityCards.map((card) => ({ ...card }));
  const blank = cards.findIndex((card) => !card.name.trim());
  const next: ActivityCard = { name: title, role: "", impact: "", duration: "", unit: "years" };
  if (blank >= 0) cards[blank] = next;
  else cards.push(next);
  const category = ACTIVITY_CATEGORIES.find((item) => item.label.toLowerCase() === title.toLowerCase())?.id;
  const categories = category && !profile.categories.includes(category) ? [...profile.categories, category] : profile.categories;
  return { activityCards: cards, categories };
}

function testingTurn(profile: Profile): QuestyTurn {
  const sat = Number(profile.sat);
  const act = Number(profile.act);
  const school = profile.dreamSchoolRecords[0];
  if (Number.isFinite(sat) && sat >= 400) {
    const target = school?.averageSat ? ` ${school.name} publishes an average around ${school.averageSat}, so the gap from your ${sat} is the number to close.` : "";
    return { text: `Your SAT is ${sat}.${target} Use that score before you add another test.` };
  }
  if (Number.isFinite(act) && act >= 1 && act <= 36) {
    return { text: `Your ACT is ${act}. Colleges that accept both tests can read that beside an SAT, so you do not need both unless this score is still short of ${school?.name || "your dream school"}.` };
  }
  return {
    text: "I do not have an SAT or ACT yet. I need the test and the timing before I tell you what to do next.",
    prompt: prompts("Testing", [
      { question: "Which test should we use?", options: ["I have an SAT", "I have an ACT", "I have not tested yet"] },
      { question: "When is the next test?", options: ["This month", "In a few months", "I have not picked a date"] },
    ]),
  };
}

function testingAnswer(choice: string): QuestyTurn {
  const key = choice.toLowerCase();
  if (key.includes("not tested")) {
    return {
      text: "Take one official practice test this month, SAT or ACT, and send me the score. One real number is more useful than guessing which test matters.",
      prompt: prompt("Testing", "Which practice test will you take?", ["SAT practice", "ACT practice"]),
    };
  }
  if (key.includes("higher")) {
    return {
      text: "A higher score helps only if it moves you toward the range your dream school publishes. Drill the section you miss most, then test again once, not every weekend.",
      prompt: prompt("Testing", "Which section needs the work?", ["Reading and writing", "Math"]),
    };
  }
  return {
    text: "Keep the score you already have and put the next study block on the weaker section. Adding a second test helps only when the first score is still short of the school.",
    prompt: prompt("Testing", "Where should the next study block go?", ["Reading and writing", "Math"]),
  };
}

function collegeTurn(profile: Profile): QuestyTurn {
  const school = profile.dreamSchoolRecords[0];
  const major = profile.major?.trim();
  if (!school) {
    return {
      text: `Add a dream school and I will use its published rate with your Student OVR.${major ? ` Your major is ${major}, so the list should fit that.` : ""}`,
      prompt: prompt("Colleges", "What should we set first?", ["I will add a dream school", major ? `Keep ${major}` : "I need a major"]),
    };
  }
  const chance = admissionChance(school.acceptancePercent, displayedScores(profile).overall);
  const estimate = chance == null ? `${school.name} has no published rate saved, so I will not invent a percent.` : `Your model estimate for ${school.name} is ${chance}%. ${ADMISSION_LABEL}.`;
  return { text: `${estimate}${major ? ` Aim the essay and activities at ${major}.` : " Add a major so the activities have a point."}` };
}

function essayTurn(profile: Profile): QuestyTurn {
  const topic = profile.metrics?.essayTopic?.trim();
  if (topic) {
    return { text: `Your essay topic is “${topic}.” Keep it if the story is a scene from your life. Grades still decide whether you are in range, and the essay does not replace them.` };
  }
  return {
    text: "I do not have an essay topic from you yet. A topic only helps when it is a real scene, and it still does not replace your grades.",
    prompt: prompt("Essays", "What is the essay actually about?", ["A sport or team", "A family moment", "Something I built", "A setback"]),
  };
}

function essayAnswer(choice: string): QuestyTurn {
  return {
    text: `Use “${choice}” as the scene, not the slogan. Write the first six words from inside that moment, then one person who was there.`,
    prompt: prompt("Essays", "Which piece will you draft tonight?", ["The opening scene", "Who else is in it", "What changed"]),
  };
}

function recommendationTurn(profile: Profile): QuestyTurn {
  const letters = profile.letters.filter((letter) => letter.name.trim());
  if (letters.length) {
    return { text: `You already have ${letters.map((letter) => letter.name).slice(0, 2).join(" and ")}. Ask teachers who have seen your work, and stop once the school’s limit is filled. A specific letter beats an extra one.` };
  }
  return {
    text: "I do not see a recommender yet. Ask two teachers who taught you in class and can name a piece of work, then one more only if a school allows it.",
    prompt: prompt("Recommendations", "Who will you ask first?", ["A core-class teacher", "An activity advisor", "I have not asked yet"]),
  };
}

function aidTurn(profile: Profile): QuestyTurn {
  const income = profile.income?.trim();
  if (income) {
    return { text: `Your saved income band is ${income}. File the FAFSA with that figure, then look at grants before loans. A scholarship match still depends on the activities and grades you can name.` };
  }
  return {
    text: "I do not have an income band yet. Aid starts with the FAFSA, and a grant is more useful than a loan of the same size.",
    prompt: prompt("Aid", "Have you filed the FAFSA?", ["Yes", "Not yet", "I don't know"]),
  };
}

function planningTurn(profile: Profile, text: string): QuestyTurn {
  const grade = profile.grade?.trim();
  return {
    text: `${grade ? `You are a ${grade}. ` : ""}Start the piece a reader will actually open: grades, one test score, and one activity you can explain. Ask me about the one that is weakest.`,
    prompt: prompt("Planning", "Which part should we work on?", ["Academics", "Testing", "Extracurriculars", "Essays"]),
  };
}

function answerTurn(category: string, choice: string, profile: Profile): QuestyTurn {
  if (category === "Academics") return academicsAnswer(choice, profile);
  if (category === "Extracurriculars") return extracurricularAnswer(choice, profile);
  if (category === "Testing") return testingAnswer(choice);
  if (category === "Essays") return essayAnswer(choice);
  if (category === "Recommendations") {
    return {
      text: choice.toLowerCase().includes("enough")
        ? "Stop asking. Extra letters past the school’s limit do not raise the application."
        : `Ask ${choice.toLowerCase()} this week. Give them one class or activity and one result so the letter is specific.`,
      prompt: prompt("Recommendations", "What will you hand them?", ["A graded paper", "A project", "I have enough letters"]),
    };
  }
  if (category === "Aid") {
    return {
      text: `${choice} is the next step. Finish that before you compare schools on price, and keep grants ahead of loans.`,
      prompt: prompt("Aid", "What is still open after that?", ["File the FAFSA", "Find scholarships", "Compare net cost"].filter((item) => item !== choice)),
    };
  }
  if (category === "Colleges") {
    if (choice === "Grades") return academicsTurn(profile, "grades");
    if (choice === "Testing") return testingTurn(profile);
    if (choice === "Activities") return extracurricularTurn(profile);
    return collegeTurn(profile);
  }
  if (choice === "Academics") return academicsTurn(profile, "grades");
  if (choice === "Testing") return testingTurn(profile);
  if (choice === "Extracurriculars") return extracurricularTurn(profile);
  if (choice === "Essays") return essayTurn(profile);
  return planningTurn(profile, choice);
}

export function specificPrompt(prompt?: ChatPrompt): ChatPrompt | undefined {
  const questions = promptQuestions(prompt);
  if (!prompt || !questions.length) return undefined;
  return { category: prompt.category, question: questions[0].question, options: questions[0].options, questions };
}

function pickedOption(text: string, options: string[]): string | null {
  const ranked = [...options].sort((a, b) => b.length - a.length);
  return ranked.find((option) => new RegExp(`(^|[^a-z0-9])${option.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(text.toLowerCase())) ?? null;
}

function academicsFromAnswers(subject: string, feeling: string, grade: string): string {
  const hard = /\b(hard|struggling)\b/i.test(feeling);
  const rank = /no grade|no grades/i.test(grade) ? null : gradeRank(grade);
  if (rank == null) {
    return hard
      ? `${subject} feels hard and there is no grade yet. Wait for one graded assignment. If that grade is under a B, step back to Honors.`
      : `${subject} feels manageable. Stay, and use the grade from the next test before you change the schedule.`;
  }
  if (rank >= gradeRank("B-")!) {
    return hard
      ? `With your ${grade} in ${subject}, stay. It is hard, and the grade is still in range, so fix the one part that is hard.`
      : `With your ${grade} in ${subject}, stay. That grade already shows you can handle the class.`;
  }
  return `With your ${grade} in ${subject}, step back to Honors. The grade is under a B, and that is what a reader sees first.`;
}

export function questyTurn(profile: Profile, text: string, history: QuestyHistory[] = []): QuestyTurn {
  const previous = [...history].reverse().find((message) => message.role === "questy" && message.prompt);
  const choice = text.trim();
  const asked = promptQuestions(previous?.prompt);
  if (asked.length && asked.some((item) => item.options.some((option) => option.toLowerCase() === choice.toLowerCase()))) {
    const turn = answerTurn(previous?.prompt?.category ?? "", choice, profile);
    return { text: turn.text, patch: turn.patch };
  }
  if (asked.length) {
    const picks = asked.map((item) => {
      const answer = pickedOption(choice, item.options);
      return answer ? { question: item.question, answer } : null;
    });
    if (picks.every((item): item is { question: string; answer: string } => item != null)) {
      if ((previous?.prompt?.category ?? "") === "Academics") {
        const feeling = picks.find((item) => /like|going|feel/i.test(item.question))?.answer ?? picks[0].answer;
        const grade = picks.find((item) => /grade/i.test(item.question))?.answer ?? "";
        const subject = (picks.find((item) => /like /i.test(item.question))?.question ?? "that class").replace(/^how do you like /i, "").replace(/\?$/, "");
        return { text: academicsFromAnswers(subject, feeling, grade) };
      }
      const turn = answerTurn(previous?.prompt?.category ?? "", picks[0].answer, profile);
      const rest = picks.slice(1).map((item) => item.answer).join(", ");
      return { text: rest ? `${turn.text} That also fits ${rest}.` : turn.text, patch: turn.patch };
    }
  }
  const category = questionCategory(text);
  if (!category) return { text: "I'm here. Tell me what is going on, and I will stay with that." };
  if (category === "Academics") return academicsTurn(profile, text);
  if (category === "Extracurriculars") return extracurricularTurn(profile);
  if (category === "Testing") return testingTurn(profile);
  if (category === "Essays") return essayTurn(profile);
  if (category === "Recommendations") return recommendationTurn(profile);
  if (category === "Aid") return aidTurn(profile);
  if (category === "Colleges") return collegeTurn(profile);
  return planningTurn(profile, text);
}
