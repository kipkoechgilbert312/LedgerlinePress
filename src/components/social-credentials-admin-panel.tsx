/**
 * Admin: Social network credentials for publishing + default share/OG origin.
 */
import { useEffect, useState } from "react";
import {
  getSocialCredentialsAdminFn,
  saveSocialCredentialsFn,
  listSocialPublishLogFn,
  publishToSocialNetworkFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";

export function SocialCredentialsAdminPanel() {
  const [form, setForm] = useState<any>(null);
  const [log, setLog] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [testCaption, setTestCaption] = useState("LedgerlinePress test post from admin credentials.");

  async function refresh() {
    try {
      const [c, l] = await Promise.all([
        getSocialCredentialsAdminFn().catch(() => null),
        listSocialPublishLogFn().catch(() => []),
      ]);
      setForm(c);
      setLog(Array.isArray(l) ? l : []);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Load failed");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      await saveSocialCredentialsFn({ data: form });
      setMsg("Social credentials saved. Leave masked fields unchanged to keep existing secrets.");
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function testPublish(network: "facebook" | "x" | "linkedin") {
    setBusy(true);
    setMsg("");
    try {
      const r = await publishToSocialNetworkFn({
        data: {
          network,
          caption: testCaption,
          linkUrl: form?.siteUrl || undefined,
          contentType: "admin_test",
          contentId: "test",
        },
      });
      if (r.published) setMsg(`${network}: published (id ${r.remoteId || "ok"}).`);
      else setMsg(`${network}: ${r.error || "not published"}`);
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Publish failed");
    } finally {
      setBusy(false);
    }
  }

  if (!form) {
    return <p className="text-sm text-mute">Loading social credentials…</p>;
  }

  function set(key: string, value: any) {
    setForm((f: any) => ({ ...f, [key]: value }));
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">Social publishing & share previews</h2>
        <p className="mt-1 max-w-2xl text-sm text-mute">
          Configure network API credentials for staff publishing. Share previews (Open Graph / Twitter Cards) use the
          public site URL and default image so WhatsApp, X and Facebook show the article photo.
        </p>
        {msg ? <p className="mt-2 text-sm text-teal-800">{msg}</p> : null}
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <h3 className="font-semibold">Share preview (Open Graph)</h3>
        <Field label="Public site URL (https://www.example.com)">
          <input
            className={inputClass}
            value={form.siteUrl || ""}
            onChange={(e) => set("siteUrl", e.target.value)}
            placeholder="https://www.ledgerlinepress.com"
          />
        </Field>
        <Field label="Default OG image path or absolute URL">
          <input
            className={inputClass}
            value={form.defaultOgImage || ""}
            onChange={(e) => set("defaultOgImage", e.target.value)}
            placeholder="/og.jpg"
          />
        </Field>
        <p className="text-xs text-mute">
          Story pages already emit og:image and twitter:image from the post cover. Absolute site URL ensures crawlers
          resolve relative paths.
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">X (Twitter)</h3>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!form.twitterEnabled} onChange={(e) => set("twitterEnabled", e.target.checked)} />
            Enabled
          </label>
        </div>
        <p className="text-xs text-mute">
          Status: {form.twitterConfigured ? "credentials present" : "not configured"}. Bearer token for API v2; OAuth
          user tokens may be required for posting as a user.
        </p>
        <Field label="Bearer token">
          <input className={inputClass} value={form.twitterBearerToken || ""} onChange={(e) => set("twitterBearerToken", e.target.value)} placeholder="Leave blank to keep existing" />
        </Field>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="API key">
            <input className={inputClass} value={form.twitterApiKey || ""} onChange={(e) => set("twitterApiKey", e.target.value)} />
          </Field>
          <Field label="API secret">
            <input className={inputClass} value={form.twitterApiSecret || ""} onChange={(e) => set("twitterApiSecret", e.target.value)} />
          </Field>
          <Field label="Access token">
            <input className={inputClass} value={form.twitterAccessToken || ""} onChange={(e) => set("twitterAccessToken", e.target.value)} />
          </Field>
          <Field label="Access secret">
            <input className={inputClass} value={form.twitterAccessSecret || ""} onChange={(e) => set("twitterAccessSecret", e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">Facebook Page</h3>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!form.facebookEnabled} onChange={(e) => set("facebookEnabled", e.target.checked)} />
            Enabled
          </label>
        </div>
        <p className="text-xs text-mute">Status: {form.facebookConfigured ? "configured" : "not configured"}</p>
        <Field label="Page ID">
          <input className={inputClass} value={form.facebookPageId || ""} onChange={(e) => set("facebookPageId", e.target.value)} />
        </Field>
        <Field label="Page access token">
          <input className={inputClass} value={form.facebookPageToken || ""} onChange={(e) => set("facebookPageToken", e.target.value)} placeholder="Leave blank to keep existing" />
        </Field>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">LinkedIn</h3>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!form.linkedinEnabled} onChange={(e) => set("linkedinEnabled", e.target.checked)} />
            Enabled
          </label>
        </div>
        <p className="text-xs text-mute">Status: {form.linkedinConfigured ? "configured" : "not configured"}</p>
        <Field label="Organization ID (or full URN)">
          <input className={inputClass} value={form.linkedinOrgId || ""} onChange={(e) => set("linkedinOrgId", e.target.value)} />
        </Field>
        <Field label="Access token">
          <input className={inputClass} value={form.linkedinAccessToken || ""} onChange={(e) => set("linkedinAccessToken", e.target.value)} placeholder="Leave blank to keep existing" />
        </Field>
      </div>

      <button type="button" className={btnClass + " bg-claret text-white"} disabled={busy} onClick={() => void save()}>
        {busy ? "Saving…" : "Save credentials"}
      </button>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <h3 className="font-semibold">Test publish</h3>
        <textarea className={areaClass} rows={2} value={testCaption} onChange={(e) => setTestCaption(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnLine} disabled={busy} onClick={() => void testPublish("facebook")}>
            Test Facebook
          </button>
          <button type="button" className={btnLine} disabled={busy} onClick={() => void testPublish("x")}>
            Test X
          </button>
          <button type="button" className={btnLine} disabled={busy} onClick={() => void testPublish("linkedin")}>
            Test LinkedIn
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4">
        <h3 className="mb-2 font-semibold">Publish log</h3>
        <ul className="max-h-48 divide-y divide-line overflow-auto text-sm">
          {log.map((row) => (
            <li key={row.id} className="flex flex-wrap justify-between gap-2 py-2">
              <span>
                {row.network} · {row.status}
              </span>
              <span className="text-xs text-mute">{String(row.created_at || "").slice(0, 19)}</span>
            </li>
          ))}
          {!log.length ? <li className="py-6 text-center text-mute">No publishes yet.</li> : null}
        </ul>
      </div>
    </section>
  );
}
