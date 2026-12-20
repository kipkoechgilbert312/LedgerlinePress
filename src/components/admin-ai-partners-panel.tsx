import { useEffect, useState } from "react";
import {
  adminListAiPartnersFn,
  adminSaveAiPartnerFn,
  adminListAiRolesFn,
  adminSaveAiRoleFn,
  seedDefaultEditorPromptFn,
  aiWriteArticleFn,
} from "@/lib/news/ai-partners.server";
import { btnClass, inputClass } from "@/components/ui";

export function AdminAiPartnersPanel() {
  const [partners, setPartners] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [topic, setTopic] = useState("");
  const [draft, setDraft] = useState("");

  async function load() {
    setPartners((await adminListAiPartnersFn().catch(() => [])) as any[]);
    setRoles((await adminListAiRolesFn().catch(() => [])) as any[]);
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold">AI partners (LedgerlinePress)</h2>
        <p className="text-xs text-mute">
          Manage API keys and models. Prefer env vars AI_KEY_GROK / XAI_API_KEY / OPENAI_API_KEY / ANTHROPIC_API_KEY.
          Authors never see partner names — feedback is labeled editorial desk only.
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          {partners.map((p) => (
            <li key={p.id} className="rounded-xl border p-3 space-y-2">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="font-medium">{p.label}</span>
                <span className="text-xs text-mute">{p.key} · {p.provider}</span>
                <label className="text-xs flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={!!p.enabled}
                    onChange={(e) =>
                      void adminSaveAiPartnerFn({
                        data: {
                          key: p.key,
                          label: p.label,
                          provider: p.provider,
                          baseUrl: p.base_url,
                          model: p.model,
                          enabled: e.target.checked,
                          priority: p.priority,
                        },
                      }).then(load)
                    }
                  />
                  Enabled
                </label>
                {p.has_key ? <span className="text-[10px] text-teal-700">key set</span> : (
                  <span className="text-[10px] text-amber-700">no key in DB (env ok)</span>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  className={inputClass}
                  placeholder="Model"
                  defaultValue={p.model}
                  onBlur={(e) =>
                    void adminSaveAiPartnerFn({
                      data: {
                        key: p.key,
                        label: p.label,
                        model: e.target.value,
                        enabled: p.enabled,
                        provider: p.provider,
                        baseUrl: p.base_url,
                      },
                    })
                  }
                />
                <input
                  className={inputClass}
                  placeholder="Base URL"
                  defaultValue={p.base_url}
                  onBlur={(e) =>
                    void adminSaveAiPartnerFn({
                      data: {
                        key: p.key,
                        label: p.label,
                        baseUrl: e.target.value,
                        enabled: p.enabled,
                        provider: p.provider,
                        model: p.model,
                      },
                    })
                  }
                />
                <input
                  className={inputClass}
                  type="password"
                  placeholder="API key (leave blank to keep)"
                  onBlur={(e) => {
                    if (!e.target.value) return;
                    void adminSaveAiPartnerFn({
                      data: {
                        key: p.key,
                        label: p.label,
                        apiKey: e.target.value,
                        enabled: p.enabled,
                        provider: p.provider,
                        model: p.model,
                        baseUrl: p.base_url,
                      },
                    }).then(() => {
                      e.target.value = "";
                      setMsg("Key saved for " + p.label);
                      return load();
                    });
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold">AI roles</h2>
        <p className="text-xs text-mute">
          Enable Editor to auto-review submissions. Auto-apply decision can approve/reject without human click.
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          {roles.map((r) => (
            <li key={r.role_key} className="rounded-xl border p-3 flex flex-wrap gap-3 items-center">
              <span className="font-medium min-w-[10rem]">{r.label}</span>
              <label className="text-xs flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={!!r.enabled}
                  onChange={(e) =>
                    void adminSaveAiRoleFn({
                      data: { roleKey: r.role_key, enabled: e.target.checked },
                    }).then(load)
                  }
                />
                Enabled
              </label>
              <label className="text-xs flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={!!r.auto_apply_decision}
                  onChange={(e) =>
                    void adminSaveAiRoleFn({
                      data: { roleKey: r.role_key, autoApplyDecision: e.target.checked },
                    }).then(load)
                  }
                />
                Auto-apply decision
              </label>
              <select
                className={inputClass + " w-40"}
                value={r.partner_id || ""}
                onChange={(e) =>
                  void adminSaveAiRoleFn({
                    data: { roleKey: r.role_key, partnerId: e.target.value },
                  }).then(load)
                }
              >
                <option value="">Best available partner</option>
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={btnClass + " mt-3"}
          onClick={() =>
            void seedDefaultEditorPromptFn().then(() => setMsg("Default editor/writer prompts loaded"))
          }
        >
          Load default editor + writer prompts
        </button>
      </section>

      <section>
        <h2 className="text-lg font-semibold">AI write (staff)</h2>
        <div className="flex gap-2 mt-2">
          <input
            className={inputClass}
            placeholder="Topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void aiWriteArticleFn({ data: { topic, wordTarget: 800 } })
                .then((r) => {
                  setDraft(r.markdown || "");
                  setMsg("Draft generated");
                })
                .catch((e) => setMsg(e?.message || "Failed"))
            }
          >
            Generate draft
          </button>
        </div>
        {draft ? (
          <pre className="mt-2 max-h-64 overflow-auto text-xs border rounded p-2 whitespace-pre-wrap">{draft}</pre>
        ) : null}
      </section>

      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
    </div>
  );
}
