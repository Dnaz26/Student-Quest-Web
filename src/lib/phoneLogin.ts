const FUNCTION_URL = "https://zxqvhyqvcwwgavxabrog.supabase.co/functions/v1/studentquest-web-login";

export type LoginTicket = {
  ticketId: string;
  pollSecret: string;
  expiresAt: number;
  qrPayload: string;
};

export type ClaimResult =
  | { status: "pending" }
  | { status: "expired" }
  | { status: "ready"; tokenHash: string };

function anonKey(): string {
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!key) throw new Error("missing anon");
  return key;
}

async function postLogin(body: Record<string, string>, signal: AbortSignal): Promise<Response> {
  return fetch(FUNCTION_URL, {
    method: "POST",
    signal,
    headers: {
      apikey: anonKey(),
      Authorization: `Bearer ${anonKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export async function createLoginTicket(signal: AbortSignal): Promise<LoginTicket> {
  const response = await postLogin({ action: "create" }, signal);
  if (!response.ok) throw new Error("create");
  const body = (await response.json()) as Record<string, unknown>;
  const ticketId = typeof body.ticket_id === "string" ? body.ticket_id : "";
  const pollSecret = typeof body.poll_secret === "string" ? body.poll_secret : "";
  const expiresAt = typeof body.expires_at === "string" ? Date.parse(body.expires_at) : Number.NaN;
  const qrPayload = typeof body.qr_payload === "string" ? body.qr_payload : "";
  if (!ticketId || !pollSecret || !Number.isFinite(expiresAt) || !qrPayload.startsWith("studentquest://web-login?ticket=")) {
    throw new Error("create");
  }
  return { ticketId, pollSecret, expiresAt, qrPayload };
}

export async function claimLoginTicket(ticket: LoginTicket, signal: AbortSignal): Promise<ClaimResult> {
  const response = await postLogin(
    { action: "claim", ticket_id: ticket.ticketId, poll_secret: ticket.pollSecret },
    signal,
  );
  if (response.status === 410) return { status: "expired" };
  let body: Record<string, unknown>;
  try {
    body = (await response.json()) as Record<string, unknown>;
  } catch {
    throw new Error("claim");
  }
  if (body.status === "expired") return { status: "expired" };
  if (!response.ok) throw new Error("claim");
  if (body.status === "pending") return { status: "pending" };
  if (body.status === "ready" && body.otp_type === "email" && typeof body.token_hash === "string" && body.token_hash) {
    return { status: "ready", tokenHash: body.token_hash };
  }
  throw new Error("claim");
}

export function waitForPoll(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}
