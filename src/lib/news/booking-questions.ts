/**
 * Event-specific booking questions (EventsHub procedure, section 4). The organiser sets up
 * to eight questions, each a short text answer or a single choice. Pure: validates the
 * questions an organiser writes and the answers a buyer gives.
 */

export type BookingQuestion = { id: string; label: string; type: "text" | "choice"; required: boolean; options: string[] };

export const MAX_QUESTIONS = 8;
export const MAX_ANSWER = 300;

/** Cleans organiser input. Invalid questions are dropped, and ids are made unique. */
export function sanitizeQuestions(input: unknown): BookingQuestion[] {
  if (!Array.isArray(input)) return [];
  const out: BookingQuestion[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    if (out.length >= MAX_QUESTIONS) break;
    if (!raw || typeof raw !== "object") continue;
    const o = raw as Record<string, unknown>;
    const label = String(o.label || "").trim().slice(0, 120);
    if (!label) continue;
    const type = o.type === "choice" ? "choice" : "text";
    const options = Array.isArray(o.options) ? o.options.map((x) => String(x).trim().slice(0, 80)).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).slice(0, 10) : [];
    if (type === "choice" && options.length < 2) continue;
    let id = String(o.id || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || label.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "question";
    while (seen.has(id)) id = `${id}-${out.length + 1}`;
    seen.add(id);
    out.push({ id, label, type, required: o.required === true, options: type === "choice" ? options : [] });
  }
  return out;
}

export type AnswerCheck = { ok: true; clean: Record<string, string> } | { ok: false; errors: Record<string, string> };

/** Checks a buyer's answers against the questions. Only the event's own questions are kept. */
export function validateAnswers(questions: readonly BookingQuestion[], answers: unknown): AnswerCheck {
  const given = answers && typeof answers === "object" ? (answers as Record<string, unknown>) : {};
  const clean: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const q of questions) {
    const raw = typeof given[q.id] === "string" ? String(given[q.id]).trim() : "";
    if (!raw) {
      if (q.required) errors[q.id] = "This question is required.";
      continue;
    }
    if (raw.length > MAX_ANSWER) {
      errors[q.id] = `Keep the answer under ${MAX_ANSWER} characters.`;
      continue;
    }
    if (q.type === "choice" && !q.options.includes(raw)) {
      errors[q.id] = "Choose one of the options.";
      continue;
    }
    clean[q.id] = raw;
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, clean };
}
