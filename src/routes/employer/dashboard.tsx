import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  getEmployerProfileFn,
  saveEmployerProfileFn,
  employerListJobsFn,
  employerListApplicantsFn,
  employerSetApplicantStatusFn,
  employerSaveScreeningFn,
  employerListScreeningFlagsFn,
  employerSaveCareerPostFn,
  startEmployerPremiumOrderFn,
} from "@/lib/news/employer-dashboard-function";
import {
  employerKanbanFn,
  employerMoveKanbanFn,
  employerReportFn,
} from "@/lib/news/hr-integrations-function";
import { SiteFrame } from "@/components/site-frame";
import { EmployerStudioShell, type EmployerTab } from "@/components/employer-studio-shell";
import { AdminProfilePanel } from "@/components/admin-profile-panel";
import { btnClass, inputClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { readDashCache, writeDashCache, dashCacheKey } from "@/lib/client/dashboard-cache";

export const Route = createFileRoute("/employer/dashboard")({
  component: EmployerDashboard,
});

function Card({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-card shadow-sm overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3 bg-muted/30">
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function EmployerDashboard() {
  const { user, isPending } = useCurrentUserState();
  const [tab, setTab] = useState<EmployerTab>("overview");
  const [kanban, setKanban] = useState<any>(null);
  const [report, setReport] = useState<any>(null);
  const [profile, setProfile] = useState<any>(() => readDashCache(dashCacheKey("employer")) || null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [flags, setFlags] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [accessDenied, setAccessDenied] = useState("");
  const [accessChecked, setAccessChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [form, setForm] = useState({
    companyName: "",
    website: "",
    logo: "",
    about: "",
    email: "",
    phone: "",
    socialJson: "{}",
    city: "",
    country: "Kenya",
    headline: "",
    industry: "",
    companySize: "",
    linkedin: "",
    twitter: "",
    facebook: "",
    offersCvServices: false,
    cvServicesDesc: "",
  });
  const [screenJobId, setScreenJobId] = useState("");
  const [questions, setQuestions] = useState("What motivates you?\nDescribe a challenge you solved.");
  const [careerTitle, setCareerTitle] = useState("");
  const [careerBody, setCareerBody] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobReq, setJobReq] = useState("");
  const [jobDeadline, setJobDeadline] = useState("");
  const [jobExpires, setJobExpires] = useState("");
  const [jobUrgent, setJobUrgent] = useState(false);
  const [jobBoost, setJobBoost] = useState(false);
  const [jobSalaryMin, setJobSalaryMin] = useState("");
  const [jobSalaryMax, setJobSalaryMax] = useState("");
  const [jobType, setJobType] = useState("full_time");
  const [editJobId, setEditJobId] = useState("");


  function parseSocial(raw: string) {
    try {
      return JSON.parse(raw || "{}") as Record<string, string>;
    } catch {
      return {};
    }
  }

  async function load() {
    // Ensure employer flags on this session before reading the workspace
    try {
      const { ensureProfileFn } = await import("@/lib/news/api-functions");
      await ensureProfileFn({ data: { preferredRole: "employer" } });
    } catch { /* non-fatal */ }
    let p: any = null;
    try {
      p = await getEmployerProfileFn();
    } catch (e) {
      try {
        await new Promise((r) => setTimeout(r, 400));
        p = await getEmployerProfileFn();
      } catch (e2) {
        const m = e2 instanceof Error ? e2.message : "Could not load profile";
        setMsg(m);
        // Only hard-block for explicit account denials — never for transient/network errors
        if (/disabled by LedgerlinePress|application was declined|blocked/i.test(m)) {
          setAccessDenied(m);
          setAccessChecked(true);
          return;
        }
        // Signed-in users keep going with an empty shell profile so the workspace renders
        setAccessDenied("");
        setProfile({
          company_name: "",
          company_website: "",
          company_logo: "",
          company_about: "",
          company_email: "",
          company_phone: "",
          company_social_json: "{}",
          offers_cv_services: false,
          cv_services_desc: "",
          job_role: "employer",
          account_type: "employer",
          application_status: "approved",
          status: "active",
        });
        setAccessChecked(true);
        return;
      }
    }
    if (p) {
      // Server requireEmployer already auto-heals — trust the profile.
      setAccessDenied("");
    }
    setProfile(p);
    setAccessChecked(true);
      try { writeDashCache(dashCacheKey("employer"), p); } catch {}
    if (p) {
      const social = parseSocial(String(p.company_social_json || "{}"));
      setForm({
        companyName: p.company_name || "",
        website: p.company_website || "",
        logo: p.company_logo || "",
        about: p.company_about || "",
        email: p.company_email || "",
        phone: p.company_phone || "",
        socialJson: p.company_social_json || "{}",
        city: p.city || "",
        country: p.country || "Kenya",
        headline: p.headline || "",
        industry: social.industry || "",
        companySize: social.companySize || "",
        linkedin: social.linkedin || "",
        twitter: social.twitter || "",
        facebook: social.facebook || "",
        offersCvServices: !!p.offers_cv_services,
        cvServicesDesc: p.cv_services_desc || "",
      });
    }
    const jobsRes = await employerListJobsFn().catch(() => []);
    setJobs(Array.isArray(jobsRes) ? jobsRes : Array.isArray((jobsRes as any)?.jobs) ? (jobsRes as any).jobs : []);
    const appRes = await employerListApplicantsFn({ data: {} }).catch(() => []);
    setApplicants(Array.isArray(appRes) ? appRes : Array.isArray((appRes as any)?.applicants) ? (appRes as any).applicants : []);
    setFlags((await employerListScreeningFlagsFn({ data: {} }).catch(() => [])) as any[]);
    setKanban(await employerKanbanFn({ data: {} }).catch(() => null));
    setReport(await employerReportFn().catch(() => null));
  }

  useEffect(() => {
    if (!user) return;
    void load();
  }, [user]);

  const premiumActive =
    !!(profile?.premium_active) ||
    !!(profile?.employer_premium_until && new Date(profile.employer_premium_until) > new Date());

  async function onLogoFile(file: File | null) {
    if (!file) return;
    setLogoUploading(true);
    setMsg("");
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result || ""));
        r.onerror = () => reject(new Error("Could not read file"));
        r.readAsDataURL(file);
      });
      const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      const { uploadImageFn } = await import("@/lib/news/api-functions");
      const result = await uploadImageFn({
        data: {
          fileName: file.name || "company-logo.png",
          contentType: file.type || "image/png",
          base64Data,
        },
      });
      const url = String((result as any)?.url || (result as any)?.publicUrl || "");
      if (!url) throw new Error("Upload returned no URL");
      setForm((f) => ({ ...f, logo: url }));
      setMsg("Logo uploaded — click Save company to apply.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Logo upload failed");
    } finally {
      setLogoUploading(false);
    }
  }

  async function saveCompany() {
    setBusy(true);
    setMsg("");
    try {
      await saveEmployerProfileFn({
        data: {
          companyName: form.companyName,
          website: form.website,
          logo: form.logo,
          about: form.about,
          email: form.email,
          phone: form.phone,
          city: form.city,
          country: form.country,
          headline: form.headline,
          industry: form.industry,
          companySize: form.companySize,
          linkedin: form.linkedin,
          twitter: form.twitter,
          facebook: form.facebook,
          offersCvServices: form.offersCvServices,
          cvServicesDesc: form.cvServicesDesc,
          socialJson: form.socialJson,
        },
      });
      setMsg("Company profile saved");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setBusy(false);
    }
  }

  // Session resolving: still paint employer shell (cache / empty structure). No spinner.
  /* session pending: paint from cache */

  if (isPending) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-mute">Checking employer access…</div>
      </SiteFrame>
    );
  }

  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <p className="text-[11px] uppercase tracking-widest text-teal-700">CareerBridge · Employer only</p>
          <h1 className="mt-2 font-serif text-2xl text-slate-900">Employer dashboard</h1>
          <p className="mt-3 text-sm text-slate-500">
            Only employer accounts can open this workspace. Authors, subscribers, and other roles cannot access
            hiring tools. Sign in with an employer account managed by LedgerlinePress.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link
              to="/login/employer"
              search={{ redirect: "/employer/dashboard" } as any}
              className={btnClass + " inline-block bg-teal-700"}
            >
              Employer sign in
            </Link>
            <Link to="/register/employer" className="inline-flex h-11 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold">
              Register as employer
            </Link>
          </div>
        </div>
      </SiteFrame>
    );
  }

  // Only show lockout for hard denials (blocked / declined). Missing profile is healed above.
  if (accessDenied) {
    const pending =
      /pending verification|confirm your email|wait for LedgerlinePress approval/i.test(
        String(accessDenied || ""),
      );
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-teal-700">CareerBridge</p>
          <h1 className="mt-2 font-serif text-2xl text-slate-900">
            {pending ? "Employer access pending" : "Employer access unavailable"}
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            {accessDenied ||
              "This account cannot open the hiring workspace right now."}
          </p>
          {user ? (
            <p className="mt-2 text-xs text-slate-400">
              You are signed in as{" "}
              <span className="font-medium text-slate-600">
                {user.displayName || user.primaryEmail || "this account"}
              </span>
              . This session is not authorized for the hiring workspace
              {pending
                ? " until email verification or LedgerlinePress approval completes."
                : ". If you just registered or were promoted, try signing out and signing in again at Employer sign in, or contact support."}
            </p>
          ) : (
            <p className="mt-2 text-xs text-slate-400">
              Employer accounts use a separate registration and sign-in path from authors. Sign in at
              Employer sign in (not the author desk). After sign-in the account is marked for hiring;
              email verification or admin approval may still be required before the full workspace opens.
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {!user && (
              <>
                <Link
                  to="/login/employer"
                  search={{ redirect: "/employer/dashboard" } as any}
                  className={btnClass + " inline-block bg-teal-700"}
                >
                  Employer sign in
                </Link>
                <Link
                  to="/register/employer"
                  className="inline-flex h-11 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold"
                >
                  Register as employer
                </Link>
              </>
            )}
            {user && (
              <Link
                to="/"
                className="inline-flex h-11 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold"
              >
                Back to home
              </Link>
            )}
            <Link to="/jobs" className="inline-flex h-11 items-center px-4 text-sm font-semibold text-teal-800">
              Browse jobs
            </Link>
          </div>
        </div>
      </SiteFrame>
    );
  }

  if (!accessChecked) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-slate-500">
          Verifying employer access…
        </div>
      </SiteFrame>
    );
  }

  return (
    <EmployerStudioShell
      active={tab}
      onTab={setTab}
      companyName={profile?.company_name || form.companyName || "Your company"}
      logoUrl={form.logo || profile?.company_logo || ""}
      premium={Boolean(premiumActive)}
      userLabel={(user as any)?.email || (user as any)?.primaryEmail || ""}
    >
      <div className="space-y-6">
            <ContentMonitorPanel title="Content & engagement" contentType="job" />

{msg ? (
            <p className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-sm text-teal-900">{msg}</p>
          ) : null}

          {tab === "overview" ? (
            <div className="space-y-6">
              <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-700 p-6 text-white shadow-lg">
                <p className="text-sm text-teal-100">
                  {new Date().toLocaleDateString("en-GB", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
                  {(profile?.company_name || form.companyName || "Employer").split(" ")[0]}
                </h2>
                <p className="mt-2 text-sm text-teal-50">
                  {applicants.filter((a: any) => String(a.status || "").toLowerCase() === "pending").length ||
                    applicants.length}{" "}
                  candidate(s) in your pipeline. Keep roles updated and boost urgent openings when needed.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-teal-900"
                    onClick={() => setTab("jobs")}
                  >
                    Post a job
                  </button>
                  <button
                    type="button"
                    className="rounded-full bg-teal-500/40 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40"
                    onClick={() => setTab("applicants")}
                  >
                    Review applicants
                  </button>
                  <button
                    type="button"
                    className="rounded-full bg-teal-500/40 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40"
                    onClick={() => setTab("premium")}
                  >
                    Boost / premium
                  </button>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-white/15 px-2 py-3">
                    <p className="text-2xl font-bold tabular-nums">{jobs.length}</p>
                    <p className="text-[11px] text-teal-50">open jobs</p>
                  </div>
                  <div className="rounded-2xl bg-white/15 px-2 py-3">
                    <p className="text-2xl font-bold tabular-nums">{applicants.length}</p>
                    <p className="text-[11px] text-teal-50">applicants</p>
                  </div>
                  <div className="rounded-2xl bg-white/15 px-2 py-3">
                    <p className="text-2xl font-bold tabular-nums">{flags.length}</p>
                    <p className="text-[11px] text-teal-50">need attention</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium text-slate-500">Open jobs</p>
                    <span className="rounded-lg bg-teal-50 p-2 text-teal-700">💼</span>
                  </div>
                  <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-900">{jobs.length}</p>
                  <p className="mt-1 text-xs text-slate-400">published on CareerBridge</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium text-slate-500">Applications</p>
                    <span className="rounded-lg bg-sky-50 p-2 text-sky-700">👥</span>
                  </div>
                  <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-900">{applicants.length}</p>
                  <p className="mt-1 text-xs text-slate-400">all active listings</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium text-slate-500">Screening flags</p>
                    <span className="rounded-lg bg-amber-50 p-2 text-amber-700">⚑</span>
                  </div>
                  <p className="mt-3 text-3xl font-semibold tabular-nums text-amber-800">{flags.length}</p>
                  <p className="mt-1 text-xs text-slate-400">possible integrity issues</p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900">Hiring pipeline</h3>
                  <button type="button" className="text-sm font-medium text-teal-700" onClick={() => setTab("kanban")}>
                    Open board →
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-400">Move candidates through stages on the Kanban tab.</p>
                <div className="mt-4 space-y-2">
                  {[
                    ["Applicants", applicants.length, "bg-teal-500"],
                    ["Screening flags", flags.length, "bg-amber-400"],
                    ["Open jobs", jobs.length, "bg-slate-400"],
                  ].map(([label, count, color]) => (
                    <div key={String(label)} className="flex items-center gap-3 text-sm">
                      <span className="w-28 shrink-0 text-slate-600">{label}</span>
                      <div className="h-7 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full ${color} rounded-full`}
                          style={{
                            width: `${Math.min(100, Math.max(8, (Number(count) / Math.max(1, applicants.length || jobs.length || 1)) * 100))}%`,
                          }}
                        />
                      </div>
                      <span className="w-8 text-right font-semibold tabular-nums text-slate-800">{count as any}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="font-semibold text-slate-900">Needs your attention</h3>
                <ul className="mt-3 divide-y divide-slate-100">
                  <li className="flex items-center justify-between py-3 text-sm">
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-xs font-bold text-amber-900">
                        {flags.length}
                      </span>
                      Screening flags to review
                    </span>
                    <button type="button" className="text-teal-700" onClick={() => setTab("screening")}>
                      →
                    </button>
                  </li>
                  <li className="flex items-center justify-between py-3 text-sm">
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-xs font-bold text-sky-900">
                        {applicants.length}
                      </span>
                      Applications awaiting action
                    </span>
                    <button type="button" className="text-teal-700" onClick={() => setTab("applicants")}>
                      →
                    </button>
                  </li>
                  <li className="flex items-center justify-between py-3 text-sm">
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 text-xs font-bold text-teal-900">
                        {premiumActive ? "✓" : "!"}
                      </span>
                      {premiumActive ? "Employer Pro active" : "Upgrade for boosts, CV services & featured jobs"}
                    </span>
                    <button type="button" className="text-teal-700" onClick={() => setTab("premium")}>
                      →
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          ) : null}

          {tab === "company" ? (
            <Card title="Company profile">
              <p className="text-xs text-mute mb-3">
                Same fields the desk uses for employers: name, logo, contact, location, and social
                links appear on your jobs and premium placements.
              </p>
              <div className="mb-4 flex flex-wrap items-center gap-4">
                {form.logo ? (
                  <img src={form.logo} alt="Logo" className="h-16 w-16 rounded-xl object-cover border border-line" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-line text-[10px] text-mute">
                    No logo
                  </div>
                )}
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-mute">Company logo</label>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={logoUploading}
                    onChange={(e) => void onLogoFile(e.target.files?.[0] || null)}
                    className="block text-xs"
                  />
                  <input
                    className={inputClass}
                    placeholder="Or paste logo URL"
                    value={form.logo}
                    onChange={(e) => setForm({ ...form, logo: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input className={inputClass} placeholder="Company name *" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
                <input className={inputClass} placeholder="Headline / tagline" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} />
                <input className={inputClass} placeholder="Website URL" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                <input className={inputClass} placeholder="Industry (e.g. Technology)" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
                <input className={inputClass} placeholder="Company size (e.g. 11-50)" value={form.companySize} onChange={(e) => setForm({ ...form, companySize: e.target.value })} />
                <input className={inputClass} placeholder="Public HR email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <input className={inputClass} placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <input className={inputClass} placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                <input className={inputClass} placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                <input className={inputClass} placeholder="LinkedIn URL" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
                <input className={inputClass} placeholder="X / Twitter URL" value={form.twitter} onChange={(e) => setForm({ ...form, twitter: e.target.value })} />
                <input className={inputClass} placeholder="Facebook URL" value={form.facebook} onChange={(e) => setForm({ ...form, facebook: e.target.value })} />
              </div>
              <textarea className={inputClass + " mt-3 min-h-[100px]"} placeholder="About the company" value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} />
              <label className="mt-3 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.offersCvServices} onChange={(e) => setForm({ ...form, offersCvServices: e.target.checked })} disabled={!premiumActive && !form.offersCvServices} />
                We offer CV services (Employer Pro)
              </label>
              {!premiumActive ? (
                <p className="mt-1 text-[11px] text-amber-800">CV services badge requires an active Employer Pro plan (Premium tab).</p>
              ) : null}
              {form.offersCvServices ? (
                <textarea className={inputClass + " mt-2"} placeholder="Describe CV services" value={form.cvServicesDesc} onChange={(e) => setForm({ ...form, cvServicesDesc: e.target.value })} />
              ) : null}
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" className={btnClass} disabled={busy || logoUploading} onClick={() => void saveCompany()}>
                  {busy ? "Saving…" : "Save company"}
                </button>
                <Link to="/employer/branding" className="text-sm underline self-center">
                  Featured branding packs
                </Link>
              </div>
            </Card>
          ) : null}

          {tab === "jobs" ? (
            <div className="space-y-6">
              <Card title={editJobId ? "Edit job" : "Post a job"}>
                <div className="grid gap-3">
                  <input className={inputClass} placeholder="Job title *" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
                  <textarea className={inputClass + " min-h-[100px]"} placeholder="Description *" value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} />
                  <textarea className={inputClass + " min-h-[80px]"} placeholder="Requirements" value={jobReq} onChange={(e) => setJobReq(e.target.value)} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <select className={inputClass} value={jobType} onChange={(e) => setJobType(e.target.value)}>
                      <option value="full_time">Full time</option>
                      <option value="part_time">Part time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                      <option value="remote">Remote</option>
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input className={inputClass} type="number" placeholder="Salary min (KES)" value={jobSalaryMin} onChange={(e) => setJobSalaryMin(e.target.value)} />
                      <input className={inputClass} type="number" placeholder="Salary max (KES)" value={jobSalaryMax} onChange={(e) => setJobSalaryMax(e.target.value)} />
                    </div>
                    <label className="text-xs text-mute">
                      Application deadline
                      <input className={inputClass + " mt-1"} type="date" value={jobDeadline} onChange={(e) => setJobDeadline(e.target.value)} />
                    </label>
                    <label className="text-xs text-mute">
                      Listing expiry
                      <input className={inputClass + " mt-1"} type="date" value={jobExpires} onChange={(e) => setJobExpires(e.target.value)} />
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <label className="flex items-center gap-2"><input type="checkbox" checked={jobUrgent} onChange={(e) => setJobUrgent(e.target.checked)} /> Urgent</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={jobBoost} onChange={(e) => setJobBoost(e.target.checked)} /> Boosted priority</label>
                  </div>
                  <button
                    type="button"
                    className={btnClass}
                    disabled={busy || !jobTitle.trim() || !jobDesc.trim()}
                    onClick={() =>
                      void (async () => {
                        setBusy(true);
                        setMsg("");
                        try {
                          const { saveJobFn } = await import("@/lib/news/api-functions");
                          const res = await saveJobFn({
                            data: {
                              id: editJobId || undefined,
                              title: jobTitle,
                              description: jobDesc,
                              requirements: jobReq,
                              employmentType: jobType,
                              salaryMin: Number(jobSalaryMin) || 0,
                              salaryMax: Number(jobSalaryMax) || 0,
                              currency: "KES",
                              status: "published",
                              deadline: jobDeadline || undefined,
                              expiresAt: jobExpires || undefined,
                              isUrgent: jobUrgent,
                              isBoosted: jobBoost,
                              isPremium: jobBoost,
                            },
                          });
                          setMsg((res as any)?.message || "Job saved");
                          setJobTitle("");
                          setJobDesc("");
                          setJobReq("");
                          setJobDeadline("");
                          setJobExpires("");
                          setJobUrgent(false);
                          setJobBoost(false);
                          setEditJobId("");
                          await load();
                        } catch (e) {
                          setMsg(e instanceof Error ? e.message : "Failed to save job");
                        } finally {
                          setBusy(false);
                        }
                      })()
                    }
                  >
                    {editJobId ? "Update job" : "Publish job"}
                  </button>
                </div>
              </Card>
              <Card title="Your jobs">
                <ul className="space-y-2 text-sm">
                  {(jobs || []).map((j: any) => (
                    <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2">
                      <span>
                        <Link to={"/jobs/$slug" as any} params={{ slug: j.slug }} className="font-medium hover:underline">
                          {j.title}
                        </Link>
                        <span className="ml-2 text-xs text-mute">{j.status}</span>
                        {j.isUrgent || j.is_urgent ? (
                          <span className="ml-2 text-[10px] font-bold uppercase text-amber-700">Urgent</span>
                        ) : null}
                        {j.isBoosted || j.is_boosted || j.isPremium || j.is_premium ? (
                          <span className="ml-2 text-[10px] font-bold uppercase text-teal-700">Boosted</span>
                        ) : null}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="text-xs underline"
                          onClick={() => {
                            setEditJobId(j.id);
                            setJobTitle(j.title || "");
                            setJobDesc(j.description || "");
                            setJobReq(j.requirements || "");
                            setJobDeadline(j.applicationDeadline || j.deadline || "");
                            setJobExpires(String(j.expiresAt || j.expires_at || "").slice(0, 10));
                            setJobUrgent(Boolean(j.isUrgent || j.is_urgent));
                            setJobBoost(Boolean(j.isBoosted || j.is_boosted || j.isPremium));
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="text-xs underline"
                          onClick={() => {
                            setScreenJobId(j.id);
                            setTab("screening");
                          }}
                        >
                          Screening
                        </button>
                      </div>
                    </li>
                  ))}
                  {!jobs.length ? <li className="text-xs text-mute">No jobs yet — publish one above.</li> : null}
                </ul>
              </Card>
            </div>
          ) : null}

          {tab === "applicants" ? (
            <Card title="Applicants">
              <ul className="space-y-3 text-sm">
                {(applicants || []).map((a) => (
                  <li key={a.id} className="rounded-xl border border-line p-3">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-medium">{a.display_name || a.seeker_id}</p>
                        <p className="text-xs text-mute">
                          {a.job_title} · {a.status} · {a.email}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {["shortlisted", "interview", "rejected", "hired"].map((st) => (
                          <button
                            key={st}
                            type="button"
                            className="text-[10px] rounded-full border px-2 py-0.5 capitalize hover:bg-muted"
                            onClick={() =>
                              void employerSetApplicantStatusFn({
                                data: {
                                  applicationId: a.id,
                                  status: st,
                                  notify: true,
                                  interviewAt:
                                    st === "interview"
                                      ? new Date(Date.now() + 86400000 * 3).toISOString()
                                      : undefined,
                                  interviewNote:
                                    st === "interview"
                                      ? "Panel interview details will follow by email."
                                      : undefined,
                                },
                              })
                                .then(() => {
                                  setMsg(`Marked ${st} and notified candidate`);
                                  return load();
                                })
                                .catch((e) => setMsg(e?.message || "Failed"))
                            }
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          {tab === "kanban" ? (
            <Card title="Applicants Kanban">
              <p className="text-xs text-mute mb-3">Drag statuses by moving cards between columns. Optional notify on move.</p>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {(kanban?.columns || []).map((col: string) => (
                  <div key={col} className="min-w-[11rem] flex-1 rounded-xl bg-muted/40 p-2">
                    <p className="text-[10px] font-semibold uppercase text-mute mb-2 capitalize">{col}</p>
                    <ul className="space-y-2">
                      {(kanban?.board?.[col] || []).map((card: any) => (
                        <li key={card.id} className="rounded-lg border border-line bg-card p-2 text-xs shadow-sm">
                          <p className="font-medium">{card.display_name || "Candidate"}</p>
                          <p className="text-mute truncate">{card.job_title}</p>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {(kanban?.columns || []).filter((c: string) => c !== col).slice(0, 3).map((c: string) => (
                              <button
                                key={c}
                                type="button"
                                className="underline capitalize"
                                onClick={() =>
                                  void employerMoveKanbanFn({
                                    data: { applicationId: card.id, column: c, notify: true },
                                  }).then(load)
                                }
                              >
                                → {c}
                              </button>
                            ))}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {tab === "reports" ? (
            <Card title="Reports">
              <p className="text-sm">Jobs: {report?.jobsCount ?? "—"}</p>
              <ul className="mt-2 text-xs space-y-1">
                {(report?.applicationsByStatus || []).map((r: any) => (
                  <li key={r.status}>{r.status}: {r.n}</li>
                ))}
              </ul>
            </Card>
          ) : null}

          {tab === "screening" ? (
            <Card title="Screening questions (timed)">
              <p className="text-xs text-mute mb-3">
                Candidates are timed. Leaving the tab, pasting often, or answering too fast can flag them for review
                (not auto-reject).
              </p>
              <select
                className={inputClass + " mb-2"}
                value={screenJobId}
                onChange={(e) => setScreenJobId(e.target.value)}
              >
                <option value="">Select job</option>
                {(jobs || []).map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
              <textarea
                className={inputClass + " min-h-[120px]"}
                value={questions}
                onChange={(e) => setQuestions(e.target.value)}
                placeholder="One question per line"
              />
              <button
                type="button"
                className={btnClass + " mt-3"}
                disabled={!screenJobId}
                onClick={() =>
                  void employerSaveScreeningFn({
                    data: {
                      jobId: screenJobId,
                      questions: questions
                        .split("\n")
                        .map((q) => q.trim())
                        .filter(Boolean)
                        .map((question) => ({ question, timeLimitSeconds: 120 })),
                    },
                  })
                    .then((r) => setMsg(`Saved ${r.count} questions`))
                    .catch((e) => setMsg(e?.message || "Failed"))
                }
              >
                Save questions
              </button>
              {flags.length ? (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold">Flagged attempts</h3>
                  <ul className="mt-2 text-xs space-y-1">
                    {(flags || []).map((f) => (
                      <li key={f.id} className="border-b border-line py-1">
                        {f.flag_reasons} · seeker {f.seeker_id?.slice(0, 8)}…
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Card>
          ) : null}

          {tab === "content" ? (
            <Card title="Career advice (homepage when premium)">
              <input className={inputClass} placeholder="Title" value={careerTitle} onChange={(e) => setCareerTitle(e.target.value)} />
              <textarea className={inputClass + " mt-2 min-h-[120px]"} placeholder="Advice body" value={careerBody} onChange={(e) => setCareerBody(e.target.value)} />
              <button
                type="button"
                className={btnClass + " mt-3"}
                onClick={() =>
                  void employerSaveCareerPostFn({
                    data: { title: careerTitle, body: careerBody, showOnHomepage: true },
                  })
                    .then(() => setMsg("Career post published"))
                    .catch((e) => setMsg(e?.message || "Failed"))
                }
              >
                Publish
              </button>
            </Card>
          ) : null}

          {tab === "security" ? (
            <div className="space-y-4">
              <AdminProfilePanel
                displayName={profile?.company_name || form.companyName || "Employer"}
                handle={(user as any)?.email?.split?.("@")?.[0] || "employer"}
              />
              <p className="text-sm text-slate-600">
                Forgot your password? Use{" "}
                <Link to="/login/employer" className="font-semibold text-teal-800 underline">
                  Employer sign in → Forgot password
                </Link>
                {" "}
                to receive a reset link.
              </p>
            </div>
          ) : null}

          {tab === "premium" ? (
            <Card title="Premium employer products">
              <p className="text-xs text-mute mb-3">
                Matches desk Employer premium settings. Status:{" "}
                {premiumActive ? (
                  <strong className="text-teal-800">
                    active{profile?.employer_premium_plan ? ` (${profile.employer_premium_plan})` : ""}
                    {profile?.employer_premium_until
                      ? ` until ${new Date(profile.employer_premium_until).toLocaleDateString()}`
                      : ""}
                  </strong>
                ) : (
                  <strong>free</strong>
                )}
                . Payments: M-Pesa STK, wallet, PayPal, bank, Bybit, Cashia.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["employer_pro", "Employer Pro (30 days)"],
                  ["employer_cv_services", "CV services badge"],
                  ["employer_career_advice", "Career advice slot"],
                  ["job_premium", "Boost a job listing"],
                  ["resume_search", "Resume search access"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className="rounded-xl border border-line p-4 text-left hover:border-claret/40"
                    onClick={() =>
                      void startEmployerPremiumOrderFn({ data: { productKey: key } })
                        .then((r: any) => {
                          if (!r?.orderId) {
                            setMsg("Order request finished, but no order id was returned. Try again or contact support.");
                            return;
                          }
                          setMsg(
                            `Order ${r.orderId} · ${((r.amountCents ?? 0) / 100).toFixed(0)} KES — complete payment to activate.`,
                          );
                        })
                        .catch((e) => setMsg(e?.message || "Failed"))
                    }
                  >
                    <p className="font-medium text-sm">{label}</p>
                    <p className="text-xs text-mute mt-1">Create order → pay → auto-activate</p>
                  </button>
                ))}
              </div>
            </Card>
          ) : null}

      </div>
    </EmployerStudioShell>
  );
}
