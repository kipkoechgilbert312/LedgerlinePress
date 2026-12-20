import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { btnClass, btnLine, inputClass, areaClass } from "@/components/ui";
import {
  adminListPlatformCoreFn,
  adminSaveServiceFn,
  adminSaveHomepageModuleFn,
  adminSaveEarningsProgrammeFn,
} from "@/lib/news/platform-core-function";

export const Route = createFileRoute("/desk/platform-core")({
  component: PlatformCoreAdmin,
});

function PlatformCoreAdmin() {
  const [tab, setTab] = useState<"services" | "modules" | "programmes">("services");
  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [svc, setSvc] = useState({
    slug: "",
    name: "",
    description: "",
    category: "general",
    href: "/",
    enabled: true,
    earningsEnabled: false,
    adsEnabled: true,
    sortOrder: 100,
    seoTitle: "",
    seoDescription: "",
  });
  const [mod, setMod] = useState({
    key: "",
    title: "",
    enabled: true,
    sortOrder: 100,
    itemLimit: 6,
  });
  const [prog, setProg] = useState({
    code: "",
    name: "",
    description: "",
    eligibleRoles: "reader",
    eligibleServices: "",
    rewardCents: 0,
    minThresholdCents: 100000,
    dailyLimitCents: 0,
    monthlyLimitCents: 0,
    requiresApproval: true,
    active: true,
    rulesMd: "",
  });

  async function load() {
    try {
      const d = await adminListPlatformCoreFn();
      setData(d);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Load failed");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function saveService() {
    setBusy(true);
    setMsg("");
    try {
      await adminSaveServiceFn({ data: svc });
      setMsg("Service saved.");
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveModule() {
    setBusy(true);
    setMsg("");
    try {
      await adminSaveHomepageModuleFn({ data: mod });
      setMsg("Homepage module saved.");
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveProgramme() {
    setBusy(true);
    setMsg("");
    try {
      await adminSaveEarningsProgrammeFn({ data: prog });
      setMsg("Earnings programme saved.");
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  function editService(s: any) {
    setSvc({
      slug: s.slug,
      name: s.name,
      description: s.description,
      category: s.category,
      href: s.href,
      enabled: s.enabled,
      earningsEnabled: s.earningsEnabled,
      adsEnabled: s.adsEnabled,
      sortOrder: s.sortOrder,
      seoTitle: s.seoTitle,
      seoDescription: s.seoDescription,
    });
    setTab("services");
  }

  function editModule(m: any) {
    setMod({
      key: m.key,
      title: m.title,
      enabled: m.enabled,
      sortOrder: m.sortOrder,
      itemLimit: m.itemLimit,
    });
    setTab("modules");
  }

  function editProgramme(p: any) {
    setProg({
      code: p.code,
      name: p.name,
      description: p.description,
      eligibleRoles: p.eligibleRoles,
      eligibleServices: p.eligibleServices,
      rewardCents: p.rewardCents,
      minThresholdCents: p.minThresholdCents,
      dailyLimitCents: p.dailyLimitCents,
      monthlyLimitCents: p.monthlyLimitCents,
      requiresApproval: p.requiresApproval,
      active: p.active,
      rulesMd: p.rulesMd,
    });
    setTab("programmes");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Administration</p>
        <h1 className="font-serif text-2xl text-slate-900">Platform core</h1>
        <p className="text-sm text-slate-600">
          Edit services, homepage modules and earnings programmes. Changes apply without code deploys.
        </p>
      </div>

      {msg ? <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm">{msg}</p> : null}
      {err ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      <div className="flex flex-wrap gap-2">
        {(["services", "modules", "programmes"] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={tab === t ? btnClass : btnLine}
            onClick={() => setTab(t)}
          >
            {t === "services" ? "Services" : t === "modules" ? "Homepage modules" : "Earnings programmes"}
          </button>
        ))}
        <button type="button" className={btnLine} onClick={() => void load()}>
          Refresh
        </button>
      </div>

      {tab === "services" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-3 rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Create / edit service</h2>
            {(
              [
                ["slug", "Slug (unique)"],
                ["name", "Name"],
                ["href", "Public path"],
                ["category", "Category"],
                ["seoTitle", "SEO title"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="block text-xs font-semibold">
                {label}
                <input
                  className={inputClass + " mt-1"}
                  value={(svc as any)[k]}
                  onChange={(e) => setSvc({ ...svc, [k]: e.target.value })}
                />
              </label>
            ))}
            <label className="block text-xs font-semibold">
              Description
              <textarea
                className={areaClass + " mt-1 min-h-[72px]"}
                value={svc.description}
                onChange={(e) => setSvc({ ...svc, description: e.target.value })}
              />
            </label>
            <label className="block text-xs font-semibold">
              SEO description
              <textarea
                className={areaClass + " mt-1 min-h-[56px]"}
                value={svc.seoDescription}
                onChange={(e) => setSvc({ ...svc, seoDescription: e.target.value })}
              />
            </label>
            <label className="block text-xs font-semibold">
              Sort order
              <input
                type="number"
                className={inputClass + " mt-1"}
                value={svc.sortOrder}
                onChange={(e) => setSvc({ ...svc, sortOrder: Number(e.target.value) })}
              />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={svc.enabled} onChange={(e) => setSvc({ ...svc, enabled: e.target.checked })} />
              Enabled
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={svc.earningsEnabled}
                onChange={(e) => setSvc({ ...svc, earningsEnabled: e.target.checked })}
              />
              Earnings enabled
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={svc.adsEnabled}
                onChange={(e) => setSvc({ ...svc, adsEnabled: e.target.checked })}
              />
              Ads enabled
            </label>
            <button type="button" className={btnClass} disabled={busy} onClick={() => void saveService()}>
              Save service
            </button>
          </section>
          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Existing services ({data?.services?.length || 0})</h2>
            <ul className="mt-3 max-h-[32rem] space-y-2 overflow-auto text-sm">
              {(data?.services || []).map((s: any) => (
                <li key={s.id} className="flex items-start justify-between gap-2 border-b border-slate-100 py-2">
                  <div>
                    <p className="font-medium">
                      {s.name}{" "}
                      <span className="text-xs text-slate-500">
                        /{s.slug} {s.enabled ? "" : "(off)"}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 line-clamp-2">{s.description}</p>
                  </div>
                  <button type="button" className={btnLine + " shrink-0 text-xs"} onClick={() => editService(s)}>
                    Edit
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      {tab === "modules" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-3 rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Create / edit homepage module</h2>
            <label className="block text-xs font-semibold">
              Key
              <input className={inputClass + " mt-1"} value={mod.key} onChange={(e) => setMod({ ...mod, key: e.target.value })} />
            </label>
            <label className="block text-xs font-semibold">
              Title
              <input className={inputClass + " mt-1"} value={mod.title} onChange={(e) => setMod({ ...mod, title: e.target.value })} />
            </label>
            <label className="block text-xs font-semibold">
              Sort order
              <input
                type="number"
                className={inputClass + " mt-1"}
                value={mod.sortOrder}
                onChange={(e) => setMod({ ...mod, sortOrder: Number(e.target.value) })}
              />
            </label>
            <label className="block text-xs font-semibold">
              Item limit
              <input
                type="number"
                className={inputClass + " mt-1"}
                value={mod.itemLimit}
                onChange={(e) => setMod({ ...mod, itemLimit: Number(e.target.value) })}
              />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={mod.enabled} onChange={(e) => setMod({ ...mod, enabled: e.target.checked })} />
              Enabled
            </label>
            <button type="button" className={btnClass} disabled={busy} onClick={() => void saveModule()}>
              Save module
            </button>
          </section>
          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Modules ({data?.modules?.length || 0})</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {(data?.modules || []).map((m: any) => (
                <li key={m.id} className="flex justify-between gap-2 border-b border-slate-100 py-2">
                  <span>
                    {m.sortOrder}. {m.title}{" "}
                    <span className="text-xs text-slate-500">
                      ({m.key}) limit {m.itemLimit} {m.enabled ? "" : "· off"}
                    </span>
                  </span>
                  <button type="button" className={btnLine + " text-xs"} onClick={() => editModule(m)}>
                    Edit
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      {tab === "programmes" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-3 rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Create / edit earnings programme</h2>
            <p className="text-xs text-slate-500">
              Programmes never pay for visiting alone. Eligibility and approval rules are required.
            </p>
            {(
              [
                ["code", "Code"],
                ["name", "Name"],
                ["eligibleRoles", "Eligible roles (comma)"],
                ["eligibleServices", "Eligible services (comma)"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="block text-xs font-semibold">
                {label}
                <input
                  className={inputClass + " mt-1"}
                  value={(prog as any)[k]}
                  onChange={(e) => setProg({ ...prog, [k]: e.target.value })}
                />
              </label>
            ))}
            <label className="block text-xs font-semibold">
              Description
              <textarea
                className={areaClass + " mt-1 min-h-[64px]"}
                value={prog.description}
                onChange={(e) => setProg({ ...prog, description: e.target.value })}
              />
            </label>
            <label className="block text-xs font-semibold">
              Rules (shown to users)
              <textarea
                className={areaClass + " mt-1 min-h-[88px]"}
                value={prog.rulesMd}
                onChange={(e) => setProg({ ...prog, rulesMd: e.target.value })}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["rewardCents", "Reward (cents)"],
                  ["minThresholdCents", "Min payout (cents)"],
                  ["dailyLimitCents", "Daily limit (cents)"],
                  ["monthlyLimitCents", "Monthly limit (cents)"],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="block text-xs font-semibold">
                  {label}
                  <input
                    type="number"
                    className={inputClass + " mt-1"}
                    value={(prog as any)[k]}
                    onChange={(e) => setProg({ ...prog, [k]: Number(e.target.value) })}
                  />
                </label>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={prog.requiresApproval}
                onChange={(e) => setProg({ ...prog, requiresApproval: e.target.checked })}
              />
              Requires approval
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={prog.active} onChange={(e) => setProg({ ...prog, active: e.target.checked })} />
              Active
            </label>
            <button type="button" className={btnClass} disabled={busy} onClick={() => void saveProgramme()}>
              Save programme
            </button>
          </section>
          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Programmes ({data?.programmes?.length || 0})</h2>
            <ul className="mt-3 max-h-[36rem] space-y-3 overflow-auto text-sm">
              {(data?.programmes || []).map((p: any) => (
                <li key={p.id} className="border-b border-slate-100 pb-2">
                  <div className="flex justify-between gap-2">
                    <p className="font-medium">
                      {p.name}{" "}
                      <span className="text-xs text-slate-500">
                        {p.active ? "active" : "off"} · {(p.rewardCents / 100).toFixed(2)} KES
                      </span>
                    </p>
                    <button type="button" className={btnLine + " text-xs"} onClick={() => editProgramme(p)}>
                      Edit
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">{p.description}</p>
                  <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">{p.rulesMd}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}
    </div>
  );
}
