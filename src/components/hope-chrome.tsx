import { Link } from "@tanstack/react-router";

/**
 * Public Hope Stories chrome.
 * Feed / Share / Dashboard / Settings live inside the contributor dashboard — not on the public homepage.
 * About, Terms, Privacy and other policy pages are linked from /me (and from the dashboard settings area).
 */

/** Minimal top bar for secondary Hope pages (policy, settings). No Feed/Share/Dashboard/Settings pills. */
export function HopeNav() {
  return (
    <nav className="flex flex-wrap gap-2 text-sm" aria-label="Hope Stories">
      <Link to="/hope" className="rounded-full border border-line px-3 py-1 font-semibold hover:border-claret">
        ← Stories
      </Link>
    </nav>
  );
}

/** Lean public footer — no policy link dump. Legal/About live under Me. */
export function HopeFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-paper/80">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <p className="font-display text-lg font-semibold text-claret">Hope Stories</p>
        <p className="mt-1 max-w-xl text-sm text-mute">
          Real assistance and survival stories. Verify before you give. Report scams.
        </p>
        <p className="mt-6 text-xs text-mute">
          <a href="/" className="hover:text-claret">
            Ledgerline home
          </a>
          {" · "}
          <a href="/me" className="hover:text-claret">
            Me
          </a>
          {" · "}
          Part of Ledgerline community publishing
        </p>
      </div>
    </footer>
  );
}
