import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { createPromotedPostFn, listDailyRevenueSettingsFn } from "@/lib/news/daily-revenue-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";

export const Route = createFileRoute("/promote")({
  loader: async () => {
    const [home, settings] = await Promise.all([
      getHome(),
      listDailyRevenueSettingsFn().catch(() => ({ settings: [] })),
    ]);
    const cfg = (settings.settings || []).find((s: any) => s.feature_key === "promoted_post");
    return { chrome: home.chrome, cfg };
  },
  head: () => ({
    meta: [
      { title: "Promotions Desk — Creator & Business Promotions · LedgerlinePress" },
      {
        name: "description",
        content: "Sponsored posts, featured campaigns, and promotional packages for creators and businesses.",
      },
    ],
  }),
  component: PromotePage,
});

function PromotePage() {
  const { chrome, cfg } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [msg, setMsg] = useState("");
  const disabled = cfg && cfg.enabled === false;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setMsg("Sign in first.");
      return;
    }
    try {
      const res = await createPromotedPostFn({ data: { title, body, imageUrl, linkUrl } });
      setOrderId(res.orderId);
      setAmount(res.amountCents);
      setMsg("Complete payment to go live for 24 hours.");
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-xl px-3 py-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-claret">LedgerlinePress</p>
        <h1 className="mt-1 font-serif text-3xl">Promotions Desk</h1>
        <p className="mt-2 text-sm text-mute">
          Creator and business promotions — boost a post on home and feed for 24 hours.
          {cfg ? ` From KSh ${(Number(cfg.price_cents || 0) / 100).toLocaleString()}.` : ""}
        </p>
        {disabled ? (
          <p className="mt-4 text-sm text-amber-800">This feature is disabled by LedgerlinePress.</p>
        ) : !user ? (
          <p className="mt-4 text-sm">
            <Link to="/join" className="underline text-teal-800">
              Sign in
            </Link>{" "}
            to promote.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            <input
              className={inputClass + " w-full"}
              required
              placeholder="Headline"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              className={areaClass + " w-full"}
              rows={3}
              placeholder="Body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <input
              className={inputClass + " w-full"}
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <input
              className={inputClass + " w-full"}
              placeholder="Link URL"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
            />
            <button type="submit" className={btnClass}>
              Continue to pay
            </button>
          </form>
        )}
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
        {orderId && amount > 0 ? (
          <div className="mt-4">
            <PaymentOptionsPanel
              featureKey="promoted_post"
              amountCents={amount}
              refId={orderId}
              description="Promoted post 24h"
            />
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}
