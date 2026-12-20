/**
 * /join — entry for invites and referrals.
 * ?invite=CODE → author registration with code autofilled
 * ?ref=CODE → reader registration with referral autofilled (or author if path is author)
 * Default form is author registration; hub lists all pathways.
 */
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { RoleRegisterPanel } from "@/components/role-register-panel";
import { assertRegistrationAllowedFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/join")({
  validateSearch: (search: Record<string, unknown>) => ({
    invite: typeof search.invite === "string" ? search.invite : undefined,
    ref: typeof search.ref === "string" ? search.ref : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Join · LedgerlinePress" },
      { name: "description", content: "Create an author or reader account on LedgerlinePress." },
    ],
  }),
  component: JoinPage,
});

function JoinPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [blocked, setBlocked] = useState<string | null>(null);

  // Persist invite/ref and route: author invites → author form; pure ref → reader form
  useEffect(() => {
    try {
      const inv = (search.invite || "").trim();
      const ref = (search.ref || "").trim();
      if (inv) sessionStorage.setItem("ll-invite", inv);
      if (ref) sessionStorage.setItem("ll-ref", ref);
      // Staff/author invite codes use ?invite= — stay on author registration
      // Pure reader referral uses ?ref= only — send to reader registration
      if (!inv && ref) {
        void navigate({
          to: "/register/reader",
          search: { ref } as any,
          replace: true,
        });
      }
    } catch {
      /* */
    }
  }, [search.invite, search.ref, navigate]);

  useEffect(() => {
    void assertRegistrationAllowedFn()
      .then((r) => {
        if (!r.allowed) setBlocked(r.message || "Registration disabled");
      })
      .catch(() => null);
  }, []);

  if (blocked) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <p className="font-serif text-2xl text-claret">Registration closed</p>
        <p className="mt-2 max-w-md text-sm text-mute">{blocked}</p>
        <Link to="/login" className="mt-6 text-sm font-semibold text-claret">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-5xl px-4 pt-6 text-sm text-mute">
        Looking for another pathway?{" "}
        <Link to="/register" className="font-semibold text-claret hover:underline">
          All contributor types
        </Link>
        {" · "}
        <Link to="/register/reader" className="font-semibold text-claret hover:underline">
          Reader account
        </Link>
        {" · "}
        <Link to="/subscribe" className="font-semibold text-claret hover:underline">
          Email subscribe only
        </Link>
      </div>
      <RoleRegisterPanel kind="author" />
    </SiteFrame>
  );
}
