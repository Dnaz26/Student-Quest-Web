export type MetricSection = "Academics" | "Testing" | "Activities" | "Essays" | "Rec Letters";
export type MetricDraft = Record<string, string>;
const placeholders = /^(?:test(?: name)?|fake(?: name)?|asdf|qwerty|unknown|n\/?a|none|null|undefined|placeholder|your name|name)$/i;
export function personNameError(value: string, label = "Name", optional = false): string {
  const name = value.trim().normalize("NFC");
  if (!name && optional) return "";
  if (name.length > 100 || (name.match(/\p{L}/gu)?.length ?? 0) < 2 || !/^[\p{L}\p{M} .’'\-]+$/u.test(name) || placeholders.test(name) || /^(.)\1{3,}$/u.test(name)) return `Enter ${label.toLowerCase()} using a person's name, not numbers or placeholder text.`;
  return "";
}
export function numberError(value: string, label: string, min: number, max: number, options: { optional?: boolean; integer?: boolean; multiple?: number; decimals?: number } = {}): string {
  const raw = value.trim();
  if (!raw && options.optional) return "";
  if (!/^\d+(?:\.\d+)?$/.test(raw) || !Number.isFinite(Number(raw)) || Number(raw) < min || Number(raw) > max) return `${label} must be between ${min} and ${max}.`;
  if (options.integer && !Number.isInteger(Number(raw))) return `${label} must be a whole number.`;
  if (options.multiple && Number(raw) % options.multiple !== 0) return `${label} must use increments of ${options.multiple}.`;
  if (options.decimals !== undefined && (raw.split(".")[1]?.length ?? 0) > options.decimals) return `${label} can have at most ${options.decimals} decimal places.`;
  return "";
}
function textError(value: string, label: string, max: number, required = false): string {
  const text = value.trim();
  if (!text && !required) return "";
  if (!/\p{L}/u.test(text) || placeholders.test(text)) return `Enter a meaningful ${label.toLowerCase()}.`;
  return text.length > max ? `${label} must be ${max} characters or fewer.` : "";
}
export function validateMetricsDraft(section: MetricSection, id: string, draft: MetricDraft): string {
  if (Object.values(draft).some(value => /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value))) return "Remove unsupported control characters.";
  if (section === "Academics" && id === "gpa") {
    if (!["weighted","unweighted"].includes(draft.type)) return "Choose a GPA type.";
    if (!(draft.type === "unweighted" ? ["4"] : ["4","5","6","100"]).includes(draft.scale)) return draft.type === "unweighted" ? "Unweighted GPA uses a 4.0 scale." : "Choose a valid weighted GPA scale.";
    return numberError(draft.gpa, "GPA", 0, Number(draft.scale), { decimals: 2 });
  }
  if (section === "Academics") {
    return textError(draft.name, "Course name", 120, true) ||
      (!["","A+","A","A-","B+","B","B-","C+","C","C-","D+","D","D-","F"].includes(draft.grade) ? "Choose a valid course grade." : "") ||
      (!["Regular","Honors","AP"].includes(draft.rigor) ? "Choose a course rigor." : "") || personNameError(draft.teacher, "Teacher name", true);
  }
  if (section === "Testing") {
    if (!["SAT","ACT"].includes(draft.test)) return "Choose SAT or ACT.";
    return draft.test === "SAT" ? numberError(draft.score,"SAT",400,1600,{integer:true,multiple:10}) : numberError(draft.score,"ACT",1,36,{integer:true});
  }
  if (section === "Activities") return textError(draft.title,"Activity name",120,true) || textError(draft.role,"Role",120) ||
    (draft.year.length > 80 ? "Grades / Years must be 80 characters or fewer." : "") || numberError(draft.hours,"Hours per week",0,168,{optional:true,decimals:2}) || textError(draft.what,"Activity description",2000,true) || textError(draft.impact,"Impact",2000);
  if (section === "Essays") return textError(draft.title,"Essay title",160,true) || textError(draft.body,"Essay draft",20000,true);
  return personNameError(draft.name,"Recommender name") || textError(draft.did,"Experience with your recommender",2000) || textError(draft.relationship,"Relationship",200,true) ||
    (!["Requested","Received","Complete"].includes(draft.status) ? "Choose a valid request status." : "");
}
