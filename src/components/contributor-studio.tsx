import { useEffect, useState } from "react";
import { btnClass, btnLine, inputClass } from "@/components/ui";
import { listOpenCommunityCategoriesFn } from "@/lib/news/community-updates-function";
import {
  contributorListPostsFn, contributorSavePostFn, contributorDeletePostFn, contributorPinPostFn,
  contributorStatsFn, contributorAppealFn, contributorCommentsFn, contributorReplyFn, contributorEarningsStatusFn,
} from "@/lib/news/community-studio-function";
import { MAX_PHOTOS, splitParagraphs } from "@/lib/news/community-studio-rules";
import { communityOptionsFn } from "@/lib/news/community-directory-function";
import { setContentAdsFn, creatorAdsStatusFn } from "@/lib/news/ads-manager-function";

type Photo = { url: string; placement: number };

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft", pending: "In review", scheduled: "Scheduled", published: "Live", rejected: "Not approved",
};
const SAVED_MESSAGE: Record<string, string> = {
  draft: "Draft saved.", pending: "Sent for review.", scheduled: "Scheduled. It will be reviewed before it goes live.",
  published: "Published.",
};
const BLANK = { id: "", body: "", categoryId: "", communityId: "", photos: [] as Photo[], copyrightDeclared: false, scheduledFor: "" };
const FILTERS: [string, string][] = [["", "All"], ["draft", "Drafts"], ["pending", "In review"], ["scheduled", "Scheduled"], ["published", "Live"], ["rejected", "Not approved"]];

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const s = String(reader.result || "");
      resolve(s.includes(",") ? s.split(",")[1] : s);
    };
    reader.onerror = () => reject(new Error("Could not read that photo."));
    reader.readAsDataURL(file);
  });
}

/** Up to three photos, uploaded from the phone or computer, each placed between paragraphs. */
function PhotoPicker({ photos, paragraphs, onChange }: { photos: Photo[]; paragraphs: number; onChange: (p: Photo[]) => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function addFiles(files: FileList | null) {
    if (!files || !files.length) return;
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) { setNote(`You can attach up to ${MAX_PHOTOS} photos.`); return; }
    setBusy(true);
    setNote("");
    const added: Photo[] = [];
    try {
      for (const file of Array.from(files).slice(0, room)) {
        if (!file.type.startsWith("image/")) { setNote("Only image files can be added."); continue; }
        if (file.size > 8 * 1024 * 1024) { setNote("Each photo must be 8 MB or smaller."); continue; }
        const base64Data = await readAsBase64(file);
        const { uploadImageFn } = await import("@/lib/news/api-functions");
        const r: any = await uploadImageFn({ data: { fileName: file.name || "photo.jpg", contentType: file.type || "image/jpeg", base64Data } });
        if (!r?.url) throw new Error("The upload did not return a photo link. Try again.");
        added.push({ url: r.url, placement: 0 });
      }
      if (added.length) onChange([...photos, ...added]);
      if (Array.from(files).length > room) setNote(`Only ${room} more photo${room === 1 ? "" : "s"} fit. Up to ${MAX_PHOTOS} per update.`);
    } catch (e: any) {
      setNote(e?.message || "Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function setPlacement(i: number, placement: number) {
    onChange(photos.map((p, j) => (j === i ? { ...p, placement } : p)));
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm text-ink">
        Photos ({photos.length}/{MAX_PHOTOS})
        <input type="file" accept="image/*" multiple disabled={busy || photos.length >= MAX_PHOTOS}
          className="mt-1 block w-full text-sm" onChange={(e) => { void addFiles(e.target.files); e.target.value = ""; }} />
      </label>
      <p className="text-xs text-mute">Choose photos from your phone or computer. Each is up to 8 MB.</p>
      {note ? <p role="status" className="text-xs text-amber-800">{note}</p> : null}
      {photos.map((p, i) => (
        <div key={p.url + i} className="flex flex-wrap items-center gap-3 rounded-lg border border-line p-2">
          <img src={p.url} alt="" className="h-16 w-20 rounded object-cover" />
          <label className="flex-1 text-xs text-ink">
            Position
            <select className={inputClass + " mt-1 w-full"} value={Math.min(p.placement, paragraphs)} onChange={(e) => setPlacement(i, Number(e.target.value))}>
              <option value={0}>Above the text</option>
              {Array.from({ length: paragraphs }, (_, k) => k + 1).map((k) => (
                <option key={k} value={k}>After paragraph {k}</option>
              ))}
            </select>
          </label>
          <button type="button" className={btnLine} onClick={() => onChange(photos.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      {photos.length ? <p className="text-xs text-mute">Leave a blank line between paragraphs to give photos a place between them.</p> : null}
    </div>
  );
}

/** The update as readers will see it: photos placed between the paragraphs. */
function Story({ body, photos }: { body: string; photos: Photo[] }) {
  const paras = splitParagraphs(body);
  const at = (k: number) => photos.filter((p) => p.placement === k).map((p, i) => (
    <img key={k + "-" + i} src={p.url} alt="" className="my-3 w-full rounded-xl object-cover" />
  ));
  return (
    <div className="space-y-3 text-[15px] text-ink">
      {at(0)}
      {paras.map((para, i) => (
        <div key={i}>
          <p className="whitespace-pre-line">{para}</p>
          {at(i + 1)}
        </div>
      ))}
    </div>
  );
}

function Change({ label, value }: { label: string; value: number | null }) {
  const shown = value === null ? "no earlier data" : `${value > 0 ? "+" : ""}${value}%`;
  return (
    <div className="rounded-xl border border-line p-3">
      <p className="text-xs text-mute">{label}</p>
      <p className="text-lg font-semibold text-ink">{shown}</p>
    </div>
  );
}

export function ContributorStudio() {
  const [cats, setCats] = useState<any[]>([]);
  const [communities, setCommunities] = useState<any[]>([]);
  const [data, setData] = useState<{ pinnedId: string; posts: any[] }>({ pinnedId: "", posts: [] });
  const [stats, setStats] = useState<any>(null);
  const [earnings, setEarnings] = useState<any>(null);
  const [draft, setDraft] = useState<any>(BLANK);
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [openId, setOpenId] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [replyText, setReplyText] = useState("");
  const [appealId, setAppealId] = useState("");
  const [appealText, setAppealText] = useState("");

  async function load() {
    try {
      setData((await contributorListPostsFn({ data: { status: filter } })) as any);
      setStats(await contributorStatsFn({ data: { days: 30 } }));
      setEarnings(await contributorEarningsStatusFn());
    } catch (e: any) {
      setErr(e?.message || "Could not load your updates.");
    }
  }

  useEffect(() => {
    listOpenCommunityCategoriesFn().then((r: any) => setCats(Array.isArray(r) ? r : [])).catch(() => setCats([]));
    communityOptionsFn().then((r: any) => setCommunities(Array.isArray(r) ? r : [])).catch(() => setCommunities([]));
  }, []);
  useEffect(() => { void load(); }, [filter]);

  async function run(fn: () => Promise<any>, ok?: (r: any) => string) {
    setBusy(true); setErr(""); setMsg("");
    try {
      const r = await fn();
      setMsg(ok ? ok(r) : "Saved.");
      await load();
      return r;
    } catch (e: any) {
      setErr(e?.message || "Something went wrong. Please try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  const paraCount = splitParagraphs(draft.body).length;

  function save(action: "draft" | "submit" | "schedule") {
    const photos = draft.photos.map((p: Photo) => ({
      url: p.url, placement: Math.min(p.placement, paraCount), copyrightDeclared: draft.copyrightDeclared,
    }));
    void run(
      () => contributorSavePostFn({ data: {
        id: draft.id || undefined, body: draft.body, categoryId: draft.categoryId, communityId: draft.communityId || "", photos, action,
        scheduledFor: action === "schedule" && draft.scheduledFor ? new Date(draft.scheduledFor).toISOString() : null,
      } }),
      (r) => SAVED_MESSAGE[r.status] || "Saved.",
    ).then((r) => {
      if (!r) return;
      if (action === "draft" && !draft.id) setDraft({ ...draft, id: r.id });
      else if (action !== "draft") setDraft(BLANK);
    });
  }

  function editPost(p: any) {
    setDraft({
      id: p.id, body: p.body, categoryId: p.categoryId, communityId: p.communityId || "",
      photos: (p.photos || []).map((x: any) => ({ url: x.url, placement: x.placement })),
      copyrightDeclared: (p.photos || []).length > 0,
      scheduledFor: p.scheduledFor ? p.scheduledFor.slice(0, 16) : "",
    });
    setMsg("");
    setErr("");
  }

  async function toggleComments(id: string) {
    if (openId === id) { setOpenId(""); return; }
    setOpenId(id);
    try { setComments((await contributorCommentsFn({ data: { postId: id } })) as any); } catch { setComments([]); }
  }

  const categoryName = cats.find((c) => c.id === draft.categoryId)?.name || "";
  const chars = String(draft.body || "").length;
  const needsDeclaration = draft.photos.length > 0;

  return (
    <div className="space-y-8">
      <section aria-labelledby="studio-earnings" className="space-y-2 rounded-2xl border border-line p-4">
        <h2 id="studio-earnings" className="font-serif text-xl text-ink">Earnings standing</h2>
        {earnings ? (
          <>
            <p className={"text-sm font-semibold " + (earnings.eligible ? "text-green-800" : "text-amber-800")}>
              {earnings.eligible ? "Your updates can earn." : "Earnings are paused."}
            </p>
            {earnings.reasons.map((r: string) => <p key={r} className="text-sm text-ink">{r}</p>)}
            <p className="text-xs text-mute">{earnings.withdrawalNote}</p>
            <ul className="list-disc space-y-1 pl-5 text-xs text-mute">
              {earnings.rules.map((r: string) => <li key={r}>{r}</li>)}
            </ul>
          </>
        ) : <p className="text-sm text-mute">Loading earnings standing…</p>}
      </section>

      <section aria-labelledby="studio-stats" className="space-y-3">
        <h2 id="studio-stats" className="font-serif text-xl text-ink">Your last 30 days</h2>
        {stats ? (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-mute">Views</p><p className="text-lg font-semibold">{stats.current.views}</p></div>
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-mute">Unique readers</p><p className="text-lg font-semibold">{stats.current.readers}</p></div>
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-mute">Comments</p><p className="text-lg font-semibold">{stats.current.comments}</p></div>
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-mute">Live updates</p><p className="text-lg font-semibold">{stats.allTime.posts}</p></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Change label="Views vs previous 30 days" value={stats.change.views} />
              <Change label="Readers vs previous 30 days" value={stats.change.readers} />
              <Change label="Comments vs previous 30 days" value={stats.change.comments} />
            </div>
            <p className="text-xs text-mute">All time: {stats.allTime.views} views, {stats.allTime.shares} shares, {stats.allTime.reactions} reactions. Readers are counted, never named.</p>
          </>
        ) : <p className="text-sm text-mute">Loading statistics…</p>}
      </section>

      <section aria-labelledby="studio-compose" className="space-y-3 rounded-2xl border border-line p-4">
        <h2 id="studio-compose" className="font-serif text-xl text-ink">{draft.id ? "Edit your update" : "New update"}</h2>
        <p className="text-xs text-mute">Every update is reviewed before it goes live. Editing a live update sends it back to review.</p>
        <select className={inputClass + " w-full"} aria-label="Category" value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}>
          <option value="">Choose a category</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className={inputClass + " w-full"} aria-label="Community (optional)" value={draft.communityId} onChange={(e) => setDraft({ ...draft, communityId: e.target.value })}>
          <option value="">No community</option>
          {communities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <textarea className={inputClass + " w-full min-h-[140px]"} aria-label="Update text" placeholder="What is happening in your community? Leave a blank line between paragraphs."
          value={draft.body} maxLength={1000} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
        <p className="text-xs text-mute">{chars}/1000 characters · 20 minimum to submit</p>

        <PhotoPicker photos={draft.photos} paragraphs={paraCount} onChange={(photos) => setDraft({ ...draft, photos })} />
        {needsDeclaration ? (
          <label className="flex items-start gap-2 text-sm text-ink">
            <input type="checkbox" checked={draft.copyrightDeclared} onChange={(e) => setDraft({ ...draft, copyrightDeclared: e.target.checked })} />
            I took these photos or have the right to share them.
          </label>
        ) : null}

        <label className="block text-sm text-ink">
          Publish at (optional, for scheduling)
          <input type="datetime-local" className={inputClass + " mt-1 w-full"} value={draft.scheduledFor} onChange={(e) => setDraft({ ...draft, scheduledFor: e.target.value })} />
        </label>

        {draft.body ? (
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-mute">Preview{categoryName ? ` · ${categoryName}` : ""}</p>
            <div className="mt-2"><Story body={draft.body} photos={draft.photos} /></div>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} className={btnLine} onClick={() => save("draft")}>Save draft</button>
          <button type="button" disabled={busy || chars < 20 || !draft.categoryId || (needsDeclaration && !draft.copyrightDeclared)} className={btnClass} onClick={() => save("submit")}>Submit for review</button>
          <button type="button" disabled={busy || chars < 20 || !draft.categoryId || !draft.scheduledFor || (needsDeclaration && !draft.copyrightDeclared)} className={btnLine} onClick={() => save("schedule")}>Schedule</button>
          {draft.id ? <button type="button" className={btnLine} onClick={() => setDraft(BLANK)}>Start a new update</button> : null}
        </div>
        {msg ? <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
        {err ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}
      </section>

      <section aria-labelledby="studio-list" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="studio-list" className="font-serif text-xl text-ink">Your updates</h2>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map(([v, l]) => (
              <button key={v || "all"} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)}
                className={"rounded-full px-3 py-1 text-xs font-semibold " + (filter === v ? "bg-slate-900 text-white" : "border border-line text-ink")}>{l}</button>
            ))}
          </div>
        </div>
        {data.posts.length ? data.posts.map((p) => (
          <article key={p.id} className="space-y-2 rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-ink">{STATUS_LABEL[p.status] || p.status}</span>
              {p.pinned ? <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">Pinned</span> : null}
              <span className="text-mute">{p.categoryName} · {new Date(p.createdAt).toLocaleString()}</span>
            </div>
            <Story body={p.body} photos={p.photos || []} />
            {p.status === "scheduled" && p.scheduledFor ? <p className="text-xs text-mute">Goes live {new Date(p.scheduledFor).toLocaleString()}</p> : null}
            {p.status === "rejected" && p.rejectionReason ? <p className="text-sm text-red-800">Reason: {p.rejectionReason}</p> : null}
            {p.status === "published" ? <p className="text-xs text-mute">{p.views} views · {p.comments} comments · {p.shares} shares</p> : null}
            {p.status === "published" ? (
              <button type="button" className={btnLine + " text-xs"} disabled={busy}
                onClick={() => void setContentAdsFn({ data: { kind: "community", id: p.id, enabled: !p.adsEnabled } }).then(load).catch((e: any) => setErr(e?.message || "Could not change ads."))}>
                Ads on this update: {p.adsEnabled ? "on" : "off"} · switch
              </button>
            ) : null}
            <div className="flex flex-wrap gap-2 pt-1">
              {p.status !== "deleted" ? <button type="button" className={btnLine} onClick={() => editPost(p)}>Edit</button> : null}
              {p.status === "published" ? (
                <button type="button" className={btnLine} disabled={busy}
                  onClick={() => run(() => contributorPinPostFn({ data: { id: p.pinned ? null : p.id } }), () => (p.pinned ? "Unpinned." : "Pinned to your profile."))}>
                  {p.pinned ? "Unpin" : "Pin to profile"}
                </button>
              ) : null}
              {p.status === "published" || p.status === "pending" ? (
                <button type="button" className={btnLine} onClick={() => toggleComments(p.id)}>{openId === p.id ? "Hide comments" : "Comments"}</button>
              ) : null}
              {p.status === "rejected" ? (
                <button type="button" className={btnLine} onClick={() => { setAppealId(appealId === p.id ? "" : p.id); setAppealText(""); }}>Appeal</button>
              ) : null}
              {p.status !== "deleted" ? (
                <button type="button" className={btnLine} disabled={busy}
                  onClick={() => { if (window.confirm("Delete this update? It will be removed from public view.")) void run(() => contributorDeletePostFn({ data: { id: p.id } }), () => "Deleted."); }}>Delete</button>
              ) : null}
            </div>

            {appealId === p.id ? (
              <div className="space-y-2 rounded-lg bg-slate-50 p-3">
                <textarea className={inputClass + " w-full"} aria-label="Appeal reason" placeholder="Explain why this update should be approved (20–1000 characters)." value={appealText} onChange={(e) => setAppealText(e.target.value)} />
                <button type="button" className={btnClass} disabled={busy || appealText.trim().length < 20}
                  onClick={() => run(() => contributorAppealFn({ data: { postId: p.id, reason: appealText } }), () => "Appeal sent. A moderator will review it.").then((r) => { if (r) setAppealId(""); })}>Send appeal</button>
              </div>
            ) : null}

            {openId === p.id ? (
              <div className="space-y-2 rounded-lg bg-slate-50 p-3">
                {comments.length ? comments.map((c) => (
                  <p key={c.id} className="text-sm text-ink"><span className="font-semibold">{c.authorName}:</span> {c.body}</p>
                )) : <p className="text-sm text-mute">No comments yet.</p>}
                <div className="flex gap-2">
                  <input className={inputClass + " flex-1"} aria-label="Reply" placeholder="Reply to readers" value={replyText} onChange={(e) => setReplyText(e.target.value)} />
                  <button type="button" className={btnLine} disabled={busy || !replyText.trim()}
                    onClick={() => run(() => contributorReplyFn({ data: { postId: p.id, body: replyText } }), () => "Reply posted.").then(async (r) => { if (r) { setReplyText(""); setComments((await contributorCommentsFn({ data: { postId: p.id } })) as any); } })}>Reply</button>
                </div>
              </div>
            ) : null}
          </article>
        )) : <p className="text-sm text-mute">Nothing here yet.</p>}
      </section>
    </div>
  );
}
