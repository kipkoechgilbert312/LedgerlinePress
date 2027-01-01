import { useEffect, useState } from "react";
import { saveContributorSettingsFn } from "@/lib/news/api-functions";
import { peopleListFn, peopleTopicsFn } from "@/lib/news/admin-people-function";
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
  primaryBtn,
  roleLabel,
  subtleBtn,
  tableCell,
  tableHead,
} from "@/components/people/people-kit";

const EDITORS = ["markdown", "richtext", "block"];
const REVIEW_MODES = [
  { id: "queue", label: "Review queue" },
  { id: "auto", label: "Publish automatically" },
];
const CONTRIB_ROLES = [
  "author", "columnist", "specialist", "recipe_chef", "community_reporter", "career_adviser",
  "football_analyst", "hope_contributor", "heartbridge", "soko_seller", "open_feed",
];

type Row = {
  userId: string;
  displayName: string;
  handle: string;
  email: string;
  role: string;
  status: string;
  specialtyLabel: string;
  categoryAllowlist: string[];
  allowedEditors: string[];
  reviewMode: string;
  canAppearFront: boolean;
  earningsDisabled: boolean;
};

export function ContributorsCenter() {
  const [rows, setRows] = useState<Row[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [topicOptions, setTopicOptions] = useState<{ slug: string; label: string }[]>([]);

  async function load(more: boolean) {
    setLoading(true);
    setError("");
    try {
      const res: any = await peopleListFn({
        data: {
          filter: { segment: "contributors", role: role || undefined, q: search.trim() || undefined },
          limit: 50,
          cursor: more ? cursor || undefined : undefined,
        },
      });
      setRows((prev) => (more ? [...prev, ...res.people] : res.people));
      setCursor(res.nextCursor || null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(() => void load(false), 300);
    return () => clearTimeout(t);
    // Reload when the search or role filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, role]);

  useEffect(() => {
    peopleTopicsFn()
      .then((d: any) => {
        const all = [...(d.builtIn || []), ...(d.custom || []).filter((c: any) => c.active)];
        setTopicOptions(all);
      })
      .catch(() => setTopicOptions([]));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contributors"
        description="Authors, columnists, specialists and other contributors. Set what each one covers, how their work is reviewed, and whether they earn."
      />
      {error ? <Notice tone="err">{error}</Notice> : null}

      {editing ? (
        <ContributorEditor
          key={editing.userId}
          row={editing}
          topics={topicOptions}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setRows((prev) => prev.map((r) => (r.userId === updated.userId ? updated : r)));
            setEditing(null);
          }}
        />
      ) : null}

      <Card padded={false}>
        <div className="grid gap-3 border-b border-[#eff2f5] p-5 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className={fieldLabel} htmlFor="contrib-search">Search</label>
            <input id="contrib-search" className={fieldInput} placeholder="Name, handle or email" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div>
            <label className={fieldLabel} htmlFor="contrib-role">Role</label>
            <select id="contrib-role" className={fieldInput} value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">All contributor roles</option>
              {CONTRIB_ROLES.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead className="bg-[#f9fafb]">
              <tr>
                <th className={tableHead}>Contributor</th>
                <th className={tableHead}>Role</th>
                <th className={tableHead}>Covers</th>
                <th className={tableHead}>Review</th>
                <th className={tableHead}>Status</th>
                <th className={tableHead + " text-right"}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.userId} className="border-t border-[#eff2f5]">
                  <td className={tableCell}>
                    <span className="flex items-center gap-3">
                      <Avatar name={r.displayName || r.handle} size={32} />
                      <span>
                        <span className="block font-semibold text-[#181c32]">{r.displayName || "Contributor"}</span>
                        <span className="block text-xs text-[#7e8299]">{r.email || (r.handle ? `@${r.handle}` : "")}</span>
                      </span>
                    </span>
                  </td>
                  <td className={tableCell}>{roleLabel(r.role)}</td>
                  <td className={tableCell}>
                    {r.categoryAllowlist.length ? `${r.categoryAllowlist.length} section${r.categoryAllowlist.length === 1 ? "" : "s"}` : "All sections"}
                    {r.specialtyLabel ? <span className="block text-xs text-[#7e8299]">{r.specialtyLabel}</span> : null}
                  </td>
                  <td className={tableCell}>{REVIEW_MODES.find((m) => m.id === r.reviewMode)?.label || r.reviewMode}</td>
                  <td className={tableCell}>
                    <Pill tone={r.status === "active" ? "success" : "warning"}>{r.status || "active"}</Pill>
                    {r.earningsDisabled ? <Pill tone="danger">Earnings off</Pill> : null}
                  </td>
                  <td className={tableCell}>
                    <div className="flex justify-end">
                      <button type="button" className={subtleBtn} onClick={() => setEditing(r)}>
                        Manage
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && rows.length === 0 ? <Empty title="No contributors match" text="Try another role or clear the search." /> : null}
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

function ContributorEditor({
  row,
  topics,
  onClose,
  onSaved,
}: {
  row: Row;
  topics: { slug: string; label: string }[];
  onClose: () => void;
  onSaved: (r: Row) => void;
}) {
  const [draft, setDraft] = useState<Row>(row);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleIn(list: string[], value: string) {
    return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      await saveContributorSettingsFn({
        data: {
          targetId: draft.userId,
          role: draft.role,
          status: draft.status,
          specialtyLabel: draft.specialtyLabel,
          categoryAllowlist: draft.categoryAllowlist,
          allowedEditors: draft.allowedEditors,
          reviewMode: draft.reviewMode,
          canAppearFront: draft.canAppearFront,
          earningsDisabled: draft.earningsDisabled,
        },
      } as any);
      onSaved(draft);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card
      title={`Manage ${row.displayName || row.handle || "contributor"}`}
      subtitle={roleLabel(row.role)}
      actions={<button type="button" className={subtleBtn} onClick={onClose}>Close</button>}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className={fieldLabel} htmlFor="c-status">Status</label>
            <select id="c-status" className={fieldInput} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </div>
          <div>
            <label className={fieldLabel} htmlFor="c-specialty">Specialty label</label>
            <input id="c-specialty" className={fieldInput} value={draft.specialtyLabel} maxLength={80} onChange={(e) => setDraft({ ...draft, specialtyLabel: e.target.value })} placeholder="e.g. Senior football analyst" />
          </div>
          <div>
            <label className={fieldLabel} htmlFor="c-review">Review</label>
            <select id="c-review" className={fieldInput} value={draft.reviewMode} onChange={(e) => setDraft({ ...draft, reviewMode: e.target.value })}>
              {REVIEW_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-[#3f4254]">
            <input type="checkbox" checked={draft.canAppearFront} onChange={(e) => setDraft({ ...draft, canAppearFront: e.target.checked })} />
            Can appear on the front page
          </label>
          <label className="flex items-center gap-2 text-sm text-[#3f4254]">
            <input type="checkbox" checked={draft.earningsDisabled} onChange={(e) => setDraft({ ...draft, earningsDisabled: e.target.checked })} />
            Turn off earnings for this contributor
          </label>
        </div>
        <div className="space-y-5">
          <div>
            <span className={fieldLabel}>Sections they cover</span>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => {
                const on = draft.categoryAllowlist.includes(t.slug);
                return (
                  <button
                    key={t.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDraft({ ...draft, categoryAllowlist: toggleIn(draft.categoryAllowlist, t.slug) })}
                    className={"rounded-full border px-3 py-1 text-xs font-semibold " + (on ? "border-[#7f1733] bg-[#7f1733] text-white" : "border-[#dbdfe9] text-[#3f4254]")}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-xs text-[#7e8299]">Leave empty to allow every section.</p>
          </div>
          <div>
            <span className={fieldLabel}>Editors they can use</span>
            <div className="flex flex-wrap gap-2">
              {EDITORS.map((ed) => {
                const on = draft.allowedEditors.includes(ed);
                return (
                  <button
                    key={ed}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDraft({ ...draft, allowedEditors: toggleIn(draft.allowedEditors, ed) })}
                    className={"rounded-full border px-3 py-1 text-xs font-semibold capitalize " + (on ? "border-[#7f1733] bg-[#7f1733] text-white" : "border-[#dbdfe9] text-[#3f4254]")}
                  >
                    {ed}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {error ? <div className="mt-5"><Notice tone="err">{error}</Notice></div> : null}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className={subtleBtn} onClick={onClose}>Cancel</button>
        <button type="button" className={primaryBtn} disabled={saving} onClick={() => void save()}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </Card>
  );
}
