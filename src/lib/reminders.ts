import { CHECKIN_KEY, METRIC_KEYS, WEEKLY_BODY, WEEKLY_TITLE, latestSaturdayAfternoon, metricAlert, weeklyDue, weeklyPrompt, type MetricSnapshot } from "@/lib/questy";

type Slot = {
  days: number[];
  hour: number;
  minute: number;
  title: string;
  body: string;
  tab: "questy" | "discover" | "update";
  prompt?: string;
};

const SLOTS: Slot[] = [
  { days: [1, 2, 3, 4, 5], hour: 8, minute: 15, title: "Counseling", body: "Open Counseling.", tab: "questy" },
  { days: [1, 2, 3, 4, 5], hour: 15, minute: 45, title: "Discover", body: "Open Discover.", tab: "discover" },
  { days: [1, 2, 3, 4, 5], hour: 19, minute: 30, title: "Update", body: "Open Update.", tab: "update" },
  { days: [0, 6], hour: 11, minute: 0, title: "Discover", body: "Open Discover.", tab: "discover" },
  { days: [6], hour: 16, minute: 30, title: WEEKLY_TITLE, body: WEEKLY_BODY, tab: "questy" },
];

let timer = 0;

export type QuestyNote = {
  id: string;
  title: string;
  body: string;
  at: string;
  tab: "questy" | "discover" | "update";
  prompt?: string;
  unread?: boolean;
};

const INBOX_KEY = "sq-questy-inbox";

export function readInbox(): QuestyNote[] {
  try {
    const raw = localStorage.getItem(INBOX_KEY);
    const parsed = raw ? (JSON.parse(raw) as QuestyNote[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function unreadCount(): number {
  return readInbox().filter((note) => note.unread).length;
}

export function markInboxRead() {
  const next = readInbox().map((note) => ({ ...note, unread: false }));
  localStorage.setItem(INBOX_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("questy-inbox"));
}

export function pushInbox(note: Omit<QuestyNote, "id" | "at" | "unread">) {
  const next = [{ ...note, id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, at: new Date().toISOString(), unread: true }, ...readInbox()].slice(0, 30);
  localStorage.setItem(INBOX_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("questy-inbox"));
}

function rememberSlot(slot: Slot, now = new Date()) {
  pushInbox({ title: slot.title, body: slot.body, tab: slot.tab, prompt: slot.title === WEEKLY_TITLE ? weeklyPrompt(now) : slot.prompt });
  if (slot.title === WEEKLY_TITLE) localStorage.setItem(CHECKIN_KEY, String(now.getTime()));
}

export function notificationPermission(): NotificationPermission | "unsupported" {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (typeof Notification === "undefined") return "unsupported";
  const result = await Notification.requestPermission();
  if (result === "granted") armReminders();
  return result;
}

export function openAppSettings() {
  window.open("app-settings:", "_blank", "noopener,noreferrer");
}

export function armReminders(now = new Date()) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  window.clearTimeout(timer);
  const next = nextReminder(now);
  const delay = Math.max(1000, next.at.getTime() - now.getTime());
  timer = window.setTimeout(() => {
    if (Notification.permission === "granted") {
      new Notification(next.title, { body: next.body });
      rememberSlot(next, new Date());
    }
    armReminders();
  }, delay);
}

export function nextReminder(now: Date): Slot & { at: Date } {
  let best: (Slot & { at: Date }) | null = null;
  for (const slot of SLOTS) {
    for (let offset = 0; offset < 8; offset += 1) {
      const at = new Date(now);
      at.setDate(now.getDate() + offset);
      at.setHours(slot.hour, slot.minute, 0, 0);
      if (!slot.days.includes(at.getDay()) || at <= now) continue;
      if (!best || at < best.at) best = { ...slot, at };
      break;
    }
  }
  return best ?? { at: new Date(now.getTime() + 60_000), title: "Discover", body: "Open Discover.", tab: "discover", days: [], hour: 0, minute: 0 };
}

export function deliverWeeklyCheckIn(now = new Date()): boolean {
  const raw = localStorage.getItem(CHECKIN_KEY);
  const last = raw == null || raw === "" ? null : Number(raw);
  const recorded = last != null && Number.isFinite(last) ? last : null;
  const slot = latestSaturdayAfternoon(now);
  if (!weeklyDue(now, recorded) || now.getTime() < slot.getTime()) return false;
  if (recorded != null && recorded >= slot.getTime()) return false;
  pushInbox({ title: WEEKLY_TITLE, body: WEEKLY_BODY, tab: "questy", prompt: weeklyPrompt(now) });
  localStorage.setItem(CHECKIN_KEY, String(now.getTime()));
  return true;
}

export function recordMetricSnapshot(next: MetricSnapshot): ReturnType<typeof metricAlert> {
  const previous: Partial<Record<keyof MetricSnapshot, number | null>> = {};
  for (const key of Object.keys(METRIC_KEYS) as (keyof MetricSnapshot)[]) {
    const raw = localStorage.getItem(METRIC_KEYS[key]);
    previous[key] = raw == null || raw === "" ? null : Number(raw);
  }
  const alert = metricAlert(previous, next);
  for (const key of Object.keys(METRIC_KEYS) as (keyof MetricSnapshot)[]) {
    localStorage.setItem(METRIC_KEYS[key], String(next[key]));
  }
  return alert;
}
