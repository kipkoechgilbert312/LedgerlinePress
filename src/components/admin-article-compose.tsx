/**
 * Admin-only article create / edit:
 * headline, dek (short summary), body (Opera-style editor),
 * direct phone image upload, premium, monetized,
 * save draft, review, submit/update for publish.
 * Can edit already published posts and replace images.
 */
import { useEffect, useState } from "react";
import { OperaStyleEditor, OperaThumbPicker } from "@/components/opera-style-editor";
import { btnClass, btnLine, Field, inputClass, areaClass } from "@/components/ui";
import { uploadImageFn } from "@/lib/news/image-upload";
import { fileToBase64 } from "@/lib/client/file-to-base64";
import { FranchisePicker, type FranchiseOption } from "@/components/franchise-picker";

export type AdminArticlePayload = {
  id?: string;
  title: string;
  dek: string;
  bodyHtml: string;
  photos: string[];
  thumbMode: "single" | "triple";
  topic: string;
  premium: boolean;
  monetized: boolean;
  status: "draft" | "review" | "published";
  coverUrl?: string;
  /** Empty for a regular article; set to save the piece as a franchise story. */
  franchiseId?: string;
};

export function AdminArticleCompose({
  initial,
  onSave,
  busy,
  franchises = [],
  franchisesLoading = false,
  franchiseError = "",
  franchiseMode = "optional",
}: {
  initial?: Partial<AdminArticlePayload>;
  onSave: (payload: AdminArticlePayload, action: "draft" | "review" | "publish") => Promise<void>;
  busy?: boolean;
  franchises?: FranchiseOption[];
  franchisesLoading?: boolean;
  franchiseError?: string;
  /** "required" opens the form as a franchise story; "optional" keeps a regular article unless a franchise is chosen. */
  franchiseMode?: "optional" | "required";
}) {
  const [franchiseId, setFranchiseId] = useState(initial?.franchiseId || "");
  const [title, setTitle] = useState(initial?.title || "");
  const [dek, setDek] = useState(initial?.dek || "");
  const [body, setBody] = useState(initial?.bodyHtml || "");
  const [photos, setPhotos] = useState<string[]>(initial?.photos || []);
  const [thumbMode, setThumbMode] = useState<"single" | "triple">(initial?.thumbMode || "single");
  const [topic, setTopic] = useState(initial?.topic || "");
  const [premium, setPremium] = useState(!!initial?.premium);
  const [monetized, setMonetized] = useState(!!initial?.monetized);
  const [coverUrl, setCoverUrl] = useState(initial?.coverUrl || "");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const editing = Boolean(initial?.id);

  useEffect(() => {
    if (!initial) return;
    setTitle(initial.title || "");
    setDek(initial.dek || "");
    setBody(initial.bodyHtml || "");
    setPhotos(initial.photos || []);
    setThumbMode(initial.thumbMode || "single");
    setTopic(initial.topic || "");
    setPremium(!!initial.premium);
    setMonetized(!!initial.monetized);
    setCoverUrl(initial.coverUrl || "");
    setFranchiseId(initial.franchiseId || "");
  }, [initial?.id]);

  function payload(status: "draft" | "review" | "published"): AdminArticlePayload {
    return {
      id: initial?.id,
      title: title.trim(),
      dek: dek.trim(),
      bodyHtml: body,
      photos,
      thumbMode,
      topic: topic.trim(),
      premium,
      monetized,
      status,
      coverUrl: coverUrl || photos[0] || "",
      franchiseId,
    };
  }

  async function run(action: "draft" | "review" | "publish") {
    setErr("");
    setMsg("");
    if (!title.trim()) {
      setErr("Add a headline.");
      return;
    }
    if (franchiseMode === "required" && !franchiseId) {
      setErr("Choose the franchise this story belongs to.");
      return;
    }
    if (franchiseId && action === "review") {
      setErr("Franchise stories are saved as drafts or published directly.");
      return;
    }
    try {
      const status = action === "publish" ? "published" : action === "review" ? "review" : "draft";
      await onSave(payload(status as any), action);
      setMsg(
        action === "publish"
          ? editing
            ? "Article updated and published."
            : "Article published."
          : action === "review"
            ? "Sent for review."
            : "Draft saved.",
      );
    } catch (e: any) {
      setErr(e?.message || "Could not save");
    }
  }

  async function replaceCover(file: File) {
    const b64 = await fileToBase64(file);
    const res = await uploadImageFn({
      data: { keepName: true, fileName: file.name, contentType: file.type || "image/jpeg", base64Data: b64 },
    } as any);
    const url = (res as any)?.url || (res as any)?.publicUrl;
    if (url) {
      setCoverUrl(url);
      setPhotos((p) => [url, ...p.filter((x) => x !== url)].slice(0, thumbMode === "triple" ? 3 : 1));
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-3 py-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-claret">
          {franchiseId ? "Franchise story" : editing ? "Edit published / draft" : "Create article"} · Admin
        </p>
        <h1 className="font-serif text-2xl text-ink">
          {franchiseId ? (editing ? "Update franchise story" : "New franchise story") : editing ? "Update article" : "New article"}
        </h1>
      </div>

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

      <Field label="Headline">
        <input
          className={inputClass + " text-lg font-medium"}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Headline"
        />
      </Field>

      <Field label="Dek (short summary)">
        <textarea
          className={areaClass}
          rows={2}
          value={dek}
          onChange={(e) => setDek(e.target.value)}
          placeholder="One or two lines for cards and SEO"
        />
      </Field>

      <div>
        <p className="mb-1 text-xs font-semibold text-mute">Body</p>
        <OperaStyleEditor value={body} onChange={setBody} placeholder="Add content…" />
      </div>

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
        <p className="mb-1 text-xs font-semibold text-mute">Cover / replace image</p>
        <div className="flex flex-wrap items-center gap-3">
          {coverUrl || photos[0] ? (
            <img
              src={coverUrl || photos[0]}
              alt=""
              className="h-20 w-28 rounded-lg object-cover border border-line"
            />
          ) : null}
          <label className={btnLine + " cursor-pointer"}>
            {editing ? "Change image" : "Upload cover from phone"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void replaceCover(f);
              }}
            />
          </label>
        </div>
      </div>

      <Field label="Topic">
        <input
          className={inputClass}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Add topic…"
        />
      </Field>

      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={premium} onChange={(e) => setPremium(e.target.checked)} />
          Mark as premium
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={monetized} onChange={(e) => setMonetized(e.target.checked)} />
          Monetized
        </label>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <button type="button" className={btnLine} disabled={busy} onClick={() => void run("draft")}>
          Save draft
        </button>
        {!franchiseId ? (
          <button type="button" className={btnLine} disabled={busy} onClick={() => void run("review")}>
            Review before submit
          </button>
        ) : null}
        <button type="button" className={btnClass} disabled={busy} onClick={() => void run("publish")}>
          {franchiseId ? "Publish franchise story" : editing ? "Update & publish" : "Submit for publish"}
        </button>
      </div>

      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
      {err ? <p className="text-sm text-red-800">{err}</p> : null}
    </div>
  );
}
