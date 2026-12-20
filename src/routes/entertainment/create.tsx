/**
 * Upload — phone/gallery media only (no URL field). Links to Creator Studio.
 */
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createEntertainmentPostFn } from "@/lib/news/api-functions";
import { SessionLoading } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AuthModalTrigger } from "@/components/auth-modal";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import { PhoneMediaUpload } from "@/components/entertainment-creator-studio";

export const Route = createFileRoute("/entertainment/create")({
  head: () => ({
    meta: [{ title: "Upload · Entertainment Creator Studio" }, { name: "robots", content: "noindex" }],
  }),
  component: CreatePage,
});

function CreatePage() {
  const { user, isPending } = useCurrentUserState();
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [category, setCategory] = useState("memes");
  const [hashtags, setHashtags] = useState("");
  const [kind, setKind] = useState("meme");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  if (isPending) return <SessionLoading label="Opening upload…" />;
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Sign in to upload</h1>
        <p className="mt-2 text-sm text-[#7e8299]">Entertainment account required.</p>
        <div className="mt-6 flex justify-center gap-2">
          <AuthModalTrigger mode="login" kind={"entertainment" as any} className={btnClass + " bg-[#7f1733] text-white"}>
            Sign in
          </AuthModalTrigger>
          <AuthModalTrigger mode="register" kind={"entertainment" as any} className={btnLine}>
            Register
          </AuthModalTrigger>
        </div>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMsg("");
    try {
      if (!mediaUrl && !caption.trim()) throw new Error("Add a photo/video from your phone or write a joke.");
      const res = await createEntertainmentPostFn({
        data: { title, caption, mediaUrl, mediaType, category, hashtags, kind },
      });
      setMsg(res.message || "Posted.");
      if (res.id) {
        window.setTimeout(() => {
          void nav({ to: "/entertainment/dashboard" });
        }, 500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[#f5f8fa] px-3 py-6 sm:px-4">
      <div className="mx-auto max-w-lg">
        <Link to="/entertainment/dashboard" className="text-sm font-semibold text-[#7f1733]">
          ← Creator Studio
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-[#181c32]">Upload content</h1>
        <p className="mt-1 text-sm text-[#7e8299]">Photos and short videos from your phone only — no media URLs.</p>
        <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm">
          <PhoneMediaUpload
            value={mediaUrl}
            mediaType={mediaType}
            onChange={(url, type) => {
              setMediaUrl(url);
              setMediaType(type);
            }}
            disabled={busy}
          />
          <Field label="Title">
            <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} />
          </Field>
          <Field label="Caption">
            <textarea className={areaClass} rows={4} value={caption} onChange={(e) => setCaption(e.target.value)} />
          </Field>
          <Field label="Category">
            <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="memes">Memes</option>
              <option value="comedy-videos">Comedy videos</option>
              <option value="funny-pictures">Funny pictures</option>
              <option value="viral-videos">Viral videos</option>
              <option value="jokes">Jokes</option>
              <option value="celebrity">Celebrity</option>
              <option value="african">African</option>
              <option value="kenya">Kenya</option>
            </select>
          </Field>
          <Field label="Hashtags">
            <input className={inputClass} value={hashtags} onChange={(e) => setHashtags(e.target.value)} />
          </Field>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
          <button type="submit" className={btnClass + " w-full bg-[#7f1733] text-white"} disabled={busy}>
            {busy ? "Submitting…" : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}
