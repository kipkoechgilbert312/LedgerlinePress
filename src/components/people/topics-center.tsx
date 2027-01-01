import { useEffect, useState } from "react";
import { myAuthorTopicsFn, setAuthorTopicsFn } from "@/lib/news/api-functions";
import { peopleSaveTopicFn, peopleSetTopicActiveFn, peopleTopicsFn } from "@/lib/news/admin-people-function";
import { Card, Notice, PageHeader, Pill, errorText, fieldInput, primaryBtn, subtleBtn, tableCell, tableHead } from "@/components/people/people-kit";

const MANAGERS = ["super_admin", "admin", "editor"];

export function TopicsCenter({ role }: { role: string }) {
  const canManage = MANAGERS.includes(role);
  return (
    <div className="space-y-6">
      <PageHeader
        title="My topics"
        description={
          canManage
            ? "Choose the sections you cover, and manage the topic list every writer can pick from."
            : "Choose the sections you write about. Your selection is saved for your profile."
        }
      />
      <AuthorTopics unlimited={canManage} />
      {canManage ? <TopicCatalogue /> : null}
    </div>
  );
}

function AuthorTopics({ unlimited }: { unlimited: boolean }) {
  const [topics, setTopics] = useState<string[]>([]);
  const [allowed, setAllowed] = useState<string[]>([]);
  const [max, setMax] = useState(4);
  const [canEdit, setCanEdit] = useState(true);
  const [nextEditAt, setNextEditAt] = useState<string | null>(null);
  const [note, setNote] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    myAuthorTopicsFn()
      .then((d: any) => {
        setTopics(d.topics || []);
        setCanEdit(Boolean(d.canEdit));
        setNextEditAt(d.nextEditAt || null);
        setMax(d.settings?.maxAuthorTopics || 4);
        setAllowed(d.settings?.allowedCategories || []);
      })
      .catch((e) => setNote({ tone: "err", text: errorText(e) }));
  }, []);

  function toggle(slug: string) {
    if (!canEdit) return;
    setTopics((prev) => {
      if (prev.includes(slug)) return prev.filter((x) => x !== slug);
      if (!unlimited && prev.length >= max) return prev;
      return [...prev, slug];
    });
  }

  async function save() {
    setSaving(true);
    setNote(null);
    try {
      await setAuthorTopicsFn({ data: { topics } });
      setNote({ tone: "ok", text: "Topics saved." });
      setCanEdit(false);
    } catch (e) {
      setNote({ tone: "err", text: errorText(e) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card
      title="Your sections"
      subtitle={unlimited ? "Staff have no topic limit." : `Up to ${max} topics. You can change them again after the lock period.`}
      actions={<span className="text-xs text-[#7e8299]">{topics.length} selected</span>}
    >
      {!canEdit && nextEditAt ? <p className="mb-4 text-sm text-[#7f1733]">Next change allowed after {String(nextEditAt).slice(0, 10)}.</p> : null}
      {allowed.length === 0 ? (
        <p className="text-sm text-[#7e8299]">No topics are available yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {allowed.map((slug) => {
            const on = topics.includes(slug);
            return (
              <button
                key={slug}
                type="button"
                disabled={!canEdit}
                aria-pressed={on}
                onClick={() => toggle(slug)}
                className={
                  "rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors disabled:opacity-60 " +
                  (on ? "border-[#7f1733] bg-[#7f1733] text-white" : "border-[#dbdfe9] bg-white text-[#3f4254] hover:border-[#7f1733]")
                }
              >
                {slug.replace(/-/g, " ")}
              </button>
            );
          })}
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" className={primaryBtn} disabled={!canEdit || saving} onClick={() => void save()}>
          {saving ? "Saving…" : "Save topics"}
        </button>
        {note ? <span className={"text-sm " + (note.tone === "ok" ? "text-emerald-700" : "text-red-700")}>{note.text}</span> : null}
      </div>
    </Card>
  );
}

function TopicCatalogue() {
  const [builtIn, setBuiltIn] = useState<{ slug: string; label: string }[]>([]);
  const [custom, setCustom] = useState<{ slug: string; label: string; active: boolean }[]>([]);
  const [label, setLabel] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const d: any = await peopleTopicsFn();
    setBuiltIn(d.builtIn || []);
    setCustom(d.custom || []);
  }

  useEffect(() => {
    load().catch((e) => setNote({ tone: "err", text: errorText(e) }));
    // Load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run(fn: () => Promise<unknown>, ok: string) {
    setBusy(true);
    setNote(null);
    try {
      await fn();
      await load();
      setNote({ tone: "ok", text: ok });
    } catch (e) {
      setNote({ tone: "err", text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <Card padded={false} title="Topic catalogue" subtitle="Custom topics can be hidden from writers without being deleted.">
        {note ? <div className="p-5 pb-0"><Notice tone={note.tone}>{note.text}</Notice></div> : null}
        <div className="overflow-x-auto p-5">
          <table className="w-full min-w-[520px]">
            <thead className="bg-[#f9fafb]">
              <tr>
                <th className={tableHead}>Topic</th>
                <th className={tableHead}>Type</th>
                <th className={tableHead}>Status</th>
                <th className={tableHead + " text-right"}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {builtIn.map((t) => (
                <tr key={t.slug} className="border-t border-[#eff2f5]">
                  <td className={tableCell}>
                    <span className="font-semibold text-[#181c32]">{t.label}</span>
                    <span className="block font-mono text-xs text-[#a1a5b7]">{t.slug}</span>
                  </td>
                  <td className={tableCell}>Built in</td>
                  <td className={tableCell}><Pill tone="success">Available</Pill></td>
                  <td className={tableCell} />
                </tr>
              ))}
              {custom.map((t) => (
                <tr key={t.slug} className="border-t border-[#eff2f5]">
                  <td className={tableCell}>
                    {editing === t.slug ? (
                      <div className="flex gap-2">
                        <input className={fieldInput} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Topic name" />
                        <button
                          type="button"
                          className={primaryBtn + " h-10 px-3"}
                          disabled={busy || draft.trim().length < 2}
                          onClick={() =>
                            void run(async () => {
                              await peopleSaveTopicFn({ data: { slug: t.slug, label: draft.trim(), active: t.active } });
                              setEditing(null);
                            }, "Topic renamed.")
                          }
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="font-semibold text-[#181c32]">{t.label}</span>
                        <span className="block font-mono text-xs text-[#a1a5b7]">{t.slug}</span>
                      </>
                    )}
                  </td>
                  <td className={tableCell}>Custom</td>
                  <td className={tableCell}>
                    <Pill tone={t.active ? "success" : "neutral"}>{t.active ? "Available" : "Hidden"}</Pill>
                  </td>
                  <td className={tableCell}>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        className={subtleBtn}
                        onClick={() => {
                          setEditing(t.slug);
                          setDraft(t.label);
                        }}
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        className={subtleBtn}
                        disabled={busy}
                        onClick={() => void run(() => peopleSetTopicActiveFn({ data: { slug: t.slug, active: !t.active } }), t.active ? "Topic hidden." : "Topic shown.")}
                      >
                        {t.active ? "Hide" : "Show"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {custom.length === 0 && builtIn.length === 0 ? <p className="py-6 text-center text-sm text-[#7e8299]">No topics yet.</p> : null}
        </div>
      </Card>

      <Card title="Add a topic" subtitle="Writers will see it in their topic picker straight away.">
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#7e8299]">Topic name</span>
            <input className={fieldInput} value={label} maxLength={60} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Climate finance" />
          </label>
          <p className="text-xs text-[#7e8299]">The web address name is created from this automatically.</p>
          <button
            type="button"
            className={primaryBtn + " w-full"}
            disabled={busy || label.trim().length < 2}
            onClick={() =>
              void run(async () => {
                await peopleSaveTopicFn({ data: { label: label.trim(), active: true } });
                setLabel("");
              }, "Topic added.")
            }
          >
            Add topic
          </button>
        </div>
      </Card>
    </div>
  );
}
