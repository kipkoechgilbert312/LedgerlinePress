import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  listDailyRevenueSettingsFn,
  adminSetDailyRevenueSettingFn,
  adminListDailyRevenueOrdersFn,
  adminSaveDailyQuizFn,
  adminSettleDailyQuizFn,
  getTodayQuizFn,
} from "@/lib/news/daily-revenue-function";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/desk/daily-revenue")({
  component: DeskDailyRevenue,
});

function DeskDailyRevenue() {
  const [settings, setSettings] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [quiz, setQuiz] = useState<any>(null);
  const [qTitle, setQTitle] = useState("Daily quiz");
  const [qQuestion, setQQuestion] = useState("");
  const [qOpts, setQOpts] = useState("A\nB\nC\nD");
  const [msg, setMsg] = useState("");

  async function reload() {
    const [s, o, t] = await Promise.all([
      listDailyRevenueSettingsFn(),
      adminListDailyRevenueOrdersFn().catch(() => ({ orders: [] })),
      getTodayQuizFn().catch(() => ({ quiz: null })),
    ]);
    setSettings(s.settings || []);
    setOrders(o.orders || []);
    setQuiz(t.quiz);
  }

  useEffect(() => {
    void reload().catch(() => undefined);
  }, []);

  async function toggle(key: string, enabled: boolean) {
    await adminSetDailyRevenueSettingFn({ data: { featureKey: key, enabled } });
    setMsg(`${key} ${enabled ? "enabled" : "disabled"}`);
    await reload();
  }

  async function setPrice(key: string, priceKes: string) {
    const cents = Math.round(parseFloat(priceKes || "0") * 100);
    await adminSetDailyRevenueSettingFn({ data: { featureKey: key, priceCents: cents } });
    setMsg(`Updated price for ${key}`);
    await reload();
  }

  async function saveQuiz(e: React.FormEvent) {
    e.preventDefault();
    const options = qOpts.split("\n").map((l, i) => ({ id: `o${i + 1}`, label: l.trim(), correct: i === 0 })).filter((o) => o.label);
    await adminSaveDailyQuizFn({ data: { title: qTitle, question: qQuestion, options } });
    setMsg("Quiz saved for today");
    await reload();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-2xl">Daily revenue features</h1>
      <p className="mt-1 text-sm text-mute">Enable/disable each product and set base prices (KES). Payments use M-Pesa STK / wallet via feature keys.</p>
      {msg ? <p className="mt-2 text-sm text-green-800">{msg}</p> : null}

      <ul className="mt-6 space-y-3">
        {settings.map((s) => (
          <li key={s.feature_key} className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong>{s.label || s.feature_key}</strong>
                <p className="text-xs text-mute">{s.description}</p>
                <p className="text-xs mt-1">KSh {(Number(s.price_cents || 0) / 100).toLocaleString()} · {s.duration_hours}h default</p>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  className={inputClass + " w-24"}
                  type="number"
                  defaultValue={Number(s.price_cents || 0) / 100}
                  onBlur={(e) => void setPrice(s.feature_key, e.target.value)}
                  title="Price KES"
                />
                <button type="button" className={btnClass + " text-xs"} onClick={() => void toggle(s.feature_key, !s.enabled)}>
                  {s.enabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-serif text-xl">Today&apos;s quiz</h2>
      {quiz ? (
        <p className="text-sm text-mute mt-1">
          Live: {quiz.question} · pot KSh {((quiz.potCents || 0) / 100).toLocaleString()} · {quiz.entrantCount} entrants
          {quiz.id ? (
            <button type="button" className="ml-2 underline text-teal-800" onClick={() => void adminSettleDailyQuizFn({ data: { quizId: quiz.id } }).then(() => reload())}>
              Settle now
            </button>
          ) : null}
        </p>
      ) : null}
      <form onSubmit={saveQuiz} className="mt-3 space-y-2 rounded border border-line p-3">
        <input className={inputClass + " w-full"} value={qTitle} onChange={(e) => setQTitle(e.target.value)} placeholder="Title" />
        <input className={inputClass + " w-full"} required value={qQuestion} onChange={(e) => setQQuestion(e.target.value)} placeholder="Question" />
        <textarea className={areaClass + " w-full"} rows={4} value={qOpts} onChange={(e) => setQOpts(e.target.value)} placeholder="Options one per line (first = correct for settle)" />
        <button type="submit" className={btnClass}>Save today&apos;s quiz</button>
      </form>

      <h2 className="mt-10 font-serif text-xl">Recent orders</h2>
      <ul className="mt-2 max-h-64 overflow-y-auto space-y-1 text-sm">
        {orders.map((o) => (
          <li key={o.kind + o.id} className="flex justify-between border-b border-line py-1">
            <span>{o.kind} · {o.status}</span>
            <span>KSh {(Number(o.amount_cents || 0) / 100).toLocaleString()}</span>
          </li>
        ))}
        {!orders.length ? <li className="text-mute">No orders yet</li> : null}
      </ul>
    </div>
  );
}
