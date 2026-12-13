export type CollegeSuggestion = {
  id: string;
  name: string;
  city: string;
  state: string;
  domain: string | null;
};

export type CatalogCollege = {
  id?: string;
  degreeLevel?: number | null;
  name: string;
  domain: string | null;
  logoUrl?: string | null;
  acceptancePercent: number | null;
  averageSat: number | null;
  averageAct: number | null;
  averageGpa: number | null;
  tuition: number | null;
  city: string;
  state: string;
  enrollment: number | null;
  setting: string | null;
  schoolType: string | null;
  programs?: string[];
  netCost?: number | null;
  totalCostInState?: number | null;
  totalCostOutOfState?: number | null;
  financialAid?: boolean | null;
  meritAid?: boolean | null;
  needAid?: boolean | null;
  highAid?: boolean | null;
  campusFormats?: string[];
  religiousAffiliation?: string | null;
  studentBody?: "women" | "men" | "coed" | null;
  campusLife?: string[];
  nearbyPlacesScore?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  studyAbroad?: boolean | null;

};

const STUDENTQUEST_URL = "https://zxqvhyqvcwwgavxabrog.supabase.co";

function studentQuestKey(): string {
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!key) throw new Error("missing anon");
  return key;
}

export function cleanDomain(value: string | null | undefined): string | null {
  if (!value) return null;
  const domain = value
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .split("/")[0]
    ?.trim();
  return domain || null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function finite(value: unknown): number | null {
  if (value == null || (typeof value === "string" && !value.trim())) return null;
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  return Number.isFinite(number) ? number : null;
}

export function googleFavicon(domain: string): string {
  const url = new URL("https://www.google.com/s2/favicons");
  url.searchParams.set("domain", domain);
  url.searchParams.set("sz", "256");
  return url.toString();
}

export function collegeLogo(domain: string): string {
  return `https://icon.horse/icon/${encodeURIComponent(domain)}/256?fallback=404`;
}

const VERIFIED_SCHOOL_LOGOS: Record<string, string> = {
  "princeton.edu": "/welcome/princeton.svg",
  "harvard.edu": "/welcome/harvard.svg",
  "miami.edu": "https://commons.wikimedia.org/wiki/Special:FilePath/University_of_Miami_logo.svg",
  "bethel.edu": "https://www.bethel.edu/marketing/images/logos/bethel-logo-horizontal-reverse-color.png",
  "uaccm.edu": "https://www.uaccm.edu/images/logo.png",
};

export function schoolLogoSources(domain: string | null, suppliedUrl?: string | null): string[] {
  if (!domain) return suppliedUrl ? [suppliedUrl] : [];
  return [
    VERIFIED_SCHOOL_LOGOS[domain],
    suppliedUrl,
    googleFavicon(domain),
    collegeLogo(domain),
    `https://logoapi.sh/icon/${encodeURIComponent(domain)}?fallback=404`,
    `https://${domain}/apple-touch-icon.png`,
    `https://${domain}/favicon.ico`,
  ].filter((url): url is string => Boolean(url));
}

const MISSING_SCHOOL_DOMAINS: Record<string, string> = {
  "Rabbinical Seminary of America-Ma'yan HaTorah": "rsaoffice.org",
  "Purdue University - Westgate Academy": "westgate-academy.com",
  "Leston College -": "bellezapr.com",
  "Academy Di Capelli -": "academydicapelli.com",
  "Pure Aesthetics Natural Skincare School -  Arizona Holistic Institute": "pureaesthetics.edu",
  "Phipps Academy of Barbering - Bradley": "phippsacademy.com",
};

export function collegeDomain(name: string, website: string | null | undefined, domain: string | null | undefined): string | null {
  return cleanDomain(website) ?? cleanDomain(domain) ??
    (name.startsWith("NUC University - CCU -") ? "columbiacentral.edu" : MISSING_SCHOOL_DOMAINS[name] ?? null);
}

function escapeFilter(value: string): string {
  return value.replace(/[%*,().]/g, " ").replace(/\s+/g, " ").trim();
}

const SEARCH_ALIASES: Record<string, string> = {
  mit: "Massachusetts Institute of Technology",
  umiami: "University of Miami",
  "u miami": "University of Miami",
  michigan: "University of Michigan-Ann Arbor",
  umich: "University of Michigan-Ann Arbor",
  "u of m": "University of Michigan-Ann Arbor",
  harvard: "Harvard University",
  ucla: "University of California Los Angeles",
  usc: "University of Southern California",
  nyu: "New York University",
  cmu: "Carnegie Mellon",
  upenn: "University of Pennsylvania",
  berkeley: "University of California Berkeley",
  "georgia tech": "Georgia Institute of Technology",
  gatech: "Georgia Institute of Technology",
  caltech: "California Institute of Technology",
};

export function collegeSearchAlias(query: string): string | null {
  return SEARCH_ALIASES[query.trim().toLowerCase()] ?? null;
}

async function fetchCollegeRows(needle: string, cap: number, signal: AbortSignal): Promise<CollegeSuggestion[]> {
  const key = studentQuestKey();
  const url = new URL(`${STUDENTQUEST_URL}/rest/v1/colleges`);
  url.searchParams.set("select", "id,name,city,state,domain,school_url");
  url.searchParams.set("name", `ilike.*${needle}*`);
  url.searchParams.set("order", "name.asc");
  url.searchParams.set("limit", String(cap));
  const response = await fetch(url, {
    signal,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
    },
  });
  if (!response.ok) throw new Error("search");
  const rows = (await response.json()) as Record<string, unknown>[];
  return rows
    .map((row) => ({
      id: String(row.id ?? ""),
      name: text(row.name),
      city: text(row.city),
      state: text(row.state),
      domain: collegeDomain(text(row.name), text(row.school_url), text(row.domain)),
    }))
    .filter((row) => row.id && row.name);
}

export async function searchColleges(query: string, signal: AbortSignal, limit = 8): Promise<CollegeSuggestion[]> {
  const needle = escapeFilter(query);
  if (!needle) return [];
  const cap = Math.min(40, Math.max(1, limit));
  const alias = SEARCH_ALIASES[needle.toLowerCase()];
  const batches = await Promise.all([
    fetchCollegeRows(needle, cap, signal),
    alias ? fetchCollegeRows(escapeFilter(alias), 8, signal) : Promise.resolve([]),
  ]);
  const seen = new Set<string>();
  const suggestions = batches.flat().filter((row) => {
    if (seen.has(row.id)) return false;
    seen.add(row.id);
    return true;
  });
  const lower = needle.toLowerCase();
  const aliasLower = alias?.toLowerCase() ?? "";
  suggestions.sort((left, right) => {
    const rank = (name: string) => {
      const value = name.toLowerCase();
      if (aliasLower && value === aliasLower) return 0;
      if (value.startsWith(lower) || (aliasLower && value.startsWith(aliasLower))) return 1;
      return 2;
    };
    const difference = rank(left.name) - rank(right.name);
    if (difference !== 0) return difference;
    return left.name.localeCompare(right.name);
  });
  return suggestions.slice(0, cap);
}

function acceptancePercent(row: Record<string, unknown>): number | null {
  const scorecard = finite(row.scorecard_admission_rate);
  if (scorecard != null) {
    if (scorecard < 0) return null;
    return scorecard <= 1 ? scorecard * 100 : scorecard;
  }
  const rate = finite(row.acceptance_rate);
  if (rate == null || rate < 0) return null;
  return rate <= 1 ? rate * 100 : rate;
}

export async function lookupCatalogCollege(name: string, signal?: AbortSignal): Promise<CatalogCollege | null> {
  const alias = SEARCH_ALIASES[name.trim().toLowerCase()];
  const needle = escapeFilter(alias || name);
  if (!needle) return null;
  const key = studentQuestKey();
  const url = new URL(`${STUDENTQUEST_URL}/rest/v1/colleges`);
  url.searchParams.set(
    "select",
    "name,school_url,city,state,acceptance_rate,scorecard_admission_rate,sat_average,average_sat,act_average,average_act,average_gpa,tuition_in_state,tuition_out_of_state,estimated_total_cost,student_size,undergraduate_population,campus_setting,public_private",
  );
  url.searchParams.set("name", `ilike.*${needle}*`);
  url.searchParams.set("order", "name.asc");
  url.searchParams.set("limit", "8");
  const response = await fetch(url, {
    signal,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
    },
  });
  if (!response.ok) throw new Error("catalog");
  const rows = (await response.json()) as Record<string, unknown>[];
  const lower = needle.toLowerCase();
  const row = rows.slice().sort((left, right) => {
    const rank = (value: string) => (value === lower ? 0 : value.startsWith(lower) ? 1 : 2);
    const leftName = text(left.name).toLowerCase();
    const rightName = text(right.name).toLowerCase();
    const difference = rank(leftName) - rank(rightName);
    if (difference !== 0) return difference;
    return leftName.length - rightName.length;
  })[0];
  if (!row) return null;
  return catalogCollege(row, name);
}

export const DISCOVER_SELECT =
  "id,name,predominant_degree,domain,logo_url,school_url,city,state,acceptance_rate,scorecard_admission_rate,sat_average,average_sat,act_average,average_act,average_gpa,tuition_in_state,tuition_out_of_state,estimated_total_cost,student_size,undergraduate_population,campus_setting,public_private";

const CATALOG_STORAGE = "sq-college-catalog-v4";
let discoverCatalogCache: CatalogCollege[] | null = null;
let catalogRequest: Promise<CatalogCollege[]> | null = null;

export function uniqueColleges(rows: CatalogCollege[]): CatalogCollege[] {
  const seen = new Set<string>();
  return rows.filter(row => {
    const key = `${row.name.trim().toLowerCase()}|${row.city.toLowerCase()}|${row.state.toLowerCase()}`;
    if (!row.name || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function loadDiscoverCatalog(_signal?: AbortSignal): Promise<CatalogCollege[]> {
  if (discoverCatalogCache) return discoverCatalogCache;
  try {
    const saved = JSON.parse(localStorage.getItem(CATALOG_STORAGE) ?? "null");
    if (saved && Date.now() - saved.time < 86400000 && Array.isArray(saved.rows) && saved.rows.length) {
      discoverCatalogCache = uniqueColleges(saved.rows);
      return discoverCatalogCache;
    }
  } catch { /* Storage is optional. */ }
  // Share requests across remounts; cancelling one view must not cancel other consumers.
  if (!catalogRequest) {
    catalogRequest = loadAvailableCatalog().finally(() => { catalogRequest = null; });
  }
  return catalogRequest;
}

async function loadAvailableCatalog(): Promise<CatalogCollege[]> {
  // Give the live API a head start. Keep refreshing the full cache if it is slow.
  const live = loadLiveCatalog();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const slow = new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), 1500); });
  const first = await Promise.race([live.catch(() => null), slow]);
  clearTimeout(timer);
  if (first) return first;
  try {
    const response = await fetch("/scorecard.json", { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("Scorecard unavailable");
    const raw = await response.json() as Record<string, unknown>[];
    const rows = uniqueColleges(raw.map(row => catalogCollege(row, "")));
    if (!rows.length) throw new Error("Empty Scorecard");
    return discoverCatalogCache ??= rows;
  } catch {
    return live;
  }
}

async function loadLiveCatalog(): Promise<CatalogCollege[]> {
    const pageSize = 250;
    const catalog: CatalogCollege[] = [];
    for (let offset = 0; ; offset += pageSize * 4) {
      const pages = await Promise.all(Array.from({ length: 4 }, (_, index) =>
        fetchCollegePage(offset + index * pageSize, pageSize, AbortSignal.timeout(25000))));
      catalog.push(...pages.flat());
      if (pages.some(page => page.length < pageSize)) break;
    }
    const rows = uniqueColleges(catalog);
    if (!rows.length) throw new Error("Empty college catalog");
    discoverCatalogCache = rows;
    try { localStorage.setItem(CATALOG_STORAGE, JSON.stringify({ time: Date.now(), rows })); } catch { /* Quota/private mode. */ }
    return rows;

}

async function fetchCollegePage(offset: number, limit: number, signal?: AbortSignal): Promise<CatalogCollege[]> {
  const response = await fetch(`/api/colleges?offset=${offset}&limit=${limit}`, { signal });
  if (!response.ok) throw new Error(`catalog ${response.status}`);
  const rows = await response.json() as CatalogCollege[];
  if (!Array.isArray(rows)) throw new Error("catalog response");
  return rows;

}

export async function listChanceColleges(signal?: AbortSignal): Promise<CatalogCollege[]> {
  const key = studentQuestKey();
  const url = new URL(`${STUDENTQUEST_URL}/rest/v1/colleges`);
  url.searchParams.set(
    "select",
    "name,school_url,city,state,acceptance_rate,scorecard_admission_rate,sat_average,average_sat,act_average,average_act,average_gpa,tuition_in_state,tuition_out_of_state,estimated_total_cost,student_size,undergraduate_population,campus_setting,public_private",
  );
  url.searchParams.set("acceptance_rate", "gte.1");
  url.searchParams.set("order", "student_size.desc.nullslast");
  url.searchParams.set("limit", "80");
  const response = await fetchCatalog(url, signal, {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
  });
  if (!response.ok) throw new Error("catalog");
  const rows = (await response.json()) as Record<string, unknown>[];
  return rows.map((row) => catalogCollege(row, text(row.name))).filter((college) => college.name);
}

export function catalogCollege(row: Record<string, unknown>, fallbackName: string): CatalogCollege {
  const sat = finite(row.sat_average) ?? finite(row.average_sat);
  const act = finite(row.act_average) ?? finite(row.average_act);
  const gpa = finite(row.average_gpa);
  const raw = row.raw_scorecard_data && typeof row.raw_scorecard_data === "object" ? row.raw_scorecard_data as Record<string, unknown> : {};
  const attendance = finite(row.estimated_total_cost);
  const inTuition = finite(row.tuition_in_state);
  const outTuition = finite(row.tuition_out_of_state);
  const isPublic = /public/i.test(text(row.public_private));
  const outCost = attendance == null ? null : !isPublic ? attendance : inTuition != null && outTuition != null ? attendance + outTuition - inTuition : null;
  const campusFormat = text(row.campus_format).toLowerCase().replace(/_/g, "-");
  const tuition = finite(row.tuition_out_of_state) ?? finite(row.tuition_in_state);
  const enrollment = finite(row.student_size) ?? finite(row.undergraduate_population);
  return {
    id: row.id == null ? undefined : String(row.id),
    degreeLevel: finite(row.predominant_degree) ?? finite(raw["school.degrees_awarded.predominant"]) ?? finite((raw.school as Record<string, unknown> | undefined)?.degrees_awarded && ((raw.school as Record<string, unknown>).degrees_awarded as Record<string, unknown>).predominant),
    name: text(row.name) || fallbackName,
    domain: collegeDomain(text(row.name) || fallbackName, text(row.school_url), text(row.domain)),
    logoUrl: text(row.logo_url) || null,
    acceptancePercent: acceptancePercent(row),
    averageSat: sat && sat > 0 ? Math.round(sat) : null,
    averageAct: act && act > 0 ? Math.round(act) : null,
    averageGpa: gpa && gpa > 0 ? gpa : null,
    tuition: tuition && tuition > 0 ? Math.round(tuition) : null,
    city: text(row.city),
    state: text(row.state),
    enrollment: enrollment && enrollment > 0 ? Math.round(enrollment) : null,
    setting: text(row.campus_setting) || null,
    schoolType: text(row.public_private) || null,
    programs: programList(row),
    netCost: finite(row.net_price) ?? finite(row.average_net_price),
    totalCostInState: finite(row.total_cost_in_state) ?? finite(row.estimated_total_cost),
    totalCostOutOfState: finite(row.total_cost_out_of_state) ?? outCost,
    financialAid: typeof row.financial_aid_available === "boolean" ? row.financial_aid_available : null,
    meritAid: typeof row.merit_aid === "boolean" ? row.merit_aid : null,
    needAid: typeof row.need_aid === "boolean" ? row.need_aid : null,
    highAid: typeof row.high_aid === "boolean" ? row.high_aid : null,
    campusFormats: Array.isArray(row.campus_formats) ? row.campus_formats.filter((v): v is string => typeof v === "string") : campusFormat === "in-person" || campusFormat === "online" ? [campusFormat] : campusFormat === "hybrid" ? ["in-person", "online"] : undefined,
    religiousAffiliation: text(row.religious_affiliation_name) || text(row.religious_affiliation) || null,
    studentBody: ["women", "men", "coed"].includes(text(row.student_body)) ? row.student_body as "women" | "men" | "coed" : row.women_only === true || row.women_only === 1 ? "women" : row.men_only === true || row.men_only === 1 ? "men" : (row.women_only === false || row.women_only === 0) && (row.men_only === false || row.men_only === 0) ? "coed" : null,
    campusLife: Array.isArray(row.campus_life) ? row.campus_life.filter((v): v is string => typeof v === "string") : undefined,
    nearbyPlacesScore: finite(row.nearby_places_score),
    latitude: finite(row.latitude) ?? finite(raw["location.lat"]),
    longitude: finite(row.longitude) ?? finite(raw["location.lon"]),
    studyAbroad: typeof row.study_abroad_available === "boolean" ? row.study_abroad_available : null,
  };
}

function programList(row: Record<string, unknown>): string[] {
  const scorecard = row.raw_scorecard_data as Record<string, unknown> | undefined;
  const raw = row.programs ?? row.program_names ?? row.cip_programs ?? scorecard?.["latest.programs.cip_4_digit"];
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.map((item) => typeof item === "string" ? item.trim() : item && typeof item === "object" && typeof item.title === "string" ? item.title.trim() : "").filter(Boolean))];
}

async function fetchCatalog(url: URL, signal: AbortSignal | undefined, headers: Record<string, string>): Promise<Response> {
  let last: Response | null = null;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(url, { signal, headers });
    if (response.ok) return response;
    const retry = response.status === 429 || response.status >= 500;
    if (!retry || attempt === 3) return response;
    last = response;
    const header = Number(response.headers.get("Retry-After"));
    const base = Number.isFinite(header) && header >= 0 ? header * 1000 : 400 * 2 ** attempt;
    const jitter = Math.random() * base * 0.25;
    await new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, base + jitter);
      signal?.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          reject(new Error("aborted"));
        },
        { once: true },
      );
    });
  }
  return last ?? new Response(null, { status: 599 });
}

export async function siteIcon(domain: string, signal: AbortSignal): Promise<string | null> {
  const pageURL = `https://${domain}`;
  let response: Response;
  try {
    response = await fetch(pageURL, {
      signal,
      headers: { Accept: "text/html" },
    });
  } catch {
    return null;
  }
  if (!response.ok) return null;
  const html = (await response.text()).slice(0, 500_000);
  const href = firstIcon(html);
  if (!href) return null;
  return resolveIcon(href, response.url || pageURL);
}

function firstIcon(html: string): string | null {
  const patterns = [
    /<link[^>]+rel=["'][^"']*apple-touch-icon[^"']*["'][^>]+href=["']([^"']+)["']/i,
    /<link[^>]+href=["']([^"']+)["'][^>]+rel=["'][^"']*apple-touch-icon[^"']*["']/i,
    /<link[^>]+rel=["'](?:shortcut icon|icon)["'][^>]+href=["']([^"']+)["']/i,
    /<link[^>]+href=["']([^"']+)["'][^>]+rel=["'](?:shortcut icon|icon)["']/i,
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    const href = match?.[1]?.trim();
    if (href) return href;
  }
  return null;
}

function resolveIcon(raw: string, base: string): string | null {
  if (raw.startsWith("//")) return `https:${raw}`;
  try {
    const url = new URL(raw, base);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}
