import { useState } from "react";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";
import { btnClass } from "@/components/ui";

/**
 * Only shown inside author/desk context after login — not on public marketing pages.
 * Optional priority review contribution; never framed as required for basic verification.
 */
export function AuthorPriorityReviewPopup({
  amountCents = 50000,
  onClose,
}: {
  amountCents?: number;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" role="dialog">
      <div className="max-w-md rounded-xl border border-line bg-paper p-5 shadow-lg">
        <p className="font-semibold text-ink">Priority review (optional)</p>
        <p className="mt-2 text-sm text-mute">
          If you wish to request priority review of your author profile, you may contribute a review fee.
          Standard verification continues without this step. This is optional and does not replace editorial standards.
        </p>
        <div className="mt-4">
          <PaymentOptionsPanel
            featureKey="author_verify"
            refId="author-priority-review"
            amountCents={amountCents}
            description="Priority review"
          />
        </div>
        <button
          type="button"
          className={btnClass + " mt-3"}
          onClick={() => {
            setOpen(false);
            onClose();
          }}
        >
          Continue without priority review
        </button>
      </div>
    </div>
  );
}
