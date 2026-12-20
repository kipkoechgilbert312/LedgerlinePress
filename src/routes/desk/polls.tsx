import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RequireAuth } from "@/lib/auth/gates";
import { SiteFrame } from "@/components/site-frame";
import {
  adminListElectionPollsFn,
  adminSaveElectionPollFn,
  adminCloseElectionPollFn,
  adminDeleteElectionPollFn,
  adminSetElectionPollExpiryFn,
} from "@/lib/news/election-polls-function";
import { btnClass, inputClass, areaClass } from "@/components/ui"
import { ImageUploadField } from "@/components/image-upload-field";

export const Route = createFileRoute("/desk/polls")({
  component: () => (
    <RequireAuth redirectTo="/login/admin" loadingLabel="Opening polls manager…">
      <SiteFrame>
        <DeskPollsPage />
      </SiteFrame>
    </RequireAuth>
  ),
});

type OptDraft = {
  id?: string;
  label: string;
  party: string;
  partyColor?: string;
  imageUrl: string;
  bio: string;
};

function DeskPollsPage() {
  const [polls, setPolls] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [question, setQuestion] = useState("");
  const [description, setDescription] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [price, setPrice] = useState("50");
  const [celebrationDays, setCelebrationDays] = useState("3");
  const [publicDelayHours, setPublicDelayHours] = useState("24");
  const [commentsEnabled, setCommentsEnabled] = useState(true);
  const [adsEnabled, setAdsEnabled] = useState(true);
  const [sitewideCelebration, setSitewideCelebration] = useState(true);
  const [status, setStatus] = useState("active");
  const [options, setOptions] = useState<OptDraft[]>([
    { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" },
    { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" },
  ]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string>("");
  const [expiryDraft, setExpiryDraft] = useState<Record<string, string>>({});

  async function reload() {
    const r = await adminListElectionPollsFn();
    setPolls(r.polls || []);
  }

  useEffect(() => {
    void reload().catch(() => setPolls([]));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const clean = options.filter((o) => o.label.trim());
      if (clean.length < 2) throw new Error("Add at least two candidates.");
      if (clean.some((o) => !String(o.imageUrl || "").trim())) {
        throw new Error("Each candidate must have a photo. Upload an image for every candidate before saving.");
      }
      await adminSaveElectionPollFn({
        data: {
          id: editingId || undefined,
          title: title || question,
          question,
          description,
          status,
          endsAt: endsAt ? new Date(endsAt).toISOString() : null,
          resultsPriceCents: Math.round(parseFloat(price || "0") * 100),
          celebrationDays: parseInt(celebrationDays || "3", 10),
          publicResultsDelayHours: parseInt(publicDelayHours || "24", 10),
          commentsEnabled,
          adsEnabled,
          sitewideCelebration,
          requireFingerprint: true,
          options: clean.map((o, i) => ({
            label: o.label,
            party: o.party,
            imageUrl: o.imageUrl,
            bio: o.bio,
            sortOrder: i * 10,
          })),
        },
      });
      setMsg("Poll saved.");
      setTitle("");
      setQuestion("");
      setDescription("");
      setOptions([
        { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" },
        { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" },
      ]);
      await reload();
    } catch (err: any) {
      setMsg(err?.message || "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-2xl">Election polls (admin)</h1>
      <p className="mt-1 text-sm text-mute">
        Add candidates with name, party, and photo. Voters see photos and party labels, then vote for their preferred candidate.
      </p>
      <p className="mt-1 text-sm text-mute">
        Create polls with candidate photos, voting deadline, results token price, and celebration
        window after the winner is announced.
      </p>

      <form onSubmit={save} className="mt-6 space-y-3 rounded-xl border border-line p-4">
        <input
          className={inputClass + " w-full"}
          placeholder="Title (e.g. Presidential poll 2026)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className={inputClass + " w-full"}
          placeholder="Question *"
          required
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <textarea
          className={areaClass + " w-full"}
          rows={2}
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="text-xs">Ends at</label>
            <input
              type="datetime-local"
              className={inputClass + " mt-1 w-full"}
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs">Results price (KES)</label>
            <input
              className={inputClass + " mt-1 w-full"}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              type="number"
              min={0}
              step="1"
            />
          </div>
          <div>
            <label className="text-xs">Celebration days</label>
            <input
              className={inputClass + " mt-1 w-full"}
              value={celebrationDays}
              onChange={(e) => setCelebrationDays(e.target.value)}
              type="number"
              min={1}
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs">Public results delay (hours after close)</label>
            <input
              className={inputClass + " mt-1 w-full"}
              value={publicDelayHours}
              onChange={(e) => setPublicDelayHours(e.target.value)}
              type="number"
              min={0}
            />
            <p className="mt-1 text-[11px] text-mute">Default 24h — site shows winner + flowers, not tallies, until then.</p>
          </div>
          <div>
            <label className="text-xs">Status</label>
            <select
              className={inputClass + " mt-1 w-full"}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={sitewideCelebration} onChange={(e) => setSitewideCelebration(e.target.checked)} />
            Site-wide celebration banner
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={commentsEnabled} onChange={(e) => setCommentsEnabled(e.target.checked)} />
            Comments enabled
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={adsEnabled} onChange={(e) => setAdsEnabled(e.target.checked)} />
            Ads on poll page
          </label>
        </div>

        <p className="pt-2 text-sm font-semibold">Candidates</p>
        {options.map((o, idx) => (
          <div key={idx} className="grid gap-2 rounded border border-line p-3 sm:grid-cols-2">
            <input
              className={inputClass}
              placeholder="Name"
              value={o.label}
              onChange={(e) => {
                const next = [...options];
                next[idx] = { ...o, label: e.target.value };
                setOptions(next);
              }}
            />
            <input
              className={inputClass}
              placeholder="Party"
              value={o.party}
              onChange={(e) => {
                const next = [...options];
                next[idx] = { ...o, party: e.target.value };
                setOptions(next);
              }}
            />
            <div className="sm:col-span-2">
              <ImageUploadField
                label="Candidate photo (upload from phone)"
                value={o.imageUrl || ""}
                onChange={(url) => {
                  const next = [...options];
                  next[idx] = { ...o, imageUrl: url };
                  setOptions(next);
                }}
              />
            </div>
            <input
              className={inputClass + " sm:col-span-2"}
              placeholder="Short bio"
              value={o.bio}
              onChange={(e) => {
                const next = [...options];
                next[idx] = { ...o, bio: e.target.value };
                setOptions(next);
              }}
            />
          </div>
        ))}
        <button
          type="button"
          className="text-sm text-teal-800 underline"
          onClick={() =>
            setOptions([...options, { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" }])
          }
        >
          + Add candidate
        </button>

        <button type="submit" className={btnClass} disabled={busy}>
          {busy ? "Saving…" : editingId ? "Update poll" : "Publish poll"}
        </button>
        {msg ? <p className="text-sm text-slate-700">{msg}</p> : null}
      </form>

      <h2 className="mt-10 font-serif text-xl">Existing polls</h2>
      <ul className="mt-3 space-y-3">
        {polls.map((p) => (
          <li key={p.id} className="rounded-lg border border-line p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong>{p.title}</strong>{" "}
                <span className="text-mute">({p.status})</span>
                {editingId === p.id ? (
                  <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                    Editing
                  </span>
                ) : null}
                <p className="text-mute">{p.question}</p>
                <p className="text-xs text-mute">
                  {p.totalVotes ?? 0} votes · results KSh {((p.resultsPriceCents || 0) / 100).toLocaleString()}
                  {p.endsAt ? ` · ends ${new Date(p.endsAt).toLocaleString()}` : " · no expiry"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={btnClass + " text-xs"}
                  onClick={() => {
                    setEditingId(p.id);
                    setTitle(p.title || "");
                    setQuestion(p.question || "");
                    setDescription(p.description || "");
                    setStatus(p.status || "active");
                    setEndsAt(p.endsAt ? new Date(p.endsAt).toISOString().slice(0, 16) : "");
                    setPrice(String(((p.resultsPriceCents || 0) / 100) || 50));
                    setCelebrationDays(String(p.celebrationDays ?? 3));
                    setPublicDelayHours(String(p.publicResultsDelayHours ?? 24));
                    setCommentsEnabled(p.commentsEnabled !== false);
                    setAdsEnabled(p.adsEnabled !== false);
                    setSitewideCelebration(p.sitewideCelebration !== false);
                    setOptions(
                      (p.options || []).length
                        ? (p.options || []).map((o: any) => ({
                            id: o.id,
                            label: o.label || "",
                            party: o.party || "",
                            partyColor: o.partyColor || "#1B4F72",
                            imageUrl: o.imageUrl || "",
                            bio: o.bio || "",
                          }))
                        : [
                            { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" },
                            { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" },
                          ],
                    );
                    setMsg("Editing poll — update the form above and click Publish poll.");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Edit
                </button>
                {p.status === "active" ? (
                  <button
                    type="button"
                    className={btnClass + " text-xs"}
                    onClick={() =>
                      void adminCloseElectionPollFn({ data: { pollId: p.id } }).then(() => reload())
                    }
                  >
                    Close & announce winner
                  </button>
                ) : null}
                <button
                  type="button"
                  className="rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-800"
                  onClick={() => {
                    if (!confirm("Delete this poll and all its votes? This cannot be undone.")) return;
                    void adminDeleteElectionPollFn({ data: { pollId: p.id } })
                      .then(() => {
                        setMsg("Poll deleted");
                        if (editingId === p.id) setEditingId("");
                        return reload();
                      })
                      .catch((e: any) => setMsg(e?.message || "Delete failed"));
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap items-end gap-2">
              <label className="text-xs text-mute">
                Set expiry
                <input
                  type="datetime-local"
                  className={inputClass + " mt-0.5 h-9 text-xs"}
                  value={
                    expiryDraft[p.id] ??
                    (p.endsAt ? new Date(p.endsAt).toISOString().slice(0, 16) : "")
                  }
                  onChange={(e) =>
                    setExpiryDraft((d) => ({ ...d, [p.id]: e.target.value }))
                  }
                />
              </label>
              <button
                type="button"
                className={btnClass + " text-xs h-9"}
                onClick={() => {
                  const val = expiryDraft[p.id] ?? (p.endsAt ? new Date(p.endsAt).toISOString().slice(0, 16) : "");
                  void adminSetElectionPollExpiryFn({
                    data: { pollId: p.id, endsAt: val || null },
                  })
                    .then(() => {
                      setMsg(val ? "Expiry updated" : "Expiry cleared");
                      return reload();
                    })
                    .catch((e: any) => setMsg(e?.message || "Could not set expiry"));
                }}
              >
                Save expiry
              </button>
              {p.endsAt ? (
                <button
                  type="button"
                  className="text-xs underline text-mute"
                  onClick={() => {
                    void adminSetElectionPollExpiryFn({ data: { pollId: p.id, endsAt: null } })
                      .then(() => {
                        setMsg("Expiry cleared");
                        return reload();
                      });
                  }}
                >
                  Clear expiry
                </button>
              ) : null}
            </div>
            <ul className="mt-2 flex flex-wrap gap-2">
              {(p.options || []).map((o: any) => (
                <li
                  key={o.id}
                  className="flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-xs"
                  style={o.partyColor ? { borderColor: o.partyColor, background: o.partyColor + "18" } : undefined}
                >
                  {o.imageUrl ? (
                    <img src={o.imageUrl} alt="" className="h-5 w-5 rounded-full object-cover" />
                  ) : null}
                  <span className="font-medium">{o.label}</span>
                  {o.party ? <span className="text-mute">· {o.party}</span> : null}
                  <span className="font-semibold">{o.votes ?? 0}</span>
                  {o.pct != null ? <span className="text-mute">({o.pct}%)</span> : null}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
