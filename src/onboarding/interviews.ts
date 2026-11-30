import type { InterviewAnswers, InterviewQuestion } from "@/components/Interview";
import type { ActivityDetail } from "@/onboarding/types";

/**
 * The three questions that tell an admissions reader the most about one
 * activity: what the student personally did (role and ownership), what
 * changed because of them (measurable impact), and how deep the commitment
 * runs (time). Wording is tuned per category so it reads like a counselor.
 */
export function activityQuestions(category: string, name: string): InterviewQuestion[] {
  const role: Record<string, InterviewQuestion> = {
    clubs: { id: "role", ask: `What's your role in ${name}?`, options: ["Member", "Officer", "President", "I founded it"] },
    service: { id: "role", ask: `How are you involved with ${name}?`, options: ["Volunteer", "Regular volunteer", "I lead a team", "I started it"] },
    sports: { id: "role", ask: `Where do you play in ${name}?`, options: ["JV", "Varsity", "Varsity captain", "Club / travel team"] },
    arts: { id: "role", ask: `What do you do in ${name}?`, options: ["Perform / create", "Lead role or section leader", "I direct or run it", "Self-taught, on my own"] },
    academics: { id: "role", ask: `What's your part in ${name}?`, options: ["Participant", "Team member", "Team captain", "I started it"] },
    work: { id: "role", ask: `What did you do day-to-day at ${name}?`, options: ["Part-time job", "Internship", "Ran my own business", "Shift lead or trainer"] },
    research: { id: "role", ask: `What kind of research was ${name}?`, options: ["Lab with a professor", "Summer research program", "Independent project", "Class-based project"] },
  };
  const impact: Record<string, InterviewQuestion> = {
    clubs: { id: "impact", ask: `What's the biggest thing you made happen in ${name}?`, options: ["Won a competition", "Grew membership", "Ran a big event", "Still building it"] },
    service: { id: "impact", ask: `What changed because of your work with ${name}?`, options: ["Served 100+ people", "Raised money", "Started a new program", "Still early"] },
    sports: { id: "impact", ask: `What's your best result in ${name}?`, options: ["State level", "Regional / league honors", "Team MVP or award", "Still improving"] },
    arts: { id: "impact", ask: `Where has your work in ${name} been recognized?`, options: ["Award or competition", "Public show or performance", "Sold or commissioned work", "Not yet"] },
    academics: { id: "impact", ask: `What's your top result in ${name}?`, options: ["National qualifier", "State / regional award", "School-level award", "Competing this year"] },
    work: { id: "impact", ask: `What's one result you're proud of from ${name}?`, options: ["Got promoted", "Shipped a real project", "Helped pay family bills", "Learned a new skill"] },
    research: { id: "impact", ask: `What came out of ${name}?`, options: ["Published or submitted a paper", "Presented / won a fair", "Built a working result", "Still in progress"] },
  };
  const time: InterviewQuestion = {
    id: "time",
    ask: `How long have you been doing ${name}?`,
    options: ["Under a year", "1–2 years", "3+ years", "Since freshman year"],
  };
  return [role[category] ?? role.clubs, impact[category] ?? impact.clubs, time];
}

const STRONG = /state|national|publish|present|won|award|promot|founded|started|captain|president|100\+|raised|sold|commission/i;
const LEAD = /officer|president|captain|founded|started|lead|direct|run|trainer|ran my/i;

/** Turn the three answers into the stored detail so scoring keeps working. */
export function detailFromAnswers(answers: InterviewAnswers): ActivityDetail {
  const role = answers.role ?? "";
  const impact = answers.impact ?? "";
  const time = answers.time ?? "";
  const roleName = /found|started|ran my/i.test(role)
    ? "Founder"
    : /president/i.test(role)
      ? "President"
      : /captain/i.test(role)
        ? "Captain"
        : /officer/i.test(role)
          ? "Officer"
          : LEAD.test(role)
            ? "Lead"
            : /volunteer/i.test(role)
              ? "Volunteer"
              : "Member";
  const level = STRONG.test(impact) ? "Major Impact" : LEAD.test(role) ? "Leadership" : /still|not yet|early/i.test(impact) ? "Basic" : "Active";
  const years = /3\+|freshman/i.test(time) ? 3 : /1.?2/.test(time) ? 2 : /under/i.test(time) ? 0 : Number(time.match(/\d+/)?.[0] ?? 1);
  return {
    role: roleName,
    level,
    impact: `${role}. ${impact}.`.replace(/\.\./g, "."),
    unit: years === 0 ? "months" : "years",
    duration: years === 0 ? 6 : Math.min(6, Math.max(1, years)),
    stillInvolved: true,
    hours: level === "Major Impact" ? 8 : level === "Leadership" ? 6 : 4,
  };
}

/** Recommender interview: who, how well they know you, and the moment that proves it. */
export function recommenderQuestions(count: number): InterviewQuestion[] {
  const rows: InterviewQuestion[] = [
    { id: "count", ask: "How many recommenders are writing for you?", options: ["1", "2", "3", "Not sure yet"] },
  ];
  for (let index = 0; index < count; index += 1) {
    const which = count > 1 ? ` #${index + 1}` : "";
    rows.push(
      {
        id: `who${index}`,
        ask: `Who is recommender${which}, and what do they teach or supervise?`,
        options: ["Math teacher", "Science teacher", "English teacher", "Counselor", "Coach or boss"],
        placeholder: "e.g. Ms. Lee, AP Biology",
      },
      {
        id: `bond${index}`,
        ask: `How well does your recommender${which} know you?`,
        options: ["Had them 2+ years", "I'm one of their top students", "I lead something they run", "Just this year"],
      },
      {
        id: `moment${index}`,
        ask: `What's one moment your recommender${which} saw you at your best?`,
        options: ["I helped classmates catch up", "I stayed after to master it", "I led a project", "I turned a grade around"],
        placeholder: "Describe it in a sentence",
      },
    );
  }
  return rows;
}

export function recommenderCount(answers: InterviewAnswers): number {
  const raw = answers.count ?? "";
  const value = Number(raw.match(/\d/)?.[0] ?? 0);
  return value >= 1 && value <= 5 ? value : 0;
}

export function recsFromAnswers(answers: InterviewAnswers, count: number): string[] {
  return Array.from({ length: count }, (_, index) =>
    [answers[`who${index}`], answers[`bond${index}`], answers[`moment${index}`]].filter(Boolean).join(" — "),
  ).filter(Boolean);
}
