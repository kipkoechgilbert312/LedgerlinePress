import { useState } from "react";
import { submitQuizFn, type Quiz } from "@/lib/news/varient-parity";

export function QuizPlayer({ quiz }: { quiz: Quiz }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    score: number;
    totalQuestions: number;
    result: { title: string; description: string } | null;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit() {
    setBusy(true);
    setErr("");
    try {
      const voterKey =
        typeof window !== "undefined"
          ? localStorage.getItem("ll_vid") || crypto.randomUUID()
          : crypto.randomUUID();
      if (typeof window !== "undefined") localStorage.setItem("ll_vid", voterKey);
      const res = await submitQuizFn({ data: { quizId: quiz.id, voterKey, answers } });
      if (!res.ok) {
        setErr(res.error || "Could not submit");
        return;
      }
      setResult({
        score: res.score,
        totalQuestions: res.totalQuestions,
        result: res.result ? { title: res.result.title, description: res.result.description } : null,
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <div className="my-8 rounded-xl border border-line bg-card p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-claret">Quiz result</p>
        <h2 className="mt-2 font-serif text-2xl font-semibold">
          {result.result?.title || `Score: ${result.score} / ${result.totalQuestions}`}
        </h2>
        {result.result?.description ? (
          <p className="mt-3 text-sm text-mute">{result.result.description}</p>
        ) : (
          <p className="mt-3 text-sm">
            You got <strong>{result.score}</strong> of <strong>{result.totalQuestions}</strong> correct.
          </p>
        )}
        <button
          type="button"
          className="mt-4 rounded-lg bg-claret px-4 py-2 text-sm font-medium text-white"
          onClick={() => {
            setResult(null);
            setAnswers({});
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="my-8 space-y-6 rounded-xl border border-line bg-card p-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-claret">
          {quiz.quizType === "personality" ? "Personality quiz" : "Trivia quiz"}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold">{quiz.title}</h1>
        {quiz.description ? <p className="mt-2 text-sm text-mute">{quiz.description}</p> : null}
      </div>
      {quiz.questions.map((q, qi) => (
        <fieldset key={q.id} className="rounded-lg border border-line p-4">
          <legend className="px-1 text-sm font-semibold">
            {qi + 1}. {q.text}
          </legend>
          <div className="mt-3 space-y-2">
            {q.options.map((o) => (
              <label key={o.id} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name={q.id}
                  value={o.id}
                  checked={answers[q.id] === o.id}
                  onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                  className="accent-claret"
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {err ? <p className="text-sm text-red-600">{err}</p> : null}
      <button
        type="button"
        disabled={busy || Object.keys(answers).length < quiz.questions.length}
        onClick={onSubmit}
        className="rounded-lg bg-claret px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
      >
        {busy ? "Submitting…" : "See results"}
      </button>
    </div>
  );
}
