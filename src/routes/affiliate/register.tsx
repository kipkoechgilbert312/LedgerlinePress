import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { applyAffiliateFn } from "@/lib/affiliate/server-functions";

export const Route = createFileRoute("/affiliate/register")({
  head: () => ({
    meta: [{ title: "Apply as affiliate · LedgerlinePress" }, { name: "robots", content: "noindex" }],
  }),
  component: AffiliateRegister,
});

function AffiliateRegister() {
  const { user } = useCurrentUserState();
  const nav = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [terms, setTerms] = useState(false);
  const [msg, setMsg] = useState("");

  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-10">
          <p>Create or sign in to your affiliate account to apply.</p>
          <Link to="/register/affiliate" className="text-claret text-sm underline">Register as affiliate</Link>{" "}
          <Link to="/login/affiliate" className="text-claret text-sm underline">Sign in</Link>
          <Link to="/affiliate" className="text-claret text-sm">
            ← Back
          </Link>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-md px-4 py-8 space-y-4">
        <h1 className="font-serif text-2xl">Affiliate application</h1>
        {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
        <label className="block text-sm">
          Display name
          <input className={inputClass + " mt-1"} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </label>
        <label className="block text-sm">
          Contact email
          <input className={inputClass + " mt-1"} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm">
          M-Pesa phone (payout)
          <input className={inputClass + " mt-1"} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07…" />
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
          <span>
            I accept the{" "}
            <Link to="/affiliate/terms" className="text-claret">
              programme terms
            </Link>{" "}
            and will disclose that I may earn commissions.
          </span>
        </label>
        <button
          type="button"
          className={btnClass + " bg-claret text-white"}
          onClick={() =>
            void applyAffiliateFn({
              data: {
                displayName,
                contactEmail: email,
                payoutMethod: "mpesa",
                payoutDetails: { phone },
                termsAccepted: terms,
              },
            })
              .then((r) => {
                setMsg(r.message);
                if (r.affiliate?.status === "approved" || r.affiliate?.status === "pending") {
                  setTimeout(() => nav({ to: "/affiliate/dashboard" }), 800);
                }
              })
              .catch((e) => setMsg(e?.message || "Failed"))
          }
        >
          Submit application
        </button>
      </div>
    </SiteFrame>
  );
}
