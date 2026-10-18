# StudentQuest live backend

This file is the description of the live StudentQuest backend. It is reference only. The website does not execute these rules, call the undeployed edge function, or rank colleges with the older SQL functions.

You are building the StudentQuest website so it matches the iOS app. StudentQuest is a college-admissions product for high school students. The student has one profile, one Student OVR, and five areas: Home, Dream Schools (Target), Counseling (Questy), Discover, and Update. The company is Day One Legacy LLC. The live database is the Supabase project `zxqvhyqvcwwgavxabrog` at `https://zxqvhyqvcwwgavxabrog.supabase.co`. There is a separate SAT project. Never read, write, or migrate that other project.

The iOS app is the source of truth for every number a student sees. Scores are calculated on the device, then saved. Questy, the chat assistant, does not assign Home scores. An edge function named `studentquest-ai` exists as a hook and is not deployed. Do not deploy it. Do not call the older SQL functions `studentquest_calculate_discover` or the z-score admission estimate for anything the student sees. Those SQL functions are an older design. The website must reproduce the rules below, or read the scores the app already saved. If those two disagree, the rules below win.

## What the student sees

Tabs, in order: Home, Dream Schools, Counseling, Discover, Update. A student may save at most 3 dream schools. Grades are exactly Freshman, Sophomore, Junior, Senior. Income labels are exactly `Under $50K`, `$50K–$100K`, `$100K–$200K`, `$200K+`. Campus choices are urban, suburban, rural, or any. Test choice is SAT, ACT, or Both. SAT pace is “runs out of time” or “finishes carefully.” Science is “comfortable” or “not comfortable.”

Free students get 5 Questy interactions per day, shared by every Questy chat surface, and 25 unique Discover colleges per day. Premium is unlimited. The Update tab stays closed for free students. The paywall can appear every time a free student opens the app, with the line “The deal is still going” when it is an automatic open. After onboarding, hold the paywall until the next app open. Do not show it every minute. Prices are $3.40 per month and $36.18 per year. Yearly savings are 11 percent, which is $3.02 per month. A lifetime product exists and is hidden. Promo code `Wolves` is case-insensitive, stored locally, and still unlocks Pro if it was already redeemed. The paywall itself has no promo field. A StoreKit sync must not turn off a promo user unless a scheduled downgrade is due. Displayed prices are the fallback prices above.

## Accounts and sync

Sign-up does not ask for a passkey. After sign-up the student goes to “Find Us.” “Other” is stored as one word. Google and Apple sign-in exist on the welcome screen and the login screen. A new Google or Apple user goes to Find Us. A returning user whose remote snapshot says `has_finished_post_signup_onboarding` is true goes home. Read that flag before syncing, or a sync can overwrite the decision.

Login checks username or phone against the saved account password. The app also creates a Supabase Auth user and keeps a session. Email confirmation should be off in development so sign-up returns a session immediately.

Sync runs on launch, after onboarding continues, when onboarding finishes, when profile or Update is saved, and when the app backgrounds. The app writes JSON snapshots with PostgREST into `studentquest_tab_snapshots`, one row per user and snapshot key. Keys are `onboarding`, `home`, `target`, `counseling`, `discover`, `update`, and `questy_chat`. The home snapshot already contains the computed scores: `overall_ovr`, `academics_score`, `testing_score`, `extracurriculars_score`, `essay_score`, plus recommendations and improvement. The website can show those saved numbers. If the website lets the student edit the profile, it must recompute with the rules in this prompt and write the same snapshot shape.

Other tables exist for a fuller model: `profiles`, `student_academics`, `student_courses`, `student_tests`, `student_activities`, `student_essays`, `student_recommendations`, `student_ovr_current`, `student_ovr_snapshots`, `colleges`, `college_programs`, `college_majors`, `college_logo_cache`, `student_preferences`, `discover_runs`, `discover_results`, `questy_conversations`, `questy_messages`, `subscriptions`, `stripe_customers`, and `stripe_webhook_events`. The app’s daily path is the tab snapshots plus the `colleges` catalog. Do not invent a second user record.

Keys live in local config, not in the website source. Do not print the anon key, service role key, College Scorecard key, Brave key, OpenWeb Ninja key, Apify token, or Google client secret.

## Student OVR

Version string: `studentquest_v2`. Every pillar is 0–100. Missing pillars are left out and the remaining weights are scaled so they still add up to 1. A missing pillar is not a zero.

Weights:

- Academics 0.42
- Extracurriculars 0.25
- Testing 0.12
- Essay 0.08
- Recommendations 0.03
- Improvement 0.10

Essay is stored for every grade. It counts toward OVR only for seniors. Freshman, Sophomore, and Junior leave essay out and renormalize. A non-finite overall is treated as 0.

## Academics

Academics is 55 percent grades, 30 percent course rigor, 15 percent class rank. A missing rank is left out and the other two are renormalized. Grades and rigor are both discounted by courseload. A full year is 6 courses. The breadth factor is `0.22 + 0.78 × min(1, courseCount / 6)`. Two regular classes cannot look like a full AP transcript. Two perfect regular classes, Algebra 2 and a foundations elective, with no honors and no APs, land near 37, above 25 and below 45.

Course level, before the breadth discount:

- AP, IB, AICE, post-AP, multivariable calculus, differential equations, or linear algebra: 94 if it is BC, Physics C, HL, multivariable, differential, or linear algebra. Otherwise 86.
- Honors: 64
- Remedial or support: 16
- Foundation, intro, survey, or exploratory: 28
- Algebra 2: 42. Algebra 1: 30. Geometry: 36. Precalculus: 50. Calculus: 58.
- Biology 40, chemistry 46, physics 50
- English 38. History, government, or economics 40
- Entrepreneurship, business, or marketing 30
- Anything else regular: 34

Letter grades and a number like “95%” both count as schedule grades. The old 0–17 rigor catalog is not the academics pillar.

## Testing

SAT maps `(score − 400) / 1200 × 100`. ACT maps `(score − 1) / 35 × 100`. If both exist, take the higher of those two. That standardized number is 85 percent of the testing pillar. AP and IB together are 15 percent. AP scores are 1–5. IB scores are 1–7. If there is no SAT and no ACT, the standardized part is missing. If there are no AP or IB scores, that part is missing.

The SAT or ACT card under a dream school is not an admission-chance change. It is `(swiped score − the school’s published average) / average`, only when the student is above that average. At or below the average, the lift is 0. A perfect score is the top of the slider. SAT uses the school’s average SAT. ACT uses average ACT when it is greater than 0. Harvard’s mock average SAT is 1520, so 1600 there is about 5.3 percent, not 6.7 percent.

## Extracurriculars

Each activity is scored 0–10 from what changed because of the student. The pillar is the average of those scores times 10, so one 7/10 activity is a 70 pillar. There is no baseline credit.

Duration alone:

- Under 3 months, or unknown duration with no result: 0
- Under 3 years with no result: 1
- 3 or more years with no result: 2

Membership, basic community service, and an app with no users that did not solve a problem are not impact. A stock-market club member for 3 years is 2/10.

Competition results, before impact dollars:

- International, ISEF, or USAMO: 9
- Nationals, ICDC, or a national award: 8
- State: 7
- Regionals, districts, or sectionals: 6

Leadership (president, founder, captain, officer, chair, vice president, director, editor, lead) adds 0.5. Two or more years adds 0.5. A stored duration under 3 months subtracts 0.5. The score stays at 9 unless the tier is already 9 or higher and the student has been at it for at least 2 years. One year of DECA plus regionals, role Member, is 6.

Impact, and duration does not move these:

- Taught the organization, not one person, and changed a real business by 100 percent or more, or by at least $100k: 10. “Taught everyone at the firm to use the AI that raised sales over 400 percent” is 10.
- Dollars: at least $1,000 is 5, $10,000 is 6, $50,000 is 7, $250,000 is 8, $1,000,000 is 9. An app that made $100k is 7 even with no years filled in.
- A percent of 200 or more at a real organization is 9. 100 percent or more is 8. 40 percent is 6. 20 percent is 5.
- Built something people use, or that solved a problem, with no money figure: 5.

Strip percents and “N years” before reading money, so 400 percent is not $400. “Built” by itself is not impact.

## Essay, recommendations, improvement

Essay is six ratings from 0 to 5. Weights: authenticity 2, self-reflection 2, narrative 1.5, writing 1.5, specificity 1.5, growth 1.5. Divide the weighted total by 10 and multiply by 100. Seniors only: this number enters OVR.

Recommendations: relationship length 35 percent, strength 20 percent, specificity 15 percent, credibility 15 percent, major alignment 15 percent. Average the best 3 letters. Each letter is a name, how they know the student, and the impact. Skip on the letters step continues without a recommender. Saved letters are overwritten only when at least one draft is complete.

Improvement: if `onboarding_subject_improvement_percent` exists, that number is the pillar. Otherwise compare the student with their own history: GPA trend 35 percent (cap 0.6), activities 25 percent (cap 25), rigor 30 percent (cap 20), class rank 10 percent (cap 20). Freshmen skip the improvement onboarding step. Non-freshmen use it.

## Admission chance

This is the number on Target and on “Your Chance.” It uses Student OVR and the school’s acceptance rate in percent. It is not a z-score.

- Acceptance rate at or above 100: chance is 100, even if OVR is 0.
- OVR at or below 0, or a non-finite score or rate: chance is 0.
- Rate greater than 0 and strictly under 10, two segments. OVR 80 is 1 percent. OVR of `(100 − acceptance rate)` is 10 percent. Draw a straight line between those, extend it below 80, and clamp to 0–100. So OVR 0 is 0 percent, not 5 percent. At and above the threshold, chance is `max(10 percent, (score − threshold) / acceptanceRate × 100)`. A 5 percent school: 80 is 1 percent, 95 is 10 percent, 98 is 60 percent, 100 is 100 percent.
- Rate of 10 or more: minimum OVR is `100 − rate`. Chance is `(score − minimum) / rate × 100`, then half-up rounded and clamped. A 40 percent school and a score of 87 is 67.5, which rounds to 68.
- A negative acceptance rate displays as “—”.
- Target always shows this formula. Do not blend in an AI chance. That blend is why an OVR of 0 once showed 5 percent at Harvard.

## Discover

The college list is the `colleges` table in Supabase, filled from College Scorecard fields, up to about 12,000 rows, paged by 1,000, ordered by `scorecard_unit_id`. The app caches it for 7 days. A small hand list fills gaps for famous schools. Harvard and Stanford average SAT 1520, MIT 1540, NYU 1450, Berkeley 1440, UCLA 1400. If Scorecard has no SAT average, the average is unpublished and the lift card says so. Harvard’s mock acceptance rate in the local deck is 3. A separate odds catalog uses 5. Use the rate stored on the college row the student is looking at.

Hard filters remove a school only when the school has the data and it conflicts. Missing or unknown data must not fail a hard filter. Hard filters cover location, major, tuition, net cost, public or private, size, campus, distance, and region when the student did not leave region on “any.” Soft preferences never remove a school. They only change fit.

Fit weights, used only when the student answered that preference and the school has a value: major 20, affordability 20, location 10, public or private 5, size 5, campus 5, distance 5, career 10, internships 5, financial aid 5, research 4, clubs 3, sports 3. Divide by the weight of the answered, knowable items only. Unanswered preferences do nothing. If nothing is measurable, deck fit is 0.5, a neutral. Final score:

- For You: 0.60 fit + 0.40 admission
- Safety: 0.70 / 0.30
- Target: 0.65 / 0.35
- Reach: 0.75 / 0.25

Gates, using the admission chance above: For You is strictly above 30. Safety is at least 80. Target is 50 through 79. Reach is 25 or below. Scores from 26 to 30 are in none of those lists. Ties break by higher final score, then higher fit, then higher admission, then lower known net cost, then name A to Z, then id. Show percents in the UI. “Your Chance” stays the admission integer. A strong match is fit of at least 0.5. The why sheet says overall match, preference fit, estimated admission chance, strong matches, weaker fit, and waiting on data. Its subtitle is “Overall preference match.”

Search is different from the deck. Search recommendation is 60 percent admission chance plus 40 percent answered-filter fit. Unanswered or unmeasurable filters score 0 here, not the deck’s neutral 0.5. An OVR of 0 makes the admission share 0. No filters means the displayed match is 0 percent. Perfect filter fit and 0 admission is 40 percent. 100 percent admission and 0 filter match is 60 percent. Sort search by that percent, then name.

For You also requires the hard filters and an admission chance above 30. A known major raises fit. An empty major list stays eligible. Do not require a known major.

Fun is popular colleges only: very selective names under a 10 percent acceptance rate, then well-known social schools, then schools in sought-after cities. Fun can repeat schools. Fun swipes are not saved to the passed or saved lists. They do count toward the free daily Discover quota. Swipe right means pass. Swipe left means save. The first Discover open shows one filter card. Out of state means every other state and shows region chips. Major search is required. Distance “any” sets the slider to 2,500 miles. After that card is saved, open For You. Before it is saved, the default pill is Fun.

Do not invent earnings, major rank, or a social-life score. Compare colleges only on cost, admission chance, major fit when the major is known, 10-year median earnings when that field exists, and social life from locale plus enrollment. If a side is missing, show “—”. Do not pick a winner from missing data.

## Aid, majors, and logos

Needs-based aid is true only when the aid estimate is above 0.70. Missing income is not “does not need aid.” Do not hide scholarships because income is empty. Sort awards from highest match to lowest. Three extra questions — first-generation, service hours, and leadership — raise a match when answered. Unanswered does not lower it. A needs-aid penalty applies only when income is present and the student does not need aid.

College logos: Google’s favicon for the school domain first, then the logo extracted from the school’s own homepage for the large card. Do not call Brandfetch. Do not call Brave or OpenWeb Ninja on each swipe. OpenWeb Ninja is only a background image search. Campus photos are not required for the swipe to feel instant.

## Questy and product rules

Questy is the counselor chat. It can explain the profile. It does not compute OVR. Essay outlines and schedule closeness are deterministic. Collect student data to improve the product and the AI agent. Do not sell data, run targeted ads, or use a student in publicity. The in-app Privacy Policy and Terms are the October 7, 2026 Day One Legacy LLC drafts, including the sentence that student data is collected to improve the product and the AI agent.

Schedule allows at most 10 class slots. Every subject has a search field, and the student can use a typed name of at least 2 characters when it is not an exact catalog match. GPA onboarding asks for an SAT or ACT superscore, not a second GPA system. High school search is nationwide, not locked to one state.

## What to build on the website

Use the same Supabase project, the same snapshot keys, and the same score rules. Show saved scores when the app has already computed them. Recompute with these rules when the website changes inputs. Keep free limits, dream-school cap, grade names, and the admission formula identical so a student does not see one chance on the phone and another on the site. Leave unknown college facts blank. Do not add a shadow scoring path, do not turn on the undeployed AI function, and do not use the old SQL discover ranking as the student-facing result.
