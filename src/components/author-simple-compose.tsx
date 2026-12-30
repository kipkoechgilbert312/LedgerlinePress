import { seoChecks } from "@/lib/news/seo-checks";
/**
 * Author create form — Opera Mini Hub style:
 * title, content toolbar, thumbs single/triple, topic.
 * Direct phone gallery upload (no forced camera).
 * Preview · Save draft · Submit for review.
 * Rejected posts can be re-edited and resubmitted with the rejection reason shown.
 */
import { useEffect, useState } from "react";
import { OperaStyleEditor, OperaThumbPicker } from "@/components/opera-style-editor";
import { btnClass, btnLine, inputClass } from "@/components/ui";
import { FranchisePicker, type FranchiseOption } from "@/components/franchise-picker";

export type AuthorComposePayload = {
  title: string;
  bodyHtml: string;
  photos: string[];
  thumbMode: "single" | "triple";
  topic: string;
  status?: "draft" | "pending";
  id?: string;
  /** Franchise story: the summary and the chosen franchise. Empty for a regular article. */
  dek?: string;
  franchiseId?: string;
};

export function AuthorSimpleCompose({
  onSubmit,
  busy,
  initial,
  rejectionReason,
  franchises = [],
  franchisesLoading = false,
  franchiseError = "",
  franchiseMode = "optional",
}: {
  onSubmit: (payload: AuthorComposePayload) => Promise<void>;
  busy?: boolean;
  initial?: Partial<AuthorComposePayload> & { id?: string };
  rejectionReason?: string;
  franchises?: FranchiseOption[];
  franchisesLoading?: boolean;
  franchiseError?: string;
  /** "required" opens the form as a franchise story; "optional" keeps it a regular article unless a franchise is chosen. */
  franchiseMode?: "optional" | "required";
}) {
  const [title, setTitle] = useState(initial?.title || "");
  const [dek, setDek] = useState(initial?.dek || "");
  const [franchiseId, setFranchiseId] = useState(initial?.franchiseId || "");
  const [body, setBody] = useState(initial?.bodyHtml || "");
  const [photos, setPhotos] = useState<string[]>(initial?.photos || []);
  const [thumbMode, setThumbMode] = useState<"single" | "triple">(initial?.thumbMode || "single");
  const [topic, setTopic] = useState(initial?.topic || "");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [preview, setPreview] = useState(false);
  const [working, setWorking] = useState(false);
  const isBusy = busy || working;
  const editId = initial?.id;

  // Restore local autosave when opening a blank compose (offline safety)
  useEffect(() => {
    if (editId || initial?.title) return;
    try {
      const raw = localStorage.getItem("ll-author-compose-draft");
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d?.title) setTitle(String(d.title));
      if (d?.body) setBody(String(d.body));
      if (Array.isArray(d?.photos)) setPhotos(d.photos.filter(Boolean));
      if (d?.thumbMode === "triple" || d?.thumbMode === "single") setThumbMode(d.thumbMode);
      if (d?.topic) setTopic(String(d.topic));
    } catch {
      /* */
    }
  }, [editId, initial?.title]);

  // Autosave to localStorage every few seconds while editing
  useEffect(() => {
    const t = window.setInterval(() => {
      try {
        if (!title.trim() && !body.trim() && !photos.some(Boolean)) return;
        localStorage.setItem(
          "ll-author-compose-draft",
          JSON.stringify({
            title,
            body,
            photos,
            thumbMode,
            topic,
            savedAt: Date.now(),
          }),
        );
      } catch {
        /* quota */
      }
    }, 4000);
    return () => window.clearInterval(t);
  }, [title, body, photos, thumbMode, topic]);

  async function run(status: "draft" | "pending") {
    setErr("");
    setMsg("");
    if (!title.trim()) {
      setErr("Add a title.");
      return;
    }
    if (franchiseMode === "required" && !franchiseId) {
      setErr("Choose the franchise this story belongs to.");
      return;
    }
    if (status === "pending" && (!photos.length || !photos[0])) {
      setErr("Attach at least one image. Author submissions require a photo for editorial review.");
      return;
    }
    setWorking(true);
    try {
      await onSubmit({
        title: title.trim(),
        bodyHtml: body,
        photos,
        thumbMode,
        topic: topic.trim(),
        status,
        id: editId,
        dek: dek.trim(),
        franchiseId,
      });
      if (status === "draft") {
        setMsg("Draft saved. You can come back and submit for review later.");
      } else {
        setMsg(
          editId
            ? "Resubmitted for review."
            : "Submitted for review.",
        );
        try {
          localStorage.removeItem("ll-author-compose-draft");
        } catch {
          /* */
        }
      }
      setPreview(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setWorking(false);
    }
  }

  if (preview) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-0 min-h-[70vh] bg-white">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="text-sm font-semibold text-[#1a73e8]">Preview</p>
          <button type="button" className="text-sm font-medium text-mute hover:text-ink" onClick={() => setPreview(false)}>
            ← Back to edit
          </button>
        </div>
        <article className="space-y-4 px-4 py-6">
          <h1 className="font-serif text-2xl font-semibold text-ink">{title || "Untitled"}</h1>
          {franchiseId && dek ? <p className="text-base text-slate-700">{dek}</p> : null}
          {topic ? <p className="text-xs font-semibold uppercase tracking-wide text-claret">{topic}</p> : null}
          {photos.filter(Boolean).length > 0 ? (
            <div className={`grid gap-2 ${photos.filter(Boolean).length > 1 ? "grid-cols-3" : "grid-cols-1"}`}>
              {photos.filter(Boolean).map((src, i) => (
                <img key={i} src={src} alt="" className="w-full rounded-lg object-cover max-h-72 border border-line" />
              ))}
            </div>
          ) : (
            <p className="text-sm text-amber-700">No image attached yet.</p>
          )}
          <div
            className="story-body prose prose-sm max-w-none text-ink leading-relaxed"
            dangerouslySetInnerHTML={{ __html: body || "<p class='text-mute'>No content yet.</p>" }}
          />
        </article>
        <div className="sticky bottom-0 flex flex-wrap gap-2 border-t border-line bg-white px-4 py-3">
          <button type="button" className={btnLine} disabled={isBusy} onClick={() => setPreview(false)}>
            Edit
          </button>
          <button type="button" className={btnLine} disabled={isBusy} onClick={() => void run("draft")}>
            {isBusy ? "Saving…" : "Save draft"}
          </button>
          <button type="button" className={btnClass} disabled={isBusy} onClick={() => void run("pending")}>
            {isBusy ? "Submitting…" : "Submit for review"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-0 min-h-[70vh] bg-white">
      {(title || body) && (
        <details className="text-xs"><summary>Search tips</summary>{seoChecks({ title, body }).map((c) => <p key={c}>• {c}</p>)}</details>
      )}
      <div className="border-b border-line px-4 py-3">
        <p className="text-[11px] text-mute mb-1">Autosaves on this device every few seconds if the network drops.</p>
        <p className="text-sm font-semibold text-[#1a73e8]">
          {franchiseId ? (editId ? "Edit franchise story" : "Franchise story") : editId ? "Edit article" : "Article"}
        </p>
      </div>

      <div className="flex-1 space-y-4 px-4 py-4">
        {rejectionReason ? (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
            <p className="font-semibold">This post was rejected</p>
            <p className="mt-1 whitespace-pre-wrap">{rejectionReason}</p>
            <p className="mt-1 text-xs text-amber-800">Edit and resubmit when ready.</p>
          </div>
        ) : null}

        {franchiseMode === "required" || franchises.length ? (
          <FranchisePicker
            options={franchises}
            value={franchiseId}
            onChange={setFranchiseId}
            required={franchiseMode === "required"}
            loading={franchisesLoading}
            error={franchiseError}
          />
        ) : null}

        <OperaStyleEditor
          title={title}
          onTitleChange={setTitle}
          value={body}
          onChange={setBody}
          placeholder="Add content…"
        />

        {franchiseId ? (
          <div>
            <p className="mb-1 text-sm font-medium text-ink">Summary</p>
            <textarea
              className={inputClass}
              rows={2}
              value={dek}
              onChange={(e) => setDek(e.target.value)}
              placeholder="One or two lines for the franchise page and cards"
            />
          </div>
        ) : null}

        <OperaThumbPicker
          mode={thumbMode}
          onModeChange={(m) => {
            setThumbMode(m);
            setPhotos((p) => p.slice(0, m === "triple" ? 3 : 1));
          }}
          photos={photos}
          onPhotosChange={setPhotos}
        />

        <div>
          <p className="mb-1 text-sm font-medium text-ink">Topic</p>
          <input
            className={inputClass}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Add topic…"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            className={btnLine + " w-full sm:w-auto"}
            disabled={isBusy}
            onClick={() => setPreview(true)}
          >
            Preview
          </button>
          <button
            type="button"
            className={btnLine + " w-full sm:w-auto"}
            disabled={isBusy}
            onClick={() => void run("draft")}
          >
            {isBusy ? "Saving…" : "Save draft"}
          </button>
          <button
            type="button"
            className={btnClass + " w-full sm:flex-1"}
            disabled={isBusy}
            onClick={() => void run("pending")}
          >
            {isBusy ? "Submitting…" : editId ? "Resubmit for review" : franchiseId ? "Submit franchise story" : "Submit article"}
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Image required to submit for review — drafts can be saved without a photo. Tap + to pick from your phone gallery.
        </p>
        {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
        {err ? <p className="text-sm text-red-800">{err}</p> : null}
      </div>
    </div>
  );
}
