import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { getTodayQuizFn, enterDailyQuizFn } from "@/lib/news/daily-revenue-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/quiz")({
  loader: async () => {
    const [home, q] = await Promise.all([getHome(), getTodayQuizFn().catch(() => ({ quiz: null }))]);
    return { chrome: home.chrome, quiz: q.quiz };
  },
  head: () => ({ meta: [{ title: "Pulse — Polls, Quizzes & Opinion · LedgerlinePress" }] }),
  component: QuizPage,
});

function QuizPage() {
  const { chrome, quiz: initial } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [quiz, setQuiz] = useState(initial);
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const t = setInterval(() => {
      void getTodayQuizFn().then((r) => setQuiz(r.quiz)).catch(() => undefined);
    }, 20000);
    return () => clearInterval(t);
  }, []);

  async function enter(optionId: string) {
    if (!user || !quiz) { setMsg("Sign in to enter."); return; }
    try {
      const res = await enterDailyQuizFn({ data: { quizId: quiz.id, optionId } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg("Pay entry fee to lock your answer.");
    } catch (e: any) {
      setMsg(e?.message || "Could not enter");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-xl px-3 py-8">
        <h1 className="font-serif text-3xl">Pulse</h1>
        {!quiz ? (
          <p className="mt-4 text-sm text-mute">No quiz today. Check back later.</p>
        ) : (
          <>
            <p className="mt-2 text-lg">{quiz.question}</p>
            <p className="mt-1 text-xs text-mute">
              Entry KSh {((quiz.entryPriceCents || 0) / 100).toLocaleString()} · Pot KSh {((quiz.potCents || 0) / 100).toLocaleString()} · {quiz.entrantCount || 0} entrants
            </p>
            <ul className="mt-6 space-y-2">
              {(quiz.options || []).map((o: any) => (
                <li key={o.id}>
                  <button type="button" className={btnClass + " w-full text-left"} onClick={() => void enter(o.id)} disabled={quiz.status !== "open"}>
                    {o.label}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {!user ? <p className="mt-4 text-sm"><Link to="/join" className="underline text-teal-800">Sign in</Link> to play.</p> : null}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel featureKey="daily_quiz" amountCents={amount} refId={orderId} description="Daily quiz entry" />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}
