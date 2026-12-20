import { useEffect, useState } from "react";
import { AdminAdPlacementMapPanel } from "@/components/admin-ad-placement-map";
import {
  listSelfServeProductsFn,
  adminSaveSelfServeProductFn,
  getMonetizationDisplayPolicyFn,
  adminSaveMonetizationDisplayPolicyFn,
  sendPerformanceDigestsFn,
} from "@/lib/news/self-serve-revenue-function";
import {
  getEmployerEarnSettingsFn,
  adminSaveEmployerEarnSettingsFn,
} from "@/lib/news/cv-seeker-employer-earn-function";
import { btnClass, inputClass } from "@/components/ui";

export function AdminSelfServePanel() {
  const [products, setProducts] = useState<any[]>([]);
  const [policy, setPolicy] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [empEarn, setEmpEarn] = useState<any>(null);

  async function load() {
    setProducts((await listSelfServeProductsFn({ data: { enabledOnly: false } })) as any[]);
    setPolicy(await getMonetizationDisplayPolicyFn());
    setEmpEarn(await getEmployerEarnSettingsFn().catch(() => null));
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-8">
      <AdminAdPlacementMapPanel />

      <section>
        <h2 className="text-lg font-semibold">Self-serve products</h2>
        <p className="text-xs text-mute">
          Enable, price, auto-fulfill (no admin approval), display mode. Placements paginate by score — safe at millions of rows.
        </p>
        <div className="mt-3 space-y-1 max-h-[28rem] overflow-auto">
          {products.map((p) => (
            <div key={p.product_key} className="flex flex-wrap items-center gap-2 text-xs border rounded-lg px-2 py-1.5">
              <input
                type="checkbox"
                checked={p.enabled !== false}
                onChange={(e) =>
                  void adminSaveSelfServeProductFn({
                    data: { productKey: p.product_key, enabled: e.target.checked },
                  }).then(load)
                }
              />
              <span className="font-medium min-w-[11rem]">{p.label}</span>
              <span className="text-mute">{p.category}</span>
              <label className="flex items-center gap-1">
                Auto
                <input
                  type="checkbox"
                  checked={p.auto_fulfill !== false}
                  onChange={(e) =>
                    void adminSaveSelfServeProductFn({
                      data: { productKey: p.product_key, autoFulfill: e.target.checked },
                    }).then(load)
                  }
                />
              </label>
              <input
                className={inputClass + " w-24"}
                type="number"
                defaultValue={Math.round(Number(p.price_cents || 0) / 100)}
                onBlur={(e) =>
                  void adminSaveSelfServeProductFn({
                    data: {
                      productKey: p.product_key,
                      priceCents: Math.round(Number(e.target.value) * 100),
                    },
                  }).then(load)
                }
              />
              <span>KES</span>
              <select
                className={inputClass + " w-28"}
                defaultValue={p.display_mode || "rail"}
                onChange={(e) =>
                  void adminSaveSelfServeProductFn({
                    data: { productKey: p.product_key, displayMode: e.target.value },
                  }).then(load)
                }
              >
                <option value="rail">Rail</option>
                <option value="sidebar">Sidebar</option>
                <option value="page">Page</option>
                <option value="none">None (unlock only)</option>
              </select>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Display policy (AdSense-safe)</h2>
        <p className="text-xs text-mute">
          Prefer rail/sidebar “Sponsored” labels. Keep in-body monetization off to reduce policy risk.
        </p>
        {policy ? (
          <div className="mt-2 flex flex-wrap gap-3 text-xs">
            {(
              [
                ["show_self_serve_in_body", "In article body", false],
                ["show_self_serve_in_rail", "Content rail", true],
                ["show_self_serve_in_sidebar", "Sidebar", true],
                ["show_self_serve_nav", "Nav / Services", true],
                ["label_as_sponsored", "Label as Sponsored", true],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-1 border rounded px-2 py-1">
                <input
                  type="checkbox"
                  checked={!!policy[key]}
                  onChange={(e) => {
                    const next = { ...policy, [key]: e.target.checked };
                    setPolicy(next);
                    void adminSaveMonetizationDisplayPolicyFn({
                      data: {
                        showSelfServeInBody: !!next.show_self_serve_in_body,
                        showSelfServeInRail: next.show_self_serve_in_rail !== false,
                        showSelfServeInSidebar: next.show_self_serve_in_sidebar !== false,
                        showSelfServeNav: next.show_self_serve_nav !== false,
                        labelAsSponsored: next.label_as_sponsored !== false,
                      },
                    });
                  }}
                />
                {label}
              </label>
            ))}
          </div>
        ) : null}
      </section>

      <section>
        <button
          type="button"
          className={btnClass}
          onClick={() =>
            void sendPerformanceDigestsFn()
              .then((r) => setMsg(`Digests queued/sent: ${r.sent}`))
              .catch((e) => setMsg(e?.message || "Failed"))
          }
        >
          Send performance digests now
        </button>
        {msg ? <p className="text-sm mt-2">{msg}</p> : null}

      <section>
        <h2 className="text-lg font-semibold">Employer engagement earnings</h2>
        <p className="text-xs text-mute">Allow employers to earn from job/advice engagement. Rates set by LedgerlinePress.</p>
        {empEarn ? (
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!empEarn.enabled}
              onChange={(e) =>
                void adminSaveEmployerEarnSettingsFn({
                  data: { enabled: e.target.checked },
                }).then(() => getEmployerEarnSettingsFn().then(setEmpEarn))
              }
            />
            Enable employer earnings
          </label>
        ) : null}
      </section>

      </section>
    </div>
  );
}
