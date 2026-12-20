/**
 * Timed screening with anti-cheat event collection (blur, paste, visibility).
 * Requires a real applicationId; one answer per question per application.
 */
import { useEffect, useRef, useState } from "react";
import {
  listScreeningQuestionsFn,
  submitScreeningAnswerFn,
} from "@/lib/news/employer-dashboard-function";
import { btnClass, inputClass } from "@/components/ui";

export function ScreeningAttempt({
  jobId,
  applicationId,
}: {
  jobId: string;
  applicationId: string;
}) {
  const [questions, setQuestions] = useState<any[]>([]);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [left, setLeft] = useState(120);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const blurCount = useRef(0);
  const pasteCount = useRef(0);
  const tabHidden = useRef(0);
  const focusLossMs = useRef(0);
  const blurAt = useRef<number | null>(null);
  const started = useRef(Date.now());

  useEffect(() => {
    if (!jobId || !applicationId) {
      setErr("Application is required to start screening.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setErr("");
    void listScreeningQuestionsFn({ data: { jobId } })
      .then((r) => {
        const list = Array.isArray(r) ? r : [];
        setQuestions(list);
        if (list[0]) setLeft(Number(list[0].time_limit_seconds) || 120);
        if (!list.length) setMsg("No screening questions for this job.");
      })
      .catch((e) => setErr(e instanceof Error ? e.message : "Could not load questions"))
      .finally(() => setLoading(false));
  }, [jobId, applicationId]);

  useEffect(() => {
    const onBlur = () => {
      blurCount.current += 1;
      blurAt.current = Date.now();
    };
    const onFocus = () => {
      if (blurAt.current) {
        focusLossMs.current += Date.now() - blurAt.current;
        blurAt.current = null;
      }
    };
    const onVis = () => {
      if (document.hidden) tabHidden.current += 1;
    };
    const onPaste = () => {
      pasteCount.current += 1;
    };
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("paste", onPaste);
    };
  }, []);

  useEffect(() => {
    if (!questions[idx]) return;
    setLeft(Number(questions[idx].time_limit_seconds) || 120);
    started.current = Date.now();
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [idx, questions]);

  async function submit() {
    if (busy || done) return;
    const q = questions[idx];
    if (!q) return;
    if (!applicationId) {
      setErr("Application is required.");
      return;
    }
    const text = answer.trim();
    if (!text) {
      setErr("Please enter an answer.");
      return;
    }
    setBusy(true);
    setErr("");
    setMsg("");
    const timeTaken = Math.round((Date.now() - started.current) / 1000);
    try {
      const r = await submitScreeningAnswerFn({
        data: {
          questionId: q.id,
          jobId,
          applicationId,
          answer: text,
          timeTakenSeconds: timeTaken,
          blurCount: blurCount.current,
          pasteCount: pasteCount.current,
          tabHiddenCount: tabHidden.current,
          focusLossMs: focusLossMs.current,
        },
      });
      setMsg(
        r?.flagged
          ? "Answer submitted. The employer may review integrity flags."
          : "Answer submitted.",
      );
      setAnswer("");
      blurCount.current = 0;
      pasteCount.current = 0;
      tabHidden.current = 0;
      focusLossMs.current = 0;
      if (idx + 1 < questions.length) {
        setIdx(idx + 1);
      } else {
        setDone(true);
        setMsg("Screening complete. Thank you.");
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Submit failed");
    } finally {
      setBusy(false);
    }
  }

  if (!applicationId) {
    return (
      <p className="text-sm text-red-700">
        Screening requires a valid job application.
      </p>
    );
  }
  if (loading) {
    return <p className="text-sm text-mute">Loading screening questions…</p>;
  }
  if (err && !questions.length) {
    return <p className="text-sm text-red-700">{err}</p>;
  }
  if (!questions.length) {
    return <p className="text-sm text-mute">{msg || "No screening questions."}</p>;
  }
  if (done) {
    return <p className="text-sm font-medium text-emerald-800">{msg || "Screening complete."}</p>;
  }

  const q = questions[idx];
  return (
    <div className="space-y-3 rounded-xl border border-line bg-card p-4">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-semibold">
          Question {idx + 1} of {questions.length}
        </span>
        <span className={left <= 10 ? "font-semibold text-red-700" : "text-mute"}>
          {left}s left
        </span>
      </div>
      <p className="text-sm">{q.question}</p>
      <textarea
        className={inputClass + " min-h-[120px] w-full"}
        value={answer}
        onChange={(e) => setAnswer(e.target.value.slice(0, 5000))}
        placeholder="Your answer"
        disabled={busy || left === 0}
        maxLength={5000}
      />
      {err ? <p className="text-sm text-red-700">{err}</p> : null}
      {msg ? <p className="text-sm text-emerald-800">{msg}</p> : null}
      <button
        type="button"
        className={btnClass}
        disabled={busy || !answer.trim()}
        onClick={() => void submit()}
      >
        {busy ? "Submitting…" : left === 0 ? "Submit (time up)" : "Submit answer"}
      </button>
    </div>
  );
}
