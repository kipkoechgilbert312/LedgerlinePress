import { tx, useAuthText } from "@/lib/auth/auth-text";
import { useEffect } from "react";
import { useAuthModal } from "@/components/auth-modal";

/** Opens the same account popup as the header "Sign in" button, in create-account mode. */
export function AuthorEntry() {
  useAuthText();
  const { openAuth } = useAuthModal();
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    // referral-only links are sent to reader registration by /join
    if (sp.get("ref") && !sp.get("invite")) return;
    openAuth({ mode: "register", kind: "author" });
  }, [openAuth]);
  const button = "rounded-full border border-line px-5 py-2 text-sm font-semibold";
  return (
    <div className="flex min-h-[40vh] flex-wrap items-center justify-center gap-3 px-4">
      <button type="button" className={button} onClick={() => openAuth({ mode: "register", kind: "author" })}>{tx("Create account")}</button>
      <button type="button" className={button} onClick={() => openAuth({ mode: "login", kind: "author" })}>{tx("Sign in")}</button>
    </div>
  );
}
