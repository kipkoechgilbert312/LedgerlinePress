import { useEffect, useState } from "react";
import { staffRolesCatalogFn, staffUpdateFn } from "@/lib/news/api-functions";
import { peopleListFn, peopleSearchFn } from "@/lib/news/admin-people-function";
import {
  Avatar,
  Card,
  Empty,
  Notice,
  PageHeader,
  Pill,
  errorText,
  fieldInput,
  fieldLabel,
  fmtDate,
  primaryBtn,
  roleLabel,
  subtleBtn,
  tableCell,
  tableHead,
} from "@/components/people/people-kit";

type Person = {
  userId: string;
  displayName: string;
  handle: string;
  email: string;
  role: string;
  status: string;
  staffTitle: string;
  staffDuties: string;
  staffDepartment: string;
  joinedAt: string;
};

type Role = { id: string; label: string; department?: string; duties?: string };

export function StaffCenter() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [rows, setRows] = useState<Person[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState<Person | null>(null);
  const [adding, setAdding] = useState(false);

  async function load(more: boolean) {
    setLoading(true);
    setError("");
    try {
      const res: any = await peopleListFn({ data: { filter: { segment: "staff" }, limit: 50, cursor: more ? cursor || undefined : undefined } });
      setRows((prev) => (more ? [...prev, ...res.people] : res.people));
      setCursor(res.nextCursor || null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load(false);
    staffRolesCatalogFn()
      .then((r: any) => setRoles(Array.isArray(r) ? r : r.roles || []))
      .catch(() => setRoles([]));
    // Load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSaved(p: Person) {
    setRows((prev) => {
      const exists = prev.some((x) => x.userId === p.userId);
      return exists ? prev.map((x) => (x.userId === p.userId ? p : x)) : [p, ...prev];
    });
    setEditing(null);
    setAdding(false);
    setNote(`${p.displayName || p.handle} updated.`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff"
        description="Desk roles and responsibilities. Each role controls what a person can see and do in the desk."
        actions={
          <button type="button" className={primaryBtn} onClick={() => { setAdding(true); setEditing(null); }}>
            Add staff member
          </button>
        }
      />
      {error ? <Notice tone="err">{error}</Notice> : null}
      {note ? <Notice tone="ok">{note}</Notice> : null}

      {adding ? <StaffPicker roles={roles} onCancel={() => setAdding(false)} onSaved={onSaved} /> : null}
      {editing ? (
        <StaffEditor key={editing.userId} person={editing} roles={roles} onCancel={() => setEditing(null)} onSaved={onSaved} />
      ) : null}

      <Card padded={false} title="Staff members" subtitle={`${rows.length} loaded`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-[#f9fafb]">
              <tr>
                <th className={tableHead}>Person</th>
                <th className={tableHead}>Role</th>
                <th className={tableHead}>Title & department</th>
                <th className={tableHead}>Status</th>
                <th className={tableHead}>Joined</th>
                <th className={tableHead + " text-right"}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.userId} className="border-t border-[#eff2f5]">
                  <td className={tableCell}>
                    <span className="flex items-center gap-3">
                      <Avatar name={p.displayName || p.handle} size={32} />
                      <span>
                        <span className="block font-semibold text-[#181c32]">{p.displayName || "Staff member"}</span>
                        <span className="block text-xs text-[#7e8299]">{p.email || (p.handle ? `@${p.handle}` : "")}</span>
                      </span>
                    </span>
                  </td>
                  <td className={tableCell}><Pill tone="primary">{roleLabel(p.role)}</Pill></td>
                  <td className={tableCell}>
                    {p.staffTitle || "—"}
                    <span className="block text-xs text-[#7e8299]">{p.staffDepartment || ""}</span>
                  </td>
                  <td className={tableCell}><Pill tone={p.status === "active" ? "success" : "warning"}>{p.status || "active"}</Pill></td>
                  <td className={tableCell}>{fmtDate(p.joinedAt)}</td>
                  <td className={tableCell}>
                    <div className="flex justify-end">
                      <button type="button" className={subtleBtn} onClick={() => { setEditing(p); setAdding(false); }}>
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && rows.length === 0 && !error ? <Empty title="No staff members yet" text="Add someone from the button above." /> : null}
        </div>
        {cursor ? (
          <div className="flex justify-center border-t border-[#eff2f5] p-4">
            <button type="button" className={subtleBtn} disabled={loading} onClick={() => void load(true)}>
              {loading ? "Loading…" : "Load more"}
            </button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}

function StaffPicker({ roles, onCancel, onSaved }: { roles: Role[]; onCancel: () => void; onSaved: (p: Person) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [chosen, setChosen] = useState<any | null>(null);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) return setResults([]);
    const t = setTimeout(() => {
      peopleSearchFn({ data: { q: term, limit: 15 } })
        .then((r: any) => setResults(r.people || []))
        .catch(() => setResults([]));
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  if (chosen) {
    return (
      <StaffEditor
        person={{
          userId: chosen.userId,
          displayName: chosen.displayName,
          handle: chosen.handle,
          email: chosen.email,
          role: "editor",
          status: "active",
          staffTitle: "",
          staffDuties: "",
          staffDepartment: "",
          joinedAt: "",
        }}
        roles={roles}
        onCancel={onCancel}
        onSaved={onSaved}
      />
    );
  }

  return (
    <Card title="Add a staff member" subtitle="Find an existing account by email, phone or name. The account must already be registered.">
      <input className={fieldInput} placeholder="Search by email, phone, handle or name" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Find a person" />
      {results.length > 0 ? (
        <ul className="mt-3 divide-y divide-[#eff2f5] rounded-lg border border-[#eff2f5]">
          {results.map((p) => (
            <li key={p.userId}>
              <button type="button" className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#fafbfc]" onClick={() => setChosen(p)}>
                <span>
                  <span className="block text-sm font-semibold text-[#181c32]">{p.displayName}</span>
                  <span className="block text-xs text-[#7e8299]">{p.email || p.phone}</span>
                </span>
                <Pill>{roleLabel(p.role)}</Pill>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 flex justify-end">
        <button type="button" className={subtleBtn} onClick={onCancel}>Cancel</button>
      </div>
    </Card>
  );
}

function StaffEditor({ person, roles, onCancel, onSaved }: { person: Person; roles: Role[]; onCancel: () => void; onSaved: (p: Person) => void }) {
  const [draft, setDraft] = useState<Person>(person);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    setError("");
    try {
      await staffUpdateFn({
        data: {
          targetId: draft.userId,
          role: draft.role,
          status: draft.status,
          staffTitle: draft.staffTitle,
          staffDuties: draft.staffDuties,
          staffDepartment: draft.staffDepartment,
        },
      } as any);
      onSaved(draft);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  }

  const selectedRole = roles.find((r) => r.id === draft.role);
  return (
    <Card
      title={draft.displayName ? `Edit ${draft.displayName}` : "Assign staff role"}
      subtitle="Only admins can change staff roles."
      actions={<button type="button" className={subtleBtn} onClick={onCancel}>Close</button>}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className={fieldLabel} htmlFor="s-role">Role</label>
            <select id="s-role" className={fieldInput} value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })}>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            {selectedRole?.duties ? <p className="mt-1 text-xs text-[#7e8299]">{selectedRole.duties}</p> : null}
          </div>
          <div>
            <label className={fieldLabel} htmlFor="s-status">Status</label>
            <select id="s-status" className={fieldInput} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className={fieldLabel} htmlFor="s-title">Title</label>
            <input id="s-title" className={fieldInput} value={draft.staffTitle} maxLength={80} onChange={(e) => setDraft({ ...draft, staffTitle: e.target.value })} />
          </div>
          <div>
            <label className={fieldLabel} htmlFor="s-dept">Department</label>
            <input id="s-dept" className={fieldInput} value={draft.staffDepartment} maxLength={80} onChange={(e) => setDraft({ ...draft, staffDepartment: e.target.value })} />
          </div>
          <div>
            <label className={fieldLabel} htmlFor="s-duties">Duties</label>
            <input id="s-duties" className={fieldInput} value={draft.staffDuties} maxLength={200} onChange={(e) => setDraft({ ...draft, staffDuties: e.target.value })} />
          </div>
        </div>
      </div>
      {error ? <div className="mt-5"><Notice tone="err">{error}</Notice></div> : null}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className={subtleBtn} onClick={onCancel}>Cancel</button>
        <button type="button" className={primaryBtn} disabled={saving} onClick={() => void save()}>
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </Card>
  );
}
