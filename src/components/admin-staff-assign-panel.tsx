import { useEffect, useState } from "react";
import {
  adminListPermissionDefsFn,
  adminAssignStaffFn,
  adminRevokeStaffFn,
  listHomepageWidgetsFn,
  adminSaveHomepageWidgetFn,
} from "@/lib/news/habit-staff.server";
import { btnClass, inputClass } from "@/components/ui";

export function AdminStaffAssignPanel() {
  const [defs, setDefs] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [templateId, setTemplateId] = useState("tpl-editor");
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");
  const [widgets, setWidgets] = useState<any[]>([]);

  async function load() {
    const r = await adminListPermissionDefsFn();
    setDefs(r.defs || []);
    setTemplates(r.templates || []);
    setAssignments(r.assignments || []);
    const w = await listHomepageWidgetsFn().catch(() => []);
    setWidgets(w as any[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function assign() {
    try {
      const r = await adminAssignStaffFn({
        data: { email, userId: userId || undefined, templateId, title, sendEmail: true },
      });
      setMsg(r.message + (r.tempPassword ? ` Temp password: ${r.tempPassword}` : ""));
      await load();
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold">Hire / promote staff</h2>
        <p className="text-xs text-mute mt-1">
          Assign a role template. Their desk tabs are created automatically. Login details can be emailed when SMTP is configured.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input className={inputClass} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={inputClass} placeholder="Existing user id (optional)" value={userId} onChange={(e) => setUserId(e.target.value)} />
          <input className={inputClass} placeholder="Title e.g. Homepage editor" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select className={inputClass} value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className={btnClass + " mt-3"} onClick={() => void assign()}>
          Assign & provision dashboard
        </button>
        {msg ? <p className="text-sm mt-2 text-teal-800">{msg}</p> : null}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left border-b">
                <th className="py-1">Email</th>
                <th>Title</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((a) => (
                <tr key={a.id} className="border-b border-line">
                  <td className="py-1">{a.email}</td>
                  <td>{a.title || a.template_id}</td>
                  <td>{a.status}</td>
                  <td>
                    {a.status === "active" ? (
                      <button
                        type="button"
                        className="underline"
                        onClick={() => void adminRevokeStaffFn({ data: { userId: a.user_id } }).then(load)}
                      >
                        Revoke
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Homepage widgets</h2>
        <p className="text-xs text-mute">Enable, reorder, mark premium or paid advertising slots.</p>
        <div className="mt-2 space-y-1">
          {widgets.map((w) => (
            <div key={w.key} className="flex flex-wrap items-center gap-2 text-xs border border-line rounded-lg px-2 py-1.5">
              <input
                type="checkbox"
                checked={w.enabled !== false}
                onChange={(e) =>
                  void adminSaveHomepageWidgetFn({
                    data: { key: w.key, enabled: e.target.checked },
                  }).then(load)
                }
              />
              <span className="font-medium min-w-[10rem]">{w.label}</span>
              <span className="text-mute">{w.slot}</span>
              <label className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={!!w.is_paid_slot}
                  onChange={(e) =>
                    void adminSaveHomepageWidgetFn({
                      data: { key: w.key, isPaidSlot: e.target.checked },
                    }).then(load)
                  }
                />
                Paid slot
              </label>
              <input
                className={inputClass + " w-20"}
                type="number"
                defaultValue={Math.round(Number(w.price_cents || 0) / 100)}
                onBlur={(e) =>
                  void adminSaveHomepageWidgetFn({
                    data: { key: w.key, priceCents: Math.round(Number(e.target.value) * 100) },
                  }).then(load)
                }
              />
              <span>KES</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Permission catalog</h2>
        <ul className="mt-2 grid sm:grid-cols-2 gap-1 text-xs">
          {defs.map((d) => (
            <li key={d.key} className="border border-line rounded px-2 py-1">
              <span className="font-medium">{d.label}</span>
              <span className="text-mute"> · {d.category}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
