import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { heartBridgeSettingsFn, createHeartBridgeRequestFn } from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass, areaClass, Field } from "@/components/ui";
import { MarkdownEditor } from "@/components/markdown-editor";

export const Route = createFileRoute("/heartbridge/new")({
  component: HeartBridgeNew,
  validateSearch: (s: Record<string, any>) => ({
    kind: typeof s.kind === "string" ? s.kind : undefined,
  }),
});

function HeartBridgeNew() {
  const nav = useNavigate();
  const search = Route.useSearch();
  const [settings, setSettings] = useState<any>(null);
  const [kind, setKind] = useState(search.kind || "advice");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [teaser, setTeaser] = useState("");
  const [category, setCategory] = useState("family");
  const [seeking, setSeeking] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isPaywalled, setIsPaywalled] = useState(false);
  const [unlockPrice, setUnlockPrice] = useState(50);
  const [isPremiumPost, setIsPremiumPost] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageConsent, setImageConsent] = useState(false);
  const [successOutcome, setSuccessOutcome] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void heartBridgeSettingsFn().then(setSettings).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const res = await createHeartBridgeRequestFn({
        data: {
          kind,
          title,
          body,
          teaser: isPaywalled ? teaser : undefined,
          isPaywalled,
          unlockPriceCents: isPaywalled ? Math.round(unlockPrice * 100) : 0,
          category,
          seeking,
          isAnonymous,
          isPremiumPost,
          imageUrl: imageUrl || undefined,
          imageConsent,
          successOutcome: kind === "success" ? successOutcome : undefined,
        },
      });
      setMsg(res.message);
      if (res.id) {
        setTimeout(() => {
          void nav({ to: "/heartbridge/$id", params: { id: res.id } });
        }, 1200);
      }
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not submit");
    } finally {
      setBusy(false);
    }
  }

  const premiumFee = settings?.premiumPostCents
    ? (settings.premiumPostCents / 100).toFixed(0)
    : "0";

  return (
    <SiteFrame>
      <div className="mx-auto max-w-xl px-4 py-8">
        <Link to="/heartbridge" className="text-xs text-claret hover:underline">
          ← Advice Corner
        </Link>
        <h1 className="mt-3 font-serif text-2xl text-claret">Share your story</h1>
        <p className="mt-1 text-sm text-mute">
          Seek advice, request reconciliation, or share a success story. Free to post basic stories.
          Optional premium &amp; paywalled posts supported.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-mute">Type</label>
            <div className="mt-1 flex flex-wrap gap-2">
              {[
                { id: "advice", label: "Seek advice" },
                { id: "reconciliation", label: "Reconciliation" },
                { id: "success", label: "Success story" },
              ].map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setKind(k.id)}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    kind === k.id ? "border-claret bg-claret/10 text-claret" : "border-line"
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-mute">Title</label>
            <input
              className={inputClass + " mt-1 w-full"}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. I want to reconcile with my sister"
              required
              maxLength={200}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-mute">Category</label>
            <select
              className={inputClass + " mt-1 w-full"}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {["love", "marriage", "family", "friendship", "breakup", "other"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-mute">Seeking (short label)</label>
            <input
              className={inputClass + " mt-1 w-full"}
              value={seeking}
              onChange={(e) => setSeeking(e.target.value)}
              placeholder="e.g. Family reconciliation"
              maxLength={120}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-mute">Your story</label>
            <div className="mt-1">
              <MarkdownEditor
                value={body}
                onChange={setBody}
                photos={imageUrl ? [imageUrl] : []}
                onPhotosChange={(photos) => setImageUrl(photos[0] || "")}
                allowImageUrls
                allowImageUploads
                maxPhotos={4}
              />
            </div>
            <p className="mt-1 text-[11px] text-mute">
              Same editor tools as site writers. Profile photo shows by default — you can post anonymously below.
            </p>
          </div>

          {kind === "success" ? (
            <div>
              <label className="text-xs font-semibold text-mute">Outcome (with permission)</label>
              <textarea
                className={areaClass + " mt-1 w-full"}
                rows={3}
                value={successOutcome}
                onChange={(e) => setSuccessOutcome(e.target.value)}
                placeholder="What happened after? Keep it respectful and consented."
              />
            </div>
          ) : null}

          <div className="rounded-xl border border-line p-3 space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
              Post anonymously (hide my name and photo)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isPaywalled}
                onChange={(e) => setIsPaywalled(e.target.checked)}
              />
              Teaser + unlock (readers pay a small amount to read the full story)
            </label>
            {isPaywalled ? (
              <div className="pl-6 space-y-2">
                <input
                  className={inputClass + " w-full"}
                  value={teaser}
                  onChange={(e) => setTeaser(e.target.value)}
                  placeholder="Public teaser that creates suspense (optional — we can auto-cut)"
                  maxLength={500}
                />
                <label className="text-xs text-mute">
                  Unlock price (KES)
                  <input
                    type="number"
                    min={10}
                    className={inputClass + " mt-1 w-32"}
                    value={unlockPrice}
                    onChange={(e) => setUnlockPrice(Number(e.target.value) || 50)}
                  />
                </label>
              </div>
            ) : null}
            {settings?.premiumPostCents > 0 ? (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isPremiumPost}
                  onChange={(e) => setIsPremiumPost(e.target.checked)}
                />
                Premium post ({premiumFee} KES) — for real-name / sensitive stories with priority review
              </label>
            ) : null}
          </div>

          <p className="text-[11px] text-mute rounded-xl border border-line bg-sand/30 p-3">
            Only your <strong>profile photo</strong> appears on the story card (half or full, as you set in verification settings).
            Image uploads in the post body are disabled unless LedgerlinePress enables them.
          </p>

          <p className="text-[11px] text-mute">
            No private numbers or addresses. No intimate images. No harassment. Stories may be reviewed
            by LedgerlinePress before publication.
          </p>

          {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}

          <button type="submit" disabled={busy} className={btnClass + " w-full bg-claret text-white"}>
            {busy ? "Submitting…" : "Submit story"}
          </button>
        </form>
      </div>
    </SiteFrame>
  );
}
