import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { applicationFn, inviteFn, promoteFn } from "@/lib/news/api-functions";
import { adminBanUserFn } from "@/lib/news/user-admin-function";
import { peopleListFn, peopleOverviewFn } from "@/lib/news/admin-people-function";
import {
  Avatar,
  Card,
  Empty,
  Notice,
  PageHeader,
  Pill,
  StatTile,
  Tabs,
  errorText,
  fieldInput,
  fieldLabel,
  fmtDate,
  primaryBtn,
  roleLabel,
  subtleBtn,
  tableCell,
  tableHead,
} from "@/components/people/people-kit";

type Person = {
  userId: string;
  displayName: string;
  handle: string;
  email: string;
  phone: string;
  role: string;
  accountType: string;
  approval: string;
  banned: boolean;
  country: string;
  company: string;
  jobRole: string;
  referredBy: string;
  referralSignups: number;
  referralConversions: number;
  adminVerified: boolean;
  ledgerlineVerified: boolean;
  joinedAt: string;
};

type Overview = {
  totals: { members: number; banned: number; contributors: number; staff: number };
  joined: { today: number; days7: number; days30: number; authors7: number; employers7: number; readers7: number };
  pending: { total: number; authors: number; employers: number };
};

const SEGMENTS = [
  { id: "all", label: "All members" },
  { id: "new", label: "New (7 days)" },
  { id: "authors", label: "Authors" },
  { id: "employers", label: "Employers" },
  { id: "readers", label: "Readers" },
  { id: "contributors", label: "Contributors" },
  { id: "staff", label: "Staff" },
  { id: "pending", label: "Pending approval" },
  { id: "referred", label: "Referred" },
  { id: "banned", label: "Banned" },
];

const ROLE_OPTIONS = [
  "subscriber", "author", "employer", "columnist", "specialist", "recipe_chef", "community_reporter",
  "career_adviser", "football_analyst", "editor", "support", "technical", "accountant", "marketer", "admin",
];

const INVITE_ROLES = [
  { id: "author", label: "Author" },
  { id: "employer", label: "Employer" },
  { id: "columnist", label: "Columnist" },
  { id: "specialist", label: "Specialist" },
  { id: "recipe_chef", label: "Recipe chef" },
  { id: "community_reporter", label: "Community reporter" },
  { id: "career_adviser", label: "Career adviser" },
  { id: "football_analyst", label: "Football analyst" },
  { id: "editor", label: "Editor" },
  { id: "support", label: "Customer care" },
  { id: "accountant", label: "Accountant" },
  { id: "marketer", label: "Marketer" },
  { id: "technical", label: "Technical" },
];

export function PeopleDirectory() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [segment, setSegment] = useState("all");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [role, setRole] = useState("");
  const [approval, setApproval] = useState("");
  const [joinedFrom, setJoinedFrom] = useState("");
  const [joinedTo, setJoinedTo] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [rows, setRows] = useState<Person[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busyId, setBusyId] = useState("");
  const [openId, setOpenId] = useState("");
  const [showTools, setShowTools] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("author");
  const requestSeq = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => setTerm(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const filter = useMemo(
    () => ({
      segment,
      role: role || undefined,
      approval: approval || undefined,
      q: term || undefined,
      joinedFrom: joinedFrom || undefined,
      joinedTo: joinedTo || undefined,
    }),
    [segment, role, approval, term, joinedFrom, joinedTo],
  );

  const refreshOverview = useCallback(() => {
    peopleOverviewFn()
      .then((o) => setOverview(o as Overview))
      .catch(() => setOverview(null));
  }, []);

  const load = useCallback(
    async (more: boolean) => {
      const seq = ++requestSeq.current;
      setLoading(true);
      setError("");
      try {
        const res = await peopleListFn({
          data: { filter, sort, limit: 50, cursor: more ? cursor || undefined : undefined },
        });
        if (seq !== requestSeq.current) return;
        const list = (res.people || []) as Person[];
        setRows((prev) => (more ? [...prev, ...list] : list));
        setCursor(res.nextCursor || null);
      } catch (e) {
        if (seq === requestSeq.current) setError(errorText(e));
      } finally {
        if (seq === requestSeq.current) setLoading(false);
      }
    },
    [filter, sort, cursor],
  );

  useEffect(() => {
    void load(false);
    // Reload when any filter or the sort order changes; paging is handled by "Load more".
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, sort]);

  useEffect(() => {
    refreshOverview();
  }, [refreshOverview]);

  async function decide(p: Person, approve: boolean) {
    setBusyId(p.userId);
    setError("");
    setNote("");
    try {
      await applicationFn({ data: { targetId: p.userId, approve } });
      setNote(`${approve ? "Approved" : "Declined"} ${p.displayName || p.handle || "the application"}.`);
      setRows((prev) => prev.map((r) => (r.userId === p.userId ? { ...r, approval: approve ? "approved" : "declined" } : r)));
      refreshOverview();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusyId("");
    }
  }

  async function toggleBan(p: Person) {
    const banning = !p.banned;
    const reason = banning ? window.prompt(`Reason for banning ${p.displayName || p.handle}?`, "") : "";
    if (banning && reason === null) return;
    setBusyId(p.userId);
    setError("");
    try {
      await adminBanUserFn({ data: { userId: p.userId, banned: banning, reason: reason || undefined } });
      setRows((prev) => prev.map((r) => (r.userId === p.userId ? { ...r, banned: banning } : r)));
      setNote(banning ? "Account banned." : "Ban lifted.");
      refreshOverview();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusyId("");
    }
  }

  async function invite() {
    setError("");
    setNote("");
    try {
      if (inviteEmail.trim()) {
        await promoteFn({ data: inviteEmail.trim() });
        setNote("Role assigned to that account, if it exists. Ask them to sign in again.");
      } else {
        await inviteFn({ data: inviteRole });
        setNote("Invite code created. Copy it from the invites list below.");
      }
      setInviteEmail("");
    } catch (e) {
      setError(errorText(e));
    }
  }

  const tabCount = (id: string) => {
    if (!overview) return undefined;
    if (id === "all") return overview.totals.members;
    if (id === "new") return overview.joined.days7;
    if (id === "pending") return overview.pending.total;
    if (id === "banned") return overview.totals.banned;
    if (id === "contributors") return overview.totals.contributors;
    if (id === "staff") return overview.totals.staff;
    return undefined;
  };

  const activeFilters = [role, approval, joinedFrom, joinedTo, term].filter(Boolean).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="People"
        description="Every member, author and employer, with approvals and account actions. Lists load in pages, and every filter runs on the server, so large member counts stay fast."
        actions={
          <button type="button" className={subtleBtn} onClick={() => setShowTools((v) => !v)}>
            {showTools ? "Hide invites" : "Invite or assign role"}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Members" value={overview ? overview.totals.members.toLocaleString() : "…"} hint={overview ? `${overview.totals.banned.toLocaleString()} banned` : undefined} />
        <StatTile
          label="New members"
          value={overview ? overview.joined.days7.toLocaleString() : "…"}
          hint={overview ? `${overview.joined.today.toLocaleString()} today · ${overview.joined.days30.toLocaleString()} in 30 days` : undefined}
        />
        <StatTile
          label="New authors & employers"
          value={overview ? (overview.joined.authors7 + overview.joined.employers7).toLocaleString() : "…"}
          hint={overview ? `${overview.joined.authors7.toLocaleString()} authors · ${overview.joined.employers7.toLocaleString()} employers (7 days)` : undefined}
        />
        <StatTile
          label="Pending approval"
          value={overview ? overview.pending.total.toLocaleString() : "…"}
          hint={overview ? `${overview.pending.authors.toLocaleString()} authors · ${overview.pending.employers.toLocaleString()} employers` : undefined}
          tone="warning"
        />
      </div>

      {showTools ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Make an existing account an author or staff member" subtitle="Enter their account email. The account must already be registered.">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                className={fieldInput}
                placeholder="name@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                aria-label="Account email"
              />
              <button type="button" className={primaryBtn} onClick={() => void invite()} disabled={!inviteEmail.trim()}>
                Assign
              </button>
            </div>
          </Card>
          <Card title="Create an invite code" subtitle="Share the code so someone can join with this role.">
            <div className="flex flex-col gap-3 sm:flex-row">
              <select className={fieldInput} value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} aria-label="Invite role">
                {INVITE_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
              <button type="button" className={primaryBtn} onClick={() => void invite()}>
                Create code
              </button>
            </div>
          </Card>
        </div>
      ) : null}

      {error ? <Notice tone="err">{error}</Notice> : null}
      {note ? <Notice tone="ok">{note}</Notice> : null}

      <Card padded={false}>
        <div className="px-5 pt-3">
          <Tabs
            value={segment}
            onChange={(id) => {
              setSegment(id);
              setOpenId("");
            }}
            items={SEGMENTS.map((s) => ({ id: s.id, label: s.label, count: tabCount(s.id) }))}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 border-b border-[#eff2f5] p-5 md:grid-cols-2 xl:grid-cols-6">
          <div className="xl:col-span-2">
            <label className={fieldLabel} htmlFor="people-search">Search</label>
            <input
              id="people-search"
              className={fieldInput}
              placeholder="Email, phone, handle or name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <label className={fieldLabel} htmlFor="people-role">Role</label>
            <select id="people-role" className={fieldInput} value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">Any role</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={fieldLabel} htmlFor="people-approval">Approval</label>
            <select id="people-approval" className={fieldInput} value={approval} onChange={(e) => setApproval(e.target.value)}>
              <option value="">Any</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
              <option value="none">No application</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={fieldLabel} htmlFor="people-from">Joined from</label>
              <input id="people-from" type="date" className={fieldInput} value={joinedFrom} onChange={(e) => setJoinedFrom(e.target.value)} />
            </div>
            <div>
              <label className={fieldLabel} htmlFor="people-to">To</label>
              <input id="people-to" type="date" className={fieldInput} value={joinedTo} onChange={(e) => setJoinedTo(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm text-[#7e8299]">
          <span>
            {loading && rows.length === 0 ? "Loading members…" : `${rows.length.toLocaleString()} shown${cursor ? " · more available" : ""}`}
            {activeFilters ? ` · ${activeFilters} filter${activeFilters === 1 ? "" : "s"} applied` : ""}
          </span>
          <div className="flex items-center gap-3">
            <label htmlFor="people-sort" className="text-xs font-semibold uppercase tracking-wide text-[#a1a5b7]">Sort</label>
            <select id="people-sort" className="h-8 rounded-md border border-[#dbdfe9] px-2 text-sm" value={sort} onChange={(e) => setSort(e.target.value as "newest" | "oldest")}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
            {activeFilters || search ? (
              <button
                type="button"
                className="text-xs font-semibold text-[#7f1733] hover:underline"
                onClick={() => {
                  setSearch("");
                  setRole("");
                  setApproval("");
                  setJoinedFrom("");
                  setJoinedTo("");
                }}
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </div>

        <div className="overflow-x-auto border-t border-[#eff2f5]">
          <table className="w-full min-w-[960px]">
            <thead className="bg-[#f9fafb]">
              <tr>
                <th className={tableHead}>Member</th>
                <th className={tableHead}>Contact</th>
                <th className={tableHead}>Role</th>
                <th className={tableHead}>Approval</th>
                <th className={tableHead}>Joined</th>
                <th className={tableHead + " text-right"}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const open = openId === p.userId;
                return (
                  <Fragment key={p.userId}>
                    <tr className="border-t border-[#eff2f5] hover:bg-[#fafbfc]">
                      <td className={tableCell}>
                        <button type="button" className="flex items-center gap-3 text-left" onClick={() => setOpenId(open ? "" : p.userId)}>
                          <Avatar name={p.displayName || p.handle} />
                          <span>
                            <span className="block font-semibold text-[#181c32]">{p.displayName || "Member"}</span>
                            <span className="block text-xs text-[#7e8299]">{p.handle ? `@${p.handle}` : p.userId.slice(0, 10)}</span>
                          </span>
                        </button>
                      </td>
                      <td className={tableCell}>
                        <span className="block">{p.email || "—"}</span>
                        <span className="block text-xs text-[#7e8299]">{p.phone || "No phone"}</span>
                      </td>
                      <td className={tableCell}>
                        <span className="flex flex-wrap gap-1.5">
                          <Pill tone="primary">{roleLabel(p.role)}</Pill>
                          {p.banned ? <Pill tone="danger">Banned</Pill> : null}
                        </span>
                      </td>
                      <td className={tableCell}>
                        <Pill tone={p.approval === "pending" ? "warning" : p.approval === "approved" ? "success" : p.approval === "declined" ? "danger" : "neutral"}>
                          {p.approval === "none" ? "No application" : p.approval.charAt(0).toUpperCase() + p.approval.slice(1)}
                        </Pill>
                      </td>
                      <td className={tableCell}>{fmtDate(p.joinedAt)}</td>
                      <td className={tableCell}>
                        <div className="flex justify-end gap-2">
                          {p.approval === "pending" ? (
                            <>
                              <button type="button" className={primaryBtn + " h-8 px-3 text-xs"} disabled={busyId === p.userId} onClick={() => void decide(p, true)}>
                                Approve
                              </button>
                              <button type="button" className={subtleBtn} disabled={busyId === p.userId} onClick={() => void decide(p, false)}>
                                Decline
                              </button>
                            </>
                          ) : null}
                          <button type="button" className={subtleBtn} disabled={busyId === p.userId} onClick={() => void toggleBan(p)}>
                            {p.banned ? "Unban" : "Ban"}
                          </button>
                        </div>
                      </td>
                    </tr>
                    {open ? (
                      <tr className="bg-[#fafbfc]">
                        <td colSpan={6} className="px-5 py-4">
                          <dl className="grid gap-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
                            <Detail label="Account type" value={p.accountType || "—"} />
                            <Detail label="Country" value={p.country || "—"} />
                            <Detail label="Company" value={p.company || "—"} />
                            <Detail label="Job role" value={p.jobRole || "—"} />
                            <Detail label="Referred by" value={p.referredBy ? "Yes" : "No"} />
                            <Detail label="Referral signups" value={p.referralSignups.toLocaleString()} />
                            <Detail label="Referral conversions" value={p.referralConversions.toLocaleString()} />
                            <Detail label="Verification" value={[p.ledgerlineVerified ? "LedgerLine verified" : "", p.adminVerified ? "Admin verified" : ""].filter(Boolean).join(" · ") || "Not verified"} />
                            <Detail label="User ID" value={p.userId} mono />
                          </dl>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
          {!loading && rows.length === 0 ? (
            <Empty title="No members match these filters" text="Try another segment, or clear the filters to see everyone." />
          ) : null}
        </div>
        {cursor ? (
          <div className="flex justify-center border-t border-[#eff2f5] p-4">
            <button type="button" className={subtleBtn} disabled={loading} onClick={() => void load(true)}>
              {loading ? "Loading…" : "Load more members"}
            </button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}

function Detail({ label, value, mono }: { label: string; value: ReactNode; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#a1a5b7]">{label}</dt>
      <dd className={"mt-1 break-all text-[#181c32] " + (mono ? "font-mono text-xs" : "")}>{value}</dd>
    </div>
  );
}
