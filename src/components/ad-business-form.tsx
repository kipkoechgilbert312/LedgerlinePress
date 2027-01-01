import { useEffect, useState } from "react";
import { saveBusinessFn } from "@/lib/news/ad-advertiser";
import { btnClass, inputClass } from "@/components/ui";
import { errText } from "@/components/ad-dashboard";

const TYPES = ["individual", "business", "agency", "nonprofit", "institution"];

/** Business details tab. Campaigns do not depend on this form being complete. */
export function AdBusinessForm({ account, notice, onSaved }: { account: any; notice: string; onSaved: () => Promise<void> | void }) {
  const [biz, setBiz] = useState({ name: "", email: "", phone: "", type: "business", person: "", accept: false });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const saved = Boolean(account?.terms_version);

  useEffect(() => {
    if (!account) return;
    setBiz({
      name: account.business_name || "",
      email: account.contact_email || "",
      phone: account.contact_phone || "",
      type: account.account_type || "business",
      person: account.contact_person || "",
      accept: Boolean(account.terms_version),
    });
  }, [account]);

  const field = (value: string, key: "name" | "email" | "phone" | "person", label: string, type = "text") => (
    <label className="block text-sm">
      {label}
      <input className={inputClass} type={type} value={value} onChange={(e) => setBiz({ ...biz, [key]: e.target.value })} />
    </label>
  );

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      await saveBusinessFn({ data: biz });
      setMsg("Business details saved.");
      await onSaved();
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="max-w-xl space-y-3 rounded-xl border border-line bg-card p-5 text-sm">
      <h2 className="font-semibold text-ink">Business details</h2>
      {notice ? <p role="status" className="font-semibold">{notice}</p> : null}
      <label className="block">
        Account type
        <select className={inputClass} value={biz.type} onChange={(e) => setBiz({ ...biz, type: e.target.value })}>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      {field(biz.person, "person", "Contact person")}
      {field(biz.name, "name", "Business name")}
      {field(biz.email, "email", "Email", "email")}
      {field(biz.phone, "phone", "Phone", "tel")}
      <label className="flex items-start gap-2">
        <input type="checkbox" checked={biz.accept} onChange={(e) => setBiz({ ...biz, accept: e.target.checked })} />
        <span>I accept the <a href="/terms" target="_blank" rel="noreferrer" className="underline">terms</a> and <a href="/privacy" target="_blank" rel="noreferrer" className="underline">privacy policy</a>.</span>
      </label>
      <button type="button" className={btnClass} disabled={busy} onClick={() => void save()}>
        {busy ? "Saving…" : saved ? "Update details" : "Save business details"}
      </button>
      {msg ? <p role="status">{msg}</p> : null}
    </section>
  );
}
