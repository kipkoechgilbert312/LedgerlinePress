/**
 * Single source of truth for post-login destination.
 * Admin / founding never land on author or subscriber surfaces first.
 */

export type RoleResolveInput = {
  role?: string | null;
  founding?: boolean | null;
  jobRole?: string | null;
  accountType?: string | null;
  preferredRole?: string | null;
};

const STAFF = new Set(["admin", "super_admin", "superadmin", "editor"]);

export function normalizeRole(role: string | null | undefined): string {
  return String(role || "")
    .trim()
    .toLowerCase();
}

/** Map profile role → dashboard path. Staff always /desk. */
export function dashboardPathForRole(roleRaw: string): string {
  const r = normalizeRole(roleRaw);
  if (STAFF.has(r)) return "/desk";
  switch (r) {
    case "author":
    case "columnist":
    case "specialist":
    case "recipe_chef":
      return "/author/dashboard";
    case "community_reporter":
    case "reporter":
      return "/reporters/dashboard";
    case "hope_contributor":
    case "hope":
      return "/hope/dashboard";
    case "employer":
      return "/employer/dashboard";
    case "career_seeker":
    case "seeker":
      return "/seeker/dashboard";
    case "business_connect":
      return "/directory/dashboard";
    case "savings":
      return "/savings";
    case "entertainment":
    case "creator":
      return "/entertainment/dashboard";
    case "event_organizer":
    case "organizer":
    case "events":
      return "/events/dashboard";
    case "subscriber":
    case "reader":
    case "member":
      return "/earn";
    default:
      return "/my-dashboard";
  }
}

/**
 * Resolve final destination after ensureProfile.
 * Order: founding/staff → employer markers → preferred pathway (soft roles only) → role map.
 */
export function resolveDashboardDestination(input: RoleResolveInput): {
  role: string;
  path: string;
  isStaff: boolean;
} {
  let r = normalizeRole(input.role);
  const preferred = normalizeRole(input.preferredRole);
  const jobRole = normalizeRole(input.jobRole);
  const accountType = normalizeRole(input.accountType);

  // 1) Founding / staff — absolute priority, ignore preferred author/subscriber
  if (
    input.founding ||
    STAFF.has(r) ||
    preferred === "admin" ||
    preferred === "super_admin" ||
    preferred === "editor"
  ) {
    if (r === "superadmin") r = "super_admin";
    if (!STAFF.has(r)) r = preferred === "editor" ? "editor" : "admin";
    return { role: r, path: "/desk", isStaff: true };
  }

  // 2) Employer
  if (
    preferred === "employer" ||
    r === "employer" ||
    jobRole === "employer" ||
    accountType === "employer"
  ) {
    return { role: "employer", path: "/employer/dashboard", isStaff: false };
  }

  // 2b) EventsHub organizer — dedicated pathway (do not send to author/reader homes)
  if (
    preferred === "event_organizer" ||
    preferred === "organizer" ||
    preferred === "events" ||
    r === "event_organizer" ||
    r === "organizer" ||
    jobRole === "event_organizer" ||
    accountType === "event_organizer"
  ) {
    return { role: "event_organizer", path: "/events/dashboard", isStaff: false };
  }

  // 3) Pathway preferred only upgrades soft roles
  if (
    (preferred === "author" || preferred === "writer") &&
    !STAFF.has(r) &&
    r !== "employer"
  ) {
    r = "author";
  }
  if (
    preferred &&
    preferred !== "subscriber" &&
    preferred !== "reader" &&
    !STAFF.has(r) &&
    r !== "employer" &&
    (r === "subscriber" || r === "reader" || r === "member" || !r)
  ) {
    r = preferred;
  }

  return { role: r || "subscriber", path: dashboardPathForRole(r || "subscriber"), isStaff: false };
}

/** Reject if `p` has not settled in `ms`, so a hung server call can never trap the UI. */
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

/** Client helper: ensureProfile then hard-navigate once. */
export async function navigateToResolvedDashboard(opts?: {
  preferredRole?: string;
  fallbackPath?: string;
}): Promise<string> {
  const preferred =
    opts?.preferredRole ||
    (typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem("ll-preferred-role") || ""
      : "");

  let path = opts?.fallbackPath || "/my-dashboard";
  try {
    const { ensureProfileFn } = await import("@/lib/news/api-functions");
    const callOnce = () =>
      withTimeout(
        ensureProfileFn({
          data: {
            referralCode: "",
            inviteCode: "",
            // Never send preferredRole that can demote staff when we already know admin pathway
            preferredRole:
              preferred === "admin" || preferred === "super_admin" || preferred === "editor"
                ? preferred
                : preferred || undefined,
          },
        }),
        10_000,
      );
    // One quiet retry: a cold server / momentary database hiccup must not strand the visitor.
    let s: any;
    try {
      s = await callOnce();
    } catch {
      await new Promise((r) => setTimeout(r, 800));
      s = await callOnce();
    }
    const resolved = resolveDashboardDestination({
      role: s?.role,
      founding: s?.founding,
      jobRole: s?.jobRole || s?.job_role,
      accountType: s?.accountType || s?.account_type,
      preferredRole: preferred,
    });
    path = resolved.path;
    try {
      if (resolved.isStaff) {
        sessionStorage.setItem("ll-preferred-role", "admin");
        sessionStorage.setItem("ll-role-resolved", resolved.role);
      } else if (resolved.role) {
        sessionStorage.setItem("ll-preferred-role", resolved.role);
        sessionStorage.setItem("ll-role-resolved", resolved.role);
      }
      sessionStorage.setItem("ll-post-login-redirect", path);
    } catch {
      /* */
    }
  } catch {
    /* keep fallback */
  }
  // Never reload onto the page we are already on: that is what caused the login loop.
  if (typeof window !== "undefined" && window.location.pathname !== path) {
    window.location.replace(path);
  }
  return path;
}
