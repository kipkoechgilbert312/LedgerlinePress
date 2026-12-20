import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { submitContactMessageFn, getSupportStatusFn } from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { useEffect } from "react";

/**
 * Contact / inquiry form for any service page.
 * Messages land in admin contact_messages inbox with source = featureKey.
 */
export function ServiceContactForm({
  featureKey,
  title = "Contact us about this service",
  className = "",
}: {
  featureKey: string;
  title?: string;
  className?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [body, setBody] = useState("");
  const [trap, setTrap] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState<string | null>(null);

  useEffect(() => {
    void getSupportStatusFn()
      .then((s) => {
        if (!s.online) setOffline(s.offlineMessage);
      })
      .catch(() => null);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const r = await submitContactMessageFn({
        data: {
          name,
          email,
          phone,
          body,
          trap,
          featureKey,
          source: featureKey,
          subject: `Inquiry · ${featureKey}`,
        },
      });
      setMsg(r.message);
      setBody("");
    } catch (ex: any) {
      setErr(String(ex?.message || ex));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className={`mt-10 rounded-xl border border-line bg-card p-4 sm:p-5 ${className}`}
      aria-label="Contact form"
    >
      <h2 className="font-serif text-lg text-claret sm:text-xl">{title}</h2>
      <p className="mt-1 text-xs text-mute">
        Questions or issues about this area? Send a message — the team receives it in the inbox.
        {" "}
        <Link to="/contact" className="text-claret underline">
          Full contact page
        </Link>
      </p>
      {offline ? (
        <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
          {offline}
        </p>
      ) : null}
      <form onSubmit={submit} className="mt-3 space-y-2">
        <input
          className={inputClass}
          required
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className={inputClass}
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className={inputClass}
          placeholder="Phone (optional)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <textarea
          className={areaClass}
          required
          rows={3}
          placeholder="Your message or inquiry…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        {/* honeypot */}
        <input
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
          aria-hidden
        />
        <button type="submit" className={btnClass} disabled={busy}>
          {busy ? "Sending…" : "Send message"}
        </button>
      </form>
      {msg ? <p className="mt-2 text-sm text-green-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-claret">{err}</p> : null}
    </section>
  );
}
