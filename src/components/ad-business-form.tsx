import { useEffect, useState } from "react";
import { saveBusinessFn } from "@/lib/news/ad-advertiser";
import { errText } from "@/components/ad-dashboard";

const TYPES = ["individual", "business", "agency", "nonprofit", "institution"];

/** Business details. Campaigns do not depend on this form being complete. */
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
    <section className="adv-card adv-form" style={{ maxWidth: 640 }}>
      <div className="adv-card-head" style={{ marginBottom: 0 }}>
        <h2 className="adv-card-title">Business details</h2>
        {notice ? <span className="adv-badge adv-badge-live">{notice}</span> : null}
      </div>
      <div className="adv-grid-form">
        <label className="adv-field">
          <span className="adv-label">Account type</span>
          <select className="adv-input" value={biz.type} onChange={(e) => setBiz({ ...biz, type: e.target.value })}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="adv-field">
          <span className="adv-label">Contact person</span>
          <input className="adv-input" value={biz.person} onChange={(e) => setBiz({ ...biz, person: e.target.value })} />
        </label>
      </div>
      <label className="adv-field">
        <span className="adv-label">Business name</span>
        <input className="adv-input" value={biz.name} onChange={(e) => setBiz({ ...biz, name: e.target.value })} />
      </label>
      <div className="adv-grid-form">
        <label className="adv-field">
          <span className="adv-label">Email</span>
          <input type="email" className="adv-input" value={biz.email} onChange={(e) => setBiz({ ...biz, email: e.target.value })} />
        </label>
        <label className="adv-field">
          <span className="adv-label">Phone</span>
          <input type="tel" className="adv-input" value={biz.phone} onChange={(e) => setBiz({ ...biz, phone: e.target.value })} />
        </label>
      </div>
      <label className="adv-check">
        <input type="checkbox" checked={biz.accept} onChange={(e) => setBiz({ ...biz, accept: e.target.checked })} />
        <span>I accept the <a href="/terms" target="_blank" rel="noreferrer">terms</a> and <a href="/privacy" target="_blank" rel="noreferrer">privacy policy</a>.</span>
      </label>
      <div className="adv-row">
        <button type="button" className="adv-btn" disabled={busy} onClick={() => void save()}>
          {busy ? "Saving…" : saved ? "Update details" : "Save business details"}
        </button>
      </div>
      {msg ? <p role="status" className="adv-notice">{msg}</p> : null}
    </section>
  );
}
