import { useState } from "react";
import { btnLine } from "@/components/ui";

/** Phase 4 checklist for long-term ownership (domain, SOPs, backups, rails). */
export function AdminPhase4OwnershipPanel() {
  const [open, setOpen] = useState(true);
  if (!open) {
    return (
      <button type="button" className={btnLine} onClick={() => setOpen(true)}>
        Show Phase 4 ownership checklist
      </button>
    );
  }
  return (
    <section className="space-y-3 rounded-xl border border-line bg-card p-4 text-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-serif text-lg text-claret">Phase 4 — Ownership moat</h2>
          <p className="text-xs text-mute">Domain, SOPs, backups, multi-network ads, M-Pesa + bank rails.</p>
        </div>
        <button type="button" className="text-xs text-mute underline" onClick={() => setOpen(false)}>
          Hide
        </button>
      </div>
      <ul className="list-disc space-y-2 pl-5 text-ink">
        <li>
          <strong>Brand domain + email</strong> — set Brand domain / from-email under Pages settings; own DNS + SSL.
        </li>
        <li>
          <strong>SOPs</strong> — publish (SEO gate → approve → IndexNow), ad review, author payouts in docs/PHASE4_OWNERSHIP_SOPS.md.
        </li>
        <li>
          <strong>Backups</strong> — DB snapshots + offsite dump; code in company git; code-backup migration tooling.
        </li>
        <li>
          <strong>Ad independence</strong> — enable ≥2 networks + house ads; use the Ad placement map to rebalance.
        </li>
        <li>
          <strong>Payment rails</strong> — M-Pesa STK/paybill and bank under the same legal entity; test payouts.
        </li>
        <li>
          <strong>Messaging</strong> — message box is staff/promoted only; public uses Contact, Help, Support, email. Toggle public phone under Pages settings.
        </li>
      </ul>
    </section>
  );
}
