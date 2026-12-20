import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import {
  getHome,
  getCourseLearningFn,
  getCourseLearningPublicFn,
  markNoteCompleteFn,
  startExamFn,
  issueCertificateFn,
  markCoursePaidFn,
  getFeaturePaymentMethodsFn,
} from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { PageAd } from "@/components/page-ad";
import { MpesaStkPrompt } from "@/components/mpesa-stk-prompt";

export const Route = createFileRoute("/courses/$slug/learn")({
  loader: async ({ params }) => {
    const home = await getHome();
    let learning: any = null;
    try {
      learning = await getCourseLearningFn({ data: { slug: params.slug } });
    } catch {
      learning = await getCourseLearningPublicFn({ data: { slug: params.slug } });
    }
    const pay = await getFeaturePaymentMethodsFn({ data: { featureKey: "courses" } });
    return { chrome: home.chrome, learning, methods: pay.methods, slug: params.slug };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.learning?.course?.title || "Course"} · Learn · Ledgerline` }],
  }),
  component: LearnPage,
});

function LearnPage() {
  const { chrome, learning: initial, methods, slug } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [learning, setLearning] = useState(initial);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      const l = await getCourseLearningFn({ data: { slug } });
      setLearning(l);
    } catch (e: any) {
      setNote(String(e?.message || e));
    }
  }

  if (!learning?.course) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center text-mute">Course not found.</p>
      </SiteFrame>
    );
  }

  const c = learning.course;
  const accessMode = c.access_mode || "pay_first";
  const price = c.price_cents || 0;

  async function markPaid() {
    if (!user) {
      setNote("Sign in first.");
      return;
    }
    setBusy(true);
    try {
      await markCoursePaidFn({
        data: { courseId: c.id, method: "manual", paidCents: price },
      });
      setNote("Access granted. You can continue learning.");
      await refresh();
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function completeNote(noteId: string) {
    setBusy(true);
    try {
      await markNoteCompleteFn({ data: { noteId } });
      await refresh();
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function startExam(examId: string) {
    setBusy(true);
    try {
      const res = await startExamFn({ data: { examId } });
      window.location.href = `/courses/${slug}/exam/${res.attemptId}`;
    } catch (e: any) {
      setNote(String(e?.message || e));
      setBusy(false);
    }
  }

  async function getCert() {
    setBusy(true);
    try {
      const res = await issueCertificateFn({ data: { courseId: c.id } });
      if (res.certificate?.certificate_code) {
        window.location.href = `/courses/certificate/${res.certificate.certificate_code}`;
      }
    } catch (e: any) {
      setNote(String(e?.message || e));
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-2xl px-3 py-10 text-center">
          <h1 className="font-serif text-2xl text-claret">{c.title}</h1>
          <p className="mt-2 text-sm text-mute">
            {(learning.notesCount ?? learning.notes?.length) || 0} notes ·{" "}
            {(learning.examsCount ?? learning.exams?.length) || 0} exam(s)
          </p>
          <p className="mt-4 text-sm">
            <Link to="/how-it-works/$key" params={{ key: "courses" }} className="text-claret underline">
              Click here to read how courses work
            </Link>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/join" className={btnClass}>
              Register to continue
            </Link>
            <Link to="/login" className="rounded-lg border border-line px-4 py-2 text-sm font-semibold">
              Sign in
            </Link>
          </div>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-3 py-8">
        <PageAd pageKey="learn" className="mb-4" />
        <Link to="/courses/$slug" params={{ slug }} className="text-sm text-claret">
          ← Course overview
        </Link>
        <h1 className="mt-2 font-serif text-3xl text-claret">{c.title}</h1>
        <p className="mt-1 text-sm text-mute">
          Mode: <strong>{accessMode === "study_first" ? "Study first" : "Pay first"}</strong>
          {" · "}Pass mark: {c.pass_percent || 70}%
          {price > 0 ? ` · KSh ${(price / 100).toLocaleString()}` : " · Free"}
        </p>
        <p className="mt-2">
          <Link
            to="/how-it-works/$key"
            params={{ key: "courses" }}
            className="text-sm font-semibold text-claret underline"
          >
            Click here to read how it works →
          </Link>
        </p>

        {/* Payment gate */}
        {price > 0 && !learning.accessNotes && accessMode === "pay_first" ? (
          <div className="mt-6 rounded-xl border border-claret/30 bg-claret/5 p-4">
            <p className="font-semibold">Payment required to unlock notes</p>
            <p className="mt-1 text-sm text-mute">
              Methods: {(methods || []).map((m: any) => m.method_code).join(", ") || "Contact LedgerlinePress"}
            </p>
            <button type="button" className={btnClass + " mt-3"} disabled={busy} onClick={() => void markPaid()}>
              Mark paid / unlock (after payment)
            </button>
            <div className="mt-4">
              <MpesaStkPrompt
                featureKey="courses"
                amountCents={price}
                refId={c.id}
                description="Course access"
                onPrompted={() => setNote("Complete the M-Pesa prompt on your phone. Access unlocks when payment confirms.")}
              />
            </div>
          </div>
        ) : null}

        {price > 0 && accessMode === "study_first" && learning.enrollment && !learning.enrollment.access_granted && !learning.enrollment.paid_cents ? (
          <div className="mt-4 rounded-lg border border-line bg-card p-3 text-sm text-mute">
            You can study notes free. Pay before the certificate (and exam if LedgerlinePress requires).{" "}
            <button type="button" className="font-semibold text-claret underline" disabled={busy} onClick={() => void markPaid()}>
              Unlock paid access
            </button>
          </div>
        ) : null}

        {note ? <p className="mt-3 text-sm text-claret">{note}</p> : null}

        {/* Notes */}
        <h2 className="mt-8 font-serif text-xl">Course notes</h2>
        {!learning.accessNotes ? (
          <p className="mt-2 text-sm text-mute">Unlock access to read notes.</p>
        ) : (
          <ol className="mt-3 space-y-2">
            {(learning.notes || []).map((n: any, i: number) => {
              const done = (learning.completedNoteIds || []).includes(n.id);
              return (
                <li
                  key={n.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-card px-3 py-2"
                >
                  <div>
                    <span className="text-xs text-mute">Lesson {i + 1}</span>
                    <p className="font-semibold text-sm">{n.title}</p>
                    <p className="text-xs text-mute">~{n.estimated_minutes || 5} min</p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to="/courses/$slug/note/$noteId"
                      params={{ slug, noteId: n.id }}
                      className="rounded border border-line px-3 py-1 text-xs font-semibold text-claret"
                    >
                      Read
                    </Link>
                    {!done ? (
                      <button
                        type="button"
                        className="rounded bg-claret px-3 py-1 text-xs font-semibold text-paper"
                        disabled={busy}
                        onClick={() => void completeNote(n.id)}
                      >
                        Mark done
                      </button>
                    ) : (
                      <span className="text-xs text-green-700">Completed</span>
                    )}
                  </div>
                </li>
              );
            })}
            {!learning.notes?.length ? (
              <p className="text-sm text-mute">No notes published yet.</p>
            ) : null}
          </ol>
        )}

        {/* Exams */}
        <h2 className="mt-10 font-serif text-xl">Exams</h2>
        <p className="text-sm text-mute">
          Timed. Pass mark {c.pass_percent || 70}%.{" "}
          {c.require_all_notes ? "Complete all notes first." : ""}
        </p>
        <ul className="mt-3 space-y-2">
          {(learning.exams || []).map((ex: any) => (
            <li key={ex.id} className="rounded-lg border border-line bg-card p-3">
              <p className="font-semibold">{ex.title}</p>
              <p className="text-xs text-mute">
                {ex.time_minutes || c.exam_time_minutes || 30} minutes · Pass {ex.pass_percent || c.pass_percent || 70}%
              </p>
              <button
                type="button"
                className={btnClass + " mt-2"}
                disabled={busy || !learning.accessExam || (c.require_all_notes && !learning.notesDone)}
                onClick={() => void startExam(ex.id)}
              >
                Start timed exam
              </button>
            </li>
          ))}
          {!learning.exams?.length ? (
            <p className="text-sm text-mute">No exams yet. LedgerlinePress can add or auto-generate from notes.</p>
          ) : null}
        </ul>

        {(learning.attempts || []).filter((a: any) => a.status !== "in_progress").length > 0 ? (
          <div className="mt-4 text-sm text-mute">
            Recent attempts:{" "}
            {learning.attempts
              .filter((a: any) => a.submitted_at)
              .slice(0, 3)
              .map((a: any) => `${a.score_percent}%${a.passed ? " (pass)" : ""}`)
              .join(" · ")}
          </div>
        ) : null}

        {/* Certificate */}
        {c.certificate_enabled ? (
          <div className="mt-10 rounded-xl border border-line bg-card p-4">
            <h2 className="font-serif text-xl text-claret">Certificate</h2>
            <p className="mt-1 text-sm text-mute">
              After notes + passing exam (min {c.pass_percent || 70}%), download your certificate stamped by the issuer set by LedgerlinePress.
            </p>
            {learning.certificate ? (
              <Link
                to="/courses/certificate/$code"
                params={{ code: learning.certificate.certificate_code }}
                className={btnClass + " mt-3 inline-block"}
              >
                View / download certificate
              </Link>
            ) : (
              <button type="button" className={btnClass + " mt-3"} disabled={busy} onClick={() => void getCert()}>
                Issue certificate
              </button>
            )}
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}
