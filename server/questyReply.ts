import { QUESTY_SYSTEM_PROMPT } from "./questySystemPrompt.js";

export type QuestyApiReply = {
  text: string;
  prompt?: { category: string; question: string; options: string[]; questions: { question: string; options: string[] }[] };
  tool?: { id: string; inputs: string[] };
};

const TOOLS = ["sat", "compare", "aid", "essays", "schedule", "plan", "major", "odds", "foryou"];

const CATEGORIES = ["Academics", "Testing", "Extracurriculars", "Essays", "Recommendations", "Colleges", "Aid"];

export function parseQuestyReply(content: string): QuestyApiReply | null {
  const trimmed = content.trim();
  if (!trimmed) return null;
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) return trimmed.length >= 12 ? { text: trimmed } : null;
  let data: unknown;
  try {
    data = JSON.parse(content.slice(start, end + 1));
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  const text = typeof record.text === "string" ? record.text.trim() : "";
  const nested = record.prompt && typeof record.prompt === "object" ? (record.prompt as Record<string, unknown>) : record;
  const category = typeof nested.category === "string" && CATEGORIES.includes(nested.category.trim()) ? nested.category.trim() : "";
  const questions = readQuestions(nested);
  const tool = readTool(record.tool);
  if (!text) {
    const plain = content.trim();
    if (plain.length >= 12 && !plain.startsWith("{") && !plain.startsWith("[")) return { text: plain };
    return null;
  }
  const base = tool ? { text, tool } : { text };
  if (!category || !questions.length || record.prompt === null) return base;
  return { ...base, prompt: { category, question: questions[0].question, options: questions[0].options, questions } };
}

function readTool(value: unknown): { id: string; inputs: string[] } | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const id = typeof record.id === "string" ? record.id.trim() : "";
  if (!TOOLS.includes(id)) return undefined;
  const inputs = Array.isArray(record.inputs)
    ? record.inputs.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim()).slice(0, 2)
    : [];
  return { id, inputs };
}

function readQuestions(source: Record<string, unknown>): { question: string; options: string[] }[] {
  const rows = Array.isArray(source.questions) ? source.questions : [source];
  const questions = rows.map((row) => {
    if (!row || typeof row !== "object") return null;
    const item = row as Record<string, unknown>;
    const question = typeof item.question === "string" ? item.question.trim() : "";
    const options = Array.isArray(item.options)
      ? item.options.filter((option): option is string => typeof option === "string" && option.trim().length > 0).map((option) => option.trim()).slice(0, 6)
      : [];
    return question && options.length >= 2 ? { question, options } : null;
  }).filter((item): item is { question: string; options: string[] } => item != null);
  return questions.slice(0, 4);
}

export async function completeQuesty(
  keys: { openai?: string; deepseek?: string },
  body: { text?: string; history?: { role?: string; text?: string }[]; profile?: unknown },
): Promise<QuestyApiReply> {
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) throw new Error("empty");
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const messages = [
    { role: "system", content: QUESTY_SYSTEM_PROMPT },
    { role: "system", content: `Student profile JSON:\n${JSON.stringify(body.profile ?? {})}` },
    ...history
      .filter((message) => (message.role === "user" || message.role === "questy") && typeof message.text === "string" && message.text.trim())
      .map((message) => ({ role: message.role === "questy" ? "assistant" : "user", content: message.text!.trim() })),
  ];
  if (messages[messages.length - 1]?.content !== text) messages.push({ role: "user", content: text });
  const tryOpenAI = Boolean(keys.openai) && Date.now() > openaiPausedUntil;
  const openai = tryOpenAI && keys.openai ? providerReply("openai", keys.openai, messages) : null;
  const deepseek = keys.deepseek ? providerReply("deepseek", keys.deepseek, messages) : null;
  if (openai) {
    try {
      return await openai;
    } catch (error) {
      if (error instanceof Error && error.message.includes("429")) openaiPausedUntil = Date.now() + 10 * 60 * 1000;
      if (!deepseek) throw error;
    }
  }
  if (!deepseek) throw new Error("unconfigured");
  return deepseek;
}

let openaiPausedUntil = 0;

async function providerReply(provider: "openai" | "deepseek", key: string, messages: { role: string; content: string }[]): Promise<QuestyApiReply> {
  const reply = parseQuestyReply(await chatCompletion(provider, key, messages));
  if (reply) return reply;
  const second = parseQuestyReply(await chatCompletion(provider, key, messages));
  if (!second) throw new Error("unreadable");
  return second;
}

async function chatCompletion(provider: "openai" | "deepseek", key: string, messages: { role: string; content: string }[]): Promise<string> {
  const structured = await requestCompletion(provider, key, messages, true);
  if (structured.trim()) return structured;
  return requestCompletion(provider, key, messages, false);
}

async function requestCompletion(provider: "openai" | "deepseek", key: string, messages: { role: string; content: string }[], json: boolean): Promise<string> {
  const openai = provider === "openai";
  const response = await fetch(openai ? "https://api.openai.com/v1/chat/completions" : "https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: openai ? "gpt-6-luna" : "deepseek-chat",
      ...(openai ? { reasoning_effort: "none" } : {}),
      ...(json ? { response_format: { type: "json_object" } } : {}),
      messages,
    }),
  });
  if (!response.ok) throw new Error(`${provider} ${response.status}`);
  const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return payload.choices?.[0]?.message?.content ?? "";
}
