/**
 * Public Community Reporter programme portal (footer / Me link).
 * Admin-managed copy preferred; professional defaults when empty.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, btnLine } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AuthModalTrigger } from "@/components/auth-modal";

export const Route = createFileRoute("/reporters/join")({
  head: () => ({
    meta: [
      {
        title: "Become a Community Reporter · LedgerlinePress",
      },
      {
        name: "description",
        content:
          "Tell important local stories, report community challenges, and earn from eligible published contributions as a LedgerlinePress Community Reporter.",
      },
    ],
  }),
  component: ReporterProgrammePortal,
});

type Copy = {
  communityReportersEnabled?: boolean;
  intro?: string;
  howItWorks?: string;
  whatYouReport?: string;
  howYouEarn?: string;
  terms?: string;
  guidelines?: string;
  currency?: string;
};

const DEFAULTS = {
  intro:
    "Become a LedgerlinePress Community Reporter. Tell important local stories, highlight community achievements, report challenges, inform the public and earn from eligible published contributions.",
  howItWorks: `1. Register for a Community Reporter account.
2. Complete your profile (county, town, categories).
3. Accept the editorial handbook.
4. Submit your application for verification.
5. After approval, start reporting.
6. Submit stories with photos where relevant.
7. Earn rewards for qualifying published contributions (when enabled by admin).`,
  whatYouReport: `Local governance · Community development · Education · Health · Agriculture · Business · Environment · Local sports · Human-interest stories · Community events · Public services · Local innovation`,
  howYouEarn: `Rewards (in KES) may apply for:
• Accepted and published original articles
• Exclusive community reports
• Approved photographic or video contributions
• Special reporting assignments
• Additional editorial incentives when configured

Amounts and eligibility are set by LedgerlinePress administrators. Rewards are payable only after editorial approval and publication. Earnings are not guaranteed.`,
  guidelines: `Accuracy and fact-checking · Original reporting only · No plagiarism · Respect copyright and image ownership · Obtain consent · Protect children and vulnerable people · Avoid defamation · Disclose conflicts of interest · Protect sources · Ethical photography · Personal safety in the field · Corrections when needed · No fabricated reporting · No bribery or paid manipulation`,
  terms: `Community Reporter contributions may be edited for clarity, legality and house style. LedgerlinePress may decline or remove content that breaches the handbook. Payment is only made for eligible, approved, published work according to active reward rules.`,
};

const STEPS = [
  "Register",
  "Complete profile",
  "Accept guidelines",
  "Submit application",
  "Editorial verification",
  "Start reporting",
  "Submit stories",
  "Earn on published work",
];

const CATEGORIES = [
  "Local governance",
  "Community development",
  "Education",
  "Health",
  "Agriculture",
  "Business",
  "Environment",
  "Local sports",
  "Human interest",
  "Community events",
  "Public services",
  "Local innovation",
];

function ReporterProgrammePortal() {
  const { user } = useCurrentUserState();
  const [copy, setCopy] = useState<Copy>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const { serviceAccessSettingsFn } = await import("@/lib/news/api-functions");
        const s = await serviceAccessSettingsFn();
        setCopy(s && typeof s === "object" ? s : {});
      } catch {
        setCopy({});
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const intro = (copy.intro || "").trim() || DEFAULTS.intro;
  const how = (copy.howItWorks || "").trim() || DEFAULTS.howItWorks;
  const report = (copy.whatYouReport || "").trim() || DEFAULTS.whatYouReport;
  const earn = (copy.howYouEarn || "").trim() || DEFAULTS.howYouEarn;
  const guide = (copy.guidelines || "").trim() || DEFAULTS.guidelines;
  const terms = (copy.terms || "").trim() || DEFAULTS.terms;
  const currency = copy.currency || "KES";

  return (
    <SiteFrame>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0f1f1c] text-white">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1600&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f1f1c] via-[#0f1f1c]/90 to-[#0f1f1c]/40" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
              Community Reporter Programme
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
              Your Community.
              <br />
              Your Stories.
              <br />
              Your Voice.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200">{intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? (
                <Link to="/reporters/dashboard" className={btnClass + " bg-amber-600 text-white no-underline"}>
                  Open Reporter Studio
                </Link>
              ) : (
                <>
                  <Link to="/register/reporter" className={btnClass + " bg-amber-600 text-white no-underline"}>
                    Become a Community Reporter
                  </Link>
                  <Link to="/login/reporter" className={btnLine + " border-white/30 bg-white/10 text-white no-underline"}>
                    Sign in
                  </Link>
                </>
              )}
              <a href="#how-it-works" className={btnLine + " border-white/30 text-white no-underline"}>
                How it works
              </a>
            </div>
          </div>
          <div className="hidden items-end justify-end lg:flex">
            <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur">
              <p className="text-sm font-semibold text-amber-200">Why join</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-100">
                <li>• Report stories from your county and town</li>
                <li>• Professional editorial review</li>
                <li>• Attribution on published work</li>
                <li>• Earn in {currency} when rewards are enabled</li>
                <li>• Dedicated Reporter Studio on mobile & desktop</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {loading ? <p className="text-sm text-mute">Loading programme details…</p> : null}

        {/* Steps */}
        <section id="how-it-works" className="scroll-mt-24">
          <h2 className="font-serif text-2xl text-ink sm:text-3xl">How to become a reporter</h2>
          <p className="mt-2 max-w-2xl text-sm text-mute">
            Registration is not the same as approval. You start reporting after editorial verification.
          </p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((label, i) => (
              <li
                key={label}
                className="rounded-2xl border border-line bg-card p-4 shadow-sm"
              >
                <span className="text-xs font-bold text-amber-700">Step {i + 1}</span>
                <p className="mt-1 text-sm font-semibold text-ink">{label}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 whitespace-pre-wrap rounded-2xl border border-line bg-[#faf8f5] p-5 text-sm leading-relaxed text-mute">
            {how}
          </div>
        </section>

        {/* Categories */}
        <section className="mt-14">
          <h2 className="font-serif text-2xl text-ink">What you can report</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <span
                key={c}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
              >
                {c}
              </span>
            ))}
          </div>
          <p className="mt-4 whitespace-pre-wrap text-sm text-mute">{report}</p>
        </section>

        {/* Earnings */}
        <section className="mt-14 rounded-3xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-ink">Earning opportunities</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{earn}</p>
        </section>

        {/* Guidelines */}
        <section className="mt-14 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-2xl text-ink">Rules & handbook</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-mute">{guide}</p>
          </div>
          <div>
            <h2 className="font-serif text-2xl text-ink">Terms</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-mute">{terms}</p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <h2 className="font-serif text-2xl text-ink">Frequently asked questions</h2>
          <div className="mt-4 space-y-3">
            {[
              [
                "Do I get paid for every submission?",
                "No. Only eligible contributions that are approved and published may earn rewards, according to rules set by administrators.",
              ],
              [
                "Can I report while my application is pending?",
                "You may draft stories, but publication and rewards require verification and editorial approval.",
              ],
              [
                "Where do published reports appear?",
                "On the Community Reporters updates feed and in the wider LedgerlinePress discovery system when published.",
              ],
            ].map(([q, a]) => (
              <details key={q} className="rounded-xl border border-line bg-card px-4 py-3">
                <summary className="cursor-pointer text-sm font-semibold text-ink">{q}</summary>
                <p className="mt-2 text-sm text-mute">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-14 rounded-3xl bg-[#0f1f1c] px-6 py-10 text-center text-white">
          <h2 className="font-serif text-2xl sm:text-3xl">Ready to report from your community?</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-slate-300">
            Register, complete verification, and open your Reporter Studio.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {user ? (
              <Link to="/reporters/dashboard" className={btnClass + " bg-amber-600 text-white no-underline"}>
                Go to studio
              </Link>
            ) : (
              <>
                <Link to="/register/reporter" className={btnClass + " bg-amber-600 text-white no-underline"}>
                  Register as Community Reporter
                </Link>
                <Link to="/login/reporter" className={btnLine + " border-white/30 text-white no-underline"}>
                  Sign in
                </Link>
              </>
            )}
            <Link to="/reporters" className={btnLine + " border-white/30 text-white no-underline"}>
              View latest updates
            </Link>
          </div>
          <p className="mt-6 text-xs text-slate-400">
            Support: use Help from Me, or contact the desk via the Contact page.
          </p>
        </section>
      </div>
    </SiteFrame>
  );
}
