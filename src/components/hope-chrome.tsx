import { Link } from "@tanstack/react-router";

const POLICY_LINKS: { to: string; label: string }[] = [
  { to: "/hope/about", label: "About" },
  { to: "/hope/terms", label: "Terms" },
  { to: "/hope/privacy", label: "Privacy" },
  { to: "/hope/guidelines", label: "Guidelines" },
  { to: "/hope/safety", label: "Safety" },
  { to: "/hope/faq", label: "FAQ" },
  { to: "/hope/monetization", label: "Monetization" },
  { to: "/hope/cookies", label: "Cookies" },
  { to: "/hope/contact", label: "Contact" },
];

export function HopeNav() {
  return (
    <nav className="flex flex-wrap gap-2 text-sm" aria-label="Hope Stories">
      <Link to="/hope" className="rounded-full border border-line px-3 py-1 font-semibold hover:border-claret">
        Feed
      </Link>
      <Link to="/hope/new" className="rounded-full border border-line px-3 py-1 hover:border-claret">
        Share story
      </Link>
      <Link to="/hope/dashboard" className="rounded-full border border-line px-3 py-1 hover:border-claret">
        Dashboard
      </Link>
      <Link to="/hope/settings" className="rounded-full border border-line px-3 py-1 hover:border-claret">
        Settings
      </Link>
    </nav>
  );
}

export function HopeFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-paper/80">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <p className="font-display text-lg font-semibold text-claret">Hope Stories</p>
        <p className="mt-1 max-w-xl text-sm text-mute">
          Real assistance and survival stories. Verify before you give. Report scams.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {POLICY_LINKS.map((l) => (
            <li key={l.to}>
              <a href={l.to} className="text-ink/80 underline-offset-2 hover:text-claret hover:underline">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-mute">
          <a href="/" className="hover:text-claret">
            Ledgerline home
          </a>
          {" · "}
          Part of Ledgerline community publishing
        </p>
      </div>
    </footer>
  );
}
