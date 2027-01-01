import type { ReactNode } from "react";
import { tx, useAuthText } from "@/lib/auth/auth-text";
import { signOut } from "@/lib/auth/client";

/**
 * Standalone frame for advertiser pages (sign in, register, dashboard).
 * It has no homepage navigation. Advertisers reach the homepage only through "View homepage".
 */
export function AdvertiserShell({ signedIn, children }: { signedIn: boolean; children: ReactNode }) {
  useAuthText();
  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <a href="/advertiser" className="font-serif text-xl no-underline">
            {tx("LedgerlinePress")} <span className="text-sm text-mute">{tx("Advertisers")}</span>
          </a>
          <nav aria-label="Advertiser navigation" className="flex items-center gap-4 text-sm">
            <a href="/" className="underline">{tx("View homepage")}</a>
            {signedIn ? (
              <button type="button" className="underline" onClick={() => void signOut("/login/advertiser")}>
                {tx("Sign out")}
              </button>
            ) : null}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
