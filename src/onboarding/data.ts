export const COUNTRIES = [
  { code: "US", dial: "+1", flag: "🇺🇸", name: "United States" },
  { code: "CA", dial: "+1", flag: "🇨🇦", name: "Canada" },
  { code: "GB", dial: "+44", flag: "🇬🇧", name: "United Kingdom" },
  { code: "MX", dial: "+52", flag: "🇲🇽", name: "Mexico" },
  { code: "IN", dial: "+91", flag: "🇮🇳", name: "India" },
  { code: "BR", dial: "+55", flag: "🇧🇷", name: "Brazil" },
  { code: "NG", dial: "+234", flag: "🇳🇬", name: "Nigeria" },
  { code: "PH", dial: "+63", flag: "🇵🇭", name: "Philippines" },
  { code: "KR", dial: "+82", flag: "🇰🇷", name: "South Korea" },
  { code: "FR", dial: "+33", flag: "🇫🇷", name: "France" },
] as const;

export const DISCOVERY = [
  { id: "tiktok", label: "Tiktok" },
  { id: "instagram", label: "Instagram" },
  { id: "youtube", label: "Youtube" },
  { id: "google", label: "Google" },
  { id: "snapchat", label: "Snapchat" },
  { id: "friends", label: "Friends & Family" },
  { id: "other", label: "Other" },
] as const;

export const GRADES = [
  { id: "freshman", label: "Freshman", n: "1" },
  { id: "sophomore", label: "Sophomore", n: "2" },
  { id: "junior", label: "Junior", n: "3" },
  { id: "senior", label: "Senior", n: "4" },
] as const;

export const SCHOOL_TYPES = ["Public", "Private", "Charter"] as const;

export const INCOME = ["Under $50K", "$50K–$100K", "$100K–$200K", "$200K+"] as const;

export const STANDINGS = ["Regular", "Honors", "AP", "IB"] as const;

export const MAJOR_INFO: Record<string, { studies: string; jobs: { title: string; career: string }[] }> = {
  "Business Administration": {
    studies: "How a company is run, financed, and marketed.",
    jobs: [
      { title: "Consultant", career: "Advises organizations on how they operate." },
      { title: "Analyst", career: "Reads the numbers behind a business decision." },
      { title: "Manager", career: "Runs a team and the work it ships." },
    ],
  },
  "Computer Science": {
    studies: "How software, data, and computers solve problems.",
    jobs: [
      { title: "Software engineer", career: "Builds and maintains programs people use." },
      { title: "Data scientist", career: "Finds patterns in data." },
    ],
  },
  Biology: {
    studies: "Living systems, from cells to organisms.",
    jobs: [
      { title: "Research assistant", career: "Runs lab work for a study." },
      { title: "Physician", career: "Diagnoses and treats patients." },
    ],
  },
  Engineering: {
    studies: "Designing systems that have to work in the real world.",
    jobs: [{ title: "Engineer", career: "Designs and tests a built system." }],
  },
  Psychology: {
    studies: "How people think, feel, and behave.",
    jobs: [{ title: "Counselor", career: "Works with people on how they feel and act." }],
  },
  Economics: {
    studies: "How people and markets choose under limits.",
    jobs: [{ title: "Economist", career: "Studies choices, prices, and policy." }],
  },
  Nursing: {
    studies: "Clinical care for patients.",
    jobs: [{ title: "Nurse", career: "Cares for patients in a clinic or hospital." }],
  },
  "Political Science": {
    studies: "Governments, power, and public decisions.",
    jobs: [{ title: "Policy aide", career: "Supports work on public decisions." }],
  },
  Communications: {
    studies: "How messages are made and received.",
    jobs: [{ title: "Communications lead", career: "Shapes what an organization says." }],
  },
  Finance: {
    studies: "Money, markets, and risk.",
    jobs: [{ title: "Financial analyst", career: "Studies where money goes and why." }],
  },
  "Pre-Med": {
    studies: "The science path toward medical school.",
    jobs: [{ title: "Physician", career: "Diagnoses and treats patients." }],
  },
  English: {
    studies: "Reading, writing, and how arguments are built.",
    jobs: [{ title: "Editor", career: "Shapes writing until it is clear." }],
  },
  Mathematics: {
    studies: "Patterns, proof, and quantitative reasoning.",
    jobs: [{ title: "Analyst", career: "Uses math on a real decision." }],
  },
  Chemistry: {
    studies: "Matter, reactions, and the lab.",
    jobs: [{ title: "Chemist", career: "Studies substances and how they change." }],
  },
  Education: {
    studies: "How people learn and how schools work.",
    jobs: [{ title: "Teacher", career: "Teaches a subject to students." }],
  },
  Architecture: {
    studies: "The design of buildings and spaces.",
    jobs: [{ title: "Architect", career: "Designs buildings people use." }],
  },
  "Art & Design": {
    studies: "Visual form and how it communicates.",
    jobs: [{ title: "Designer", career: "Makes the look of a product or space." }],
  },
  "Data Science": {
    studies: "Data, models, and what they can support.",
    jobs: [{ title: "Data scientist", career: "Finds patterns in data." }],
  },
  "International Relations": {
    studies: "Countries, conflict, and cooperation.",
    jobs: [{ title: "Foreign service officer", career: "Represents a country abroad." }],
  },
};

export const ASSETS = [
  "Under $10K",
  "$10K–$50K",
  "$50K–$150K",
  "$150K–$500K",
  "Over $500K",
] as const;

export const RACES = [
  "Asian",
  "Black",
  "Hispanic",
  "White",
  "Middle Eastern",
  "Native American",
  "Pacific Islander",
  "Two or more",
  "Prefer not to say",
] as const;

export const STATES = [
  "Alabama",
  "Alaska",
  "Arizona",
  "Arkansas",
  "California",
  "Colorado",
  "Connecticut",
  "Delaware",
  "District of Columbia",
  "Florida",
  "Georgia",
  "Hawaii",
  "Idaho",
  "Illinois",
  "Indiana",
  "Iowa",
  "Kansas",
  "Kentucky",
  "Louisiana",
  "Maine",
  "Maryland",
  "Massachusetts",
  "Michigan",
  "Minnesota",
  "Mississippi",
  "Missouri",
  "Montana",
  "Nebraska",
  "Nevada",
  "New Hampshire",
  "New Jersey",
  "New Mexico",
  "New York",
  "North Carolina",
  "North Dakota",
  "Ohio",
  "Oklahoma",
  "Oregon",
  "Pennsylvania",
  "Rhode Island",
  "South Carolina",
  "South Dakota",
  "Tennessee",
  "Texas",
  "Utah",
  "Vermont",
  "Virginia",
  "Washington",
  "West Virginia",
  "Wisconsin",
  "Wyoming",
] as const;

export const HIGH_SCHOOLS = [
  "Thomas Jefferson High School",
  "Stuyvesant High School",
  "Bronx High School of Science",
  "Lowell High School",
  "Phillips Exeter Academy",
  "Phillips Academy Andover",
  "Harvard-Westlake School",
  "Whitney High School",
  "North Hollywood High School",
  "Brooklyn Technical High School",
  "Walter Payton College Prep",
  "Lane Tech College Prep",
  "Boston Latin School",
  "McCallum High School",
  "Westlake High School",
  "Plano West Senior High",
  "Skyline High School",
  "Lincoln High School",
  "Central High School",
  "Washington High School",
];

export const DREAM_SCHOOLS = [
  "Undecided",
  "Harvard",
  "Stanford",
  "MIT",
  "Yale",
  "University of Miami",
  "Columbia",
  "University of Pennsylvania",
  "Brown",
  "Duke",
  "Northwestern",
  "UCLA",
  "UC Berkeley",
  "NYU",
  "University of Michigan",
  "University of Texas at Austin",
  "USC",
  "Cornell",
  "Georgetown",
  "Johns Hopkins",
  "Carnegie Mellon",
  "Vanderbilt",
  "Rice",
  "Notre Dame",
  "Emory",
];

export const MAJORS = [
  "Undecided",
  "Business Administration",
  "Computer Science",
  "Biology",
  "Engineering",
  "Psychology",
  "Economics",
  "Nursing",
  "Political Science",
  "Communications",
  "Finance",
  "Pre-Med",
  "English",
  "Mathematics",
  "Chemistry",
  "Education",
  "Architecture",
  "Art & Design",
  "Data Science",
  "International Relations",
];

export const CLASS_CATALOG = [
  "AP Biology",
  "AP Calculus AB",
  "AP Calculus BC",
  "AP Chemistry",
  "AP English Language",
  "AP English Literature",
  "AP US History",
  "AP World History",
  "AP Physics 1",
  "AP Computer Science A",
  "AP Statistics",
  "Honors English",
  "Honors Algebra 2",
  "Honors Chemistry",
  "English 11",
  "Algebra 2",
  "Precalculus",
  "Chemistry",
  "Physics",
  "Biology",
  "US History",
  "Spanish 3",
  "French 2",
];

export const LETTER_GRADES = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "F"];

export const ROLES = [
  "Member",
  "Officer",
  "President",
  "Vice President",
  "Founder",
  "Captain",
  "Treasurer",
  "Secretary",
  "Lead",
  "Volunteer",
  "Tutor",
];

export const IMPACT_LEVELS = ["Basic", "Active", "Leadership", "Major Impact"] as const;

export const ACTIVITY_CATEGORIES = [
  { id: "clubs", label: "Clubs" },
  { id: "service", label: "Community Service" },
  { id: "sports", label: "Sports" },
  { id: "arts", label: "Arts" },
  { id: "academics", label: "Academics" },
  { id: "work", label: "Work" },
  { id: "research", label: "Research" },
] as const;

export type ActivityId = (typeof ACTIVITY_CATEGORIES)[number]["id"];

export function categoryLabel(id: string) {
  return ACTIVITY_CATEGORIES.find((item) => item.id === id)?.label ?? id;
}

export function orderedCategories(selected: string[]): string[] {
  return ACTIVITY_CATEGORIES.map((item) => item.id).filter((id) => selected.includes(id));
}
