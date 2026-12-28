import { useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { submitCommunityReportFn } from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/reporters/new")({
  head: () => ({
    meta: [
      { title: "Submit community update · LedgerlinePress" },
      { name: "description", content: "Submit local news, photos and verified community updates." },
    ],
  }),
  component: NewReporterPage,
});

function NewReporterPage() {
  const { user, isPending } = useCurrentUserState();

  return (
    <SiteFrame>
      <div className="mx-auto max-w-xl px-4 py-8">
        <PageAd pageKey="reporters_new" className="mb-4" />
        <Link to="/reporters" className="text-xs text-claret hover:underline">
          ← Community Reporter Network
        </Link>
        {isPending ? (
          <p className="mt-8 text-sm text-mute">Checking your session…</p>
        ) : !user ? (
          <div className="mt-8 space-y-4">
            <h1 className="font-serif text-2xl text-claret">Sign in to submit</h1>
            <p className="text-sm text-mute">
              Community reports require a community reporter account so we can verify contributors and pay approved work.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/login/reporter" search={{ redirect: "/reporters/new" } as any} className={btnClass + " bg-claret text-white"}>
                Sign in
              </Link>
              <Link to="/register/reporter" className={btnClass}>
                Register as community reporter
              </Link>
            </div>
            <p className="text-xs text-mute">
              Authors, Hope, and Heartbridge use separate registration pages — not this one.
            </p>
          </div>
        ) : (
          <SubmitForm />
        )}
      </div>
    </SiteFrame>
  );
}

function SubmitForm() {
  const nav = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("local");
  const [locationName, setLocationName] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [consentNote, setConsentNote] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const max = 6 - photos.length;
    const list = Array.from(files).slice(0, max);
    setUploading(true);
    const next = [...photos];
    try {
      for (const file of list) {
        if (!file.type.startsWith("image/")) continue;
        if (file.size > 6 * 1024 * 1024) {
          setMsg(`Skip ${file.name}: max 6 MB per photo.`);
          continue;
        }
        let url = "";
        try {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result || ""));
            r.onerror = () => reject(new Error("read failed"));
            r.readAsDataURL(file);
          });
          try {
            const { uploadImageFn } = await import("@/lib/news/api-functions");
            const result = await uploadImageFn({
              data: { keepName: true,
                fileName: file.name,
                contentType: file.type,
                base64Data: dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl,
              },
            });
            url = String((result as any)?.url || (result as any)?.publicUrl || "");
          } catch {
            /* fall back to data URL so submit still works offline / without S3 */
          }
          if (!url) url = dataUrl;
          if (url) next.push(url);
        } catch {
          /* skip bad file */
        }
      }
      setPhotos(next.slice(0, 6));
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <h1 className="mt-3 font-serif text-2xl text-claret">Submit community update</h1>
      <p className="mt-1 text-sm text-mute">
        Local news, photos, or verified community updates. LedgerlinePress reviews submissions.
        Obtain consent from people featured before you submit.
      </p>
      <form
        className="mt-6 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setMsg("");
          try {
            if (!consent) {
              setMsg("Confirm consent before submitting.");
              setBusy(false);
              return;
            }
            if (title.trim().length < 4) {
              setMsg("Add a clearer headline.");
              setBusy(false);
              return;
            }
            if (body.trim().length < 40) {
              setMsg("Write a fuller update (at least 40 characters).");
              setBusy(false);
              return;
            }
            const res = await submitCommunityReportFn({
              data: {
                title: title.trim(),
                body: body.trim(),
                category,
                locationName: locationName.trim(),
                mediaUrls: photos,
                consentGiven: true,
                consentNote: consentNote.trim(),
              },
            });
            setMsg(res?.message || "Submitted for review.");
            setTimeout(() => void nav({ to: "/reporters" }), 1500);
          } catch (err) {
            const m = err instanceof Error ? err.message : String(err || "");
            if (/unauth|sign in|login|session|Unauthorized/i.test(m)) {
              setMsg("Please sign in again with your community reporter account, then submit.");
            } else {
              setMsg(m || "Could not submit. Check your connection and try again.");
            }
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="block text-sm font-semibold">
          Title
          <input
            className={inputClass + " mt-1 w-full"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={200}
            placeholder="What happened?"
          />
        </label>
        <label className="block text-sm font-semibold">
          Category
          <select
            className={inputClass + " mt-1 w-full"}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="local">Local news</option>
            <option value="counties">Counties</option>
            <option value="education">Education</option>
            <option value="health">Health</option>
            <option value="environment">Environment</option>
            <option value="business">Business</option>
            <option value="politics">Politics</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Location
          <input
            className={inputClass + " mt-1 w-full"}
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="e.g. Kitui, Nairobi"
          />
        </label>
        <label className="block text-sm font-semibold">
          Your update
          <textarea
            className={areaClass + " mt-1 min-h-40 w-full"}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            minLength={40}
            placeholder="Describe what happened, who was involved, and when. Plain text is fine — no need for ** or ##."
          />
        </label>

        <div>
          <p className="text-sm font-semibold">Photos from your phone</p>
          <p className="text-[11px] text-mute">Open gallery or camera. Up to 6 images.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {photos.map((src, i) => (
              <div key={i} className="relative h-20 w-20 overflow-hidden rounded-lg border border-line">
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  className="absolute right-0.5 top-0.5 rounded bg-ink/80 px-1 text-xs text-white"
                  onClick={() => setPhotos(photos.filter((_, j) => j !== i))}
                >
                  ×
                </button>
              </div>
            ))}
            {photos.length < 6 && (
              <button
                type="button"
                className={btnClass + " h-20 w-20 border-dashed text-xs"}
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? "…" : "📷 Add"}
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              void onFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
          />
          <span>
            I confirm I have the right to share this update and any photos, and people shown consented where required.
          </span>
        </label>
        <label className="block text-sm font-semibold">
          Consent note (optional)
          <input
            className={inputClass + " mt-1 w-full"}
            value={consentNote}
            onChange={(e) => setConsentNote(e.target.value)}
            placeholder="e.g. Verbal consent from ward admin"
          />
        </label>

        {msg ? (
          <p className={"text-sm " + (msg.toLowerCase().includes("submitted") || msg.toLowerCase().includes("published") ? "text-green-700" : "text-red-700")}>
            {msg}
          </p>
        ) : null}

        <button type="submit" className={btnClass + " w-full bg-claret text-white"} disabled={busy || uploading}>
          {busy ? "Submitting…" : "Submit an update"}
        </button>
      </form>
    </>
  );
}
