# Questy iOS sync prompt

Paste everything below the line into the StudentQuest iOS project. Implement it in Swift so Counseling Questy matches the website. Return with 0 build errors.

---

Update StudentQuest Counseling Questy so chat, choice cards, and feature takeover match the website behavior shipped tonight. Keep the existing admission formula, Discover ranking, Early Decision, weekly check-in, and scoring weights. Do not invent admit percents. A percent is allowed only when it comes from the admission engine, and it stays labeled "Model estimate, not a guaranteed result".

Work in these files:

- `QuestyCounselingChat.buildSystemPrompt` in `@questycounselingchat.swift`
- `QuestyCounselingAgentExecutor.inferFeature` and `inferStepsFromUserMessage` in `@questycounselingagent.swift`
- `QuestyFollowUpPlanner` and `QuestyFollowUpCard` in `QuestyStudentEvidence.swift`
- The send path in `CounselingQuestyChat.swift` around the follow-up card and `preflightCounselingAgentSteps`
- `QuestyCounselingUIDriver` and `QuestyCounselingCollegeResolver` for filling Compare and Odds
- `CollegeComparisonCatalog` aliases so short names resolve to the right campus

## 1. Real conversation

Greetings and ordinary chat get a real reply. They do not open a choice card and they do not open a Counseling feature.

Treat these as small talk after stripping punctuation and keeping apostrophes: hi, hey, hello, yo, sup, thanks, thank you, ok, okay, cool, lol, haha, huh, how's it going, how are you, what's up, good morning, good night.

"Hi", "how are you", "what is 2+2", and "does Miami have a good business program" stay in the conversation. Answer what the student said. Do not tell them to ask about a class, a test, a club, or a school unless they brought that up.

Remove any canned line that says the agent is good and then tells the student to ask about a class. If the model fails, the local line is: "I'm here. Tell me what is going on, and I will stay with that."

## 2. Choice cards only when a fact is missing

A choice card appears only after the message has evidence of a topic. Evidence is a named class, grade, AP or Honors, SAT or ACT, club, sport, job, essay, recommender, scholarship, or college.

If the profile or the chat already has the fact, answer from it and set the card to nil. A saved B in AP Biology is enough to say stay. A saved C or lower is enough to say step back to Honors. Do not ask which class when the class is already named and the grade is saved.

Before a recommendation, list every fact that would change the answer. Drop facts already in the profile or already answered in this chat. If any remain, ask all of them in this turn. One question is enough only when one fact is missing. Two or more missing facts means the card contains every question. Do not save a needed question for a later turn.

Each question names the class, activity, test, or school when it is known. Options are answers to that question. Options are never a list of topics, never "Which class are you deciding on?", and never "Which part should we work on?".

Replace the current single-question `QuestyFollowUpCard` with a card that holds 1 to 4 questions, each with 2 to 6 short answers. Keep the first question mirrored on the existing `question` and `options` fields so older callers still compile. One question sends that answer immediately. Two or more questions stay open until every question has a selection, then send one message in this shape:

```
How do you like AP Chemistry? It's hard
What grade do you have in AP Chemistry? B
```

The selected chip stays pressed. After every asked question is answered, recommend in text and do not show another card for those questions.

Academics, when the feeling and the grade are both missing for a named class:

- "How do you like AP Chemistry?" with Good, It's easy, It's hard, It's interesting, I'm struggling
- "What grade do you have in AP Chemistry?" with A, B, C, D or lower, No grade yet

If the class is not named, use "How are the harder classes going?" with the same feeling options, and "What grades are in the harder classes?" with Mostly A's, Mostly B's, Mostly C's or lower, No grades yet.

Recommendation after both answers:

- Good, easy, or interesting, and a B- or better: stay. The grade already shows they can handle the class.
- Hard or struggling, and a B- or better: stay and fix the one part that is hard.
- Any feeling with a grade under a B: step back to Honors.
- Hard or struggling with no grade yet: wait for one graded assignment, then step back if it is under a B.
- Manageable with no grade yet: stay, and use the next test grade before changing the schedule.

Extracurriculars with no saved activities asks both:

- "What are you doing instead of clubs?" with A sport, A job, Family responsibilities, Community service, I have not started yet
- "How many hours a week could you give a club?" with Under 2 hours, 2–5 hours, More than 5 hours

"A job" saves an activity named Work. "A sport" saves Sports. If activities already exist, answer from them and show no card.

Testing with no SAT and no ACT asks both "Which test should we use?" (I have an SAT, I have an ACT, I have not tested yet) and "When is the next test?" (This month, In a few months, I have not picked a date). A saved score is answered in text with no card.

Aid with no income band asks "Have you filed the FAFSA?" with Yes, Not yet, I don't know. A saved income band is answered in text.

Essays with a saved topic, recommendations with saved letters, and colleges with a saved dream school are answered in text with no card. If the essay topic, recommender, or dream school is missing, ask one specific question whose options are answers, not a topic menu.

While questions are open, the spoken reply says those answers are needed and does not guess the recommendation. Spoken replies stay 2 to 4 sentences, warm, and end with one next step the student can do today.

## 3. Feature takeover is fast, then a summary

Decide the feature locally before waiting for the model. If the message is Compare or Odds, open the tool, type the schools, and show the result in the same turn. The model reply must not delay that.

Compare runs when the student names two colleges:

- "compare Michigan and Harvard"
- "comparison of A and B"
- "difference between A and B"
- "A vs B" or "A versus B"
- "which is better, A or B"
- "what's better, A or B"

Inputs stay in the order the student said them. Resolve aliases before search: michigan, umich, and u of m become University of Michigan-Ann Arbor; harvard becomes Harvard University. Do not pick Michigan State or Michigan-Flint for "Michigan". Open Compare, put the first school in the left field and the second in the right field, then show the side-by-side table.

After the catalog returns, post one summary in the chat and under the Compare panel:

- Name, published admit rate, and city and state for each school.
- Both model estimates, labeled "Model estimate, not a guaranteed result".
- If the student's chance gap is 5 points or more, the higher-chance school is the better one for them right now. Mention their major when it is set.
- If that gap is under 5 and the published acceptance rates differ by 10 points or more, the higher-rate school is the better one right now and the other is the reach. Mention the major when it is set.
- Otherwise the chances are close, so keep both, and mention the major when it is set.
- If a school has no published rate, say so and do not invent a percent.

Odds runs for one school: "odds at Harvard", "chances at Harvard", "chance of getting in", "get into Harvard", "get in at Harvard". The remainder is one school name, 2 to 8 words, and it must not contain "and" or "vs". Open Odds, enter that school, and summarize the published rate plus the model estimate with the same label. If the rate is missing, say the catalog has no published rate and do not invent one.

These tools open only when the student is asking to use that tool, with empty inputs: SAT/ACT, Aid, Essays, Schedule, College Plan, Major/Career, My Picks. Keep the model's spoken reply for those. An exact tool name such as "Compare" opens that tool and does not write a catalog summary.

Ordinary chat does not open a tool. "How do you like AP Chemistry?", "should I take a harder class", "do the SAT and ACT matter the same", "what is 2+2", and "hi" leave every feature closed. Stop routing on bare words such as class, classes, course, activity, job, chance, sat, act, essay, major, or improve. Those words can start a choice card or a normal answer. They open a feature only when the student is asking for that feature or names the schools the feature needs.

If the local detector misses a compare or odds request and the model still returns one, run the same takeover and replace the model text with the catalog summary. Compare needs two school inputs. Odds needs one. Any other model tool only opens that feature and keeps the model text.

The model reply is one JSON object when a card or a tool is involved:

```json
{
  "text": "2 to 4 sentences",
  "prompt": null,
  "tool": null
}
```

`prompt` is null, or `{ "category": "Academics", "questions": [{ "question": "...", "options": ["...", "..."] }] }`. Category is one of Academics, Testing, Extracurriculars, Essays, Recommendations, Colleges, Aid. `tool` is null, or `{ "id": "compare", "inputs": ["Michigan", "Harvard"] }`. Tool ids are sat, compare, aid, essays, schedule, plan, major, odds, foryou. Map those onto the existing `QuestyCounselingFeature` cases. You may keep the current `[[OPEN:]]` tags for tools other than compare and odds, but compare and odds must fill their fields before the spoken summary.

Replace the Counseling system prompt rules that say "ask exactly ONE short question" and "never stack multiple questions". The new rule is: ask every missing fact in this turn, and ask nothing when the profile already has the facts. Also replace the feature-routing lines that open Schedule for any class talk, Testing for any SAT mention, Odds for any chance mention, and Major for any job mention. The prompt must say tool is null for ordinary chat.

## 4. Checks

These must pass in the Counseling chat:

- "hi" and "how's it going" get a normal reply, no card, no tool.
- "Should I stay in AP Chemistry?" with no saved grade shows both the feeling question and the grade question, with answer chips.
- A saved B in AP Biology says stay and shows no card. A saved C says step back to Honors and shows no card.
- Answering "It's hard" and "B" says stay in AP Chemistry and closes the card.
- "compare Michigan and Harvard" opens Compare immediately, enters University of Michigan-Ann Arbor and Harvard University, shows the table, and the summary says Michigan is the better one right now and Harvard is the reach when the published rates differ by at least 10 points and the model chances are within 5.
- "What are my odds at Harvard" opens Odds, enters Harvard, and gives the labeled model estimate.
- The project builds with 0 errors.
