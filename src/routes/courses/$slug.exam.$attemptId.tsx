import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getExamAttemptFn, submitExamFn } from "@/lib/news/api-functions";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/courses/$slug/exam/$attemptId")({
  loader: async ({ params }) => {
    const home = await getHome();
    try {
      const data = await getExamAttemptFn({ data: { attemptId: params.attemptId } });
      return { chrome: home.chrome, ...data, slug: params.slug, attemptId: params.attemptId, error: null };
    } catch (e: any) {
      return {
        chrome: home.chrome,
        attempt: null,
        questions: [],
        exam: null,
        slug: params.slug,
        attemptId: params.attemptId,
        error: String(e?.message || e),
      };
    }
  },
  component: ExamPage,
});

function ExamPage() {
  const { chrome, attempt, questions, exam, slug, attemptId, error } = Route.useLoaderData();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(error || "");

  useEffect(() => {
    if (!attempt?.ends_at) return;
    const tick = () => {
      const ms = new Date(attempt.ends_at).getTime() - Date.now();
      setLeft(Math.max(0, Math.floor(ms / 1000)));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [attempt?.ends_at]);

  if (!attempt) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-lg px-3 py-12 text-center">
          <p className="text-mute">{err || "Exam attempt not found."}</p>
          <Link to="/courses/$slug/learn" params={{ slug }} className="mt-4 inline-block text-claret underline">
            Back to learn
          </Link>
        </div>
      </SiteFrame>
    );
  }

  if (attempt.status !== "in_progress" || result) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-lg px-3 py-10 text-center">
          <h1 className="font-serif text-2xl text-claret">Exam result</h1>
          {result ? (
            <>
              <p className="mt-4 text-3xl font-bold">{result.scorePercent}%</p>
              <p className="mt-2 text-sm">{result.message}</p>
              <p className="text-sm text-mute">Required: {result.passPercent}%</p>
            </>
          ) : (
            <p className="mt-4 text-sm text-mute">
              This attempt is closed
              {attempt.score_percent != null ? ` · Score ${attempt.score_percent}%` : ""}.
            </p>
          )}
          <Link to="/courses/$slug/learn" params={{ slug }} className={btnClass + " mt-6 inline-block"}>
            Back to learning path
          </Link>
        </div>
      </SiteFrame>
    );
  }

  const mm = Math.floor(left / 60);
  const ss = left % 60;

  async function submit() {
    setBusy(true);
    setErr("");
    try {
      const res = await submitExamFn({ data: { attemptId, answers } });
      setResult(res);
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl px-3 py-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <h1 className="font-serif text-xl text-claret">{exam?.title || "Exam"}</h1>
          <p className={`font-mono text-lg font-bold ${left < 60 ? "text-red-600" : "text-ink"}`}>
            {mm}:{ss.toString().padStart(2, "0")}
          </p>
        </div>
        <p className="mt-2 text-xs text-mute">Submit before the timer ends.</p>

        <ol className="mt-6 space-y-6">
          {(questions || []).map((q: any, i: number) => (
            <li key={q.id} className="rounded-xl border border-line bg-card p-4">
              <p className="font-semibold text-sm">
                {i + 1}. {q.prompt}
              </p>
              <ul className="mt-3 space-y-2">
                {(q.choices || []).map((ch: string, ci: number) => (
                  <li key={ci}>
                    <label className="flex cursor-pointer items-start gap-2 text-sm">
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === ci}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: ci }))}
                      />
                      <span>{ch}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        {err ? <p className="mt-4 text-sm text-claret">{err}</p> : null}
        <button type="button" className={btnClass + " mt-6"} disabled={busy || left === 0} onClick={() => void submit()}>
          {busy ? "Submitting…" : "Submit exam"}
        </button>
      </div>
    </SiteFrame>
  );
}
