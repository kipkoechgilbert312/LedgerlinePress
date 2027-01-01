import { useEffect, useState } from "react";
import type { DeskData } from "@/lib/news/types";
import { money } from "@/lib/news/format";
import { peopleListFn, peopleReferralOverviewFn } from "@/lib/news/admin-people-function";
import {
  Avatar,
  Card,
  Empty,
  Notice,
  PageHeader,
  StatTile,
  errorText,
  fmtDate,
  primaryBtn,
  tableCell,
  tableHead,
} from "@/components/people/people-kit";

const STAFF_MANAGERS = ["super_admin", "admin", "editor"];

export function ReferralsCenter({ data }: { data: DeskData }) {
  const currency = data.chrome?.rates?.currency || "KES";
  const link = `${typeof window !== "undefined" ? window.location.origin : ""}/join?ref=${data.profile.referralCode}`;
  const [copied, setCopied] = useState(false);
  const canManage = STAFF_MANAGERS.includes(String(data.profile.role || ""));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Referrals"
        description={`You earn ${money(data.chrome?.rates?.referral || 0, currency)} once, when someone who joined with your code has their first story approved. You cannot refer yourself.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Referral credits" value={money(data.referralEarned, currency)} />
        <StatTile label="People you referred" value={(data.referrals || []).length.toLocaleString()} />
        <StatTile label="Your code" value={data.profile.referralCode || "—"} tone="info" />
      </div>

      <Card title="Your referral link" subtitle="Share it anywhere. New members who join through it are linked to you.">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <code className="flex-1 truncate rounded-md border border-[#eff2f5] bg-[#fafbfc] px-3 py-2.5 text-sm text-[#181c32]">{link}</code>
          <button
            type="button"
            className={primaryBtn}
            onClick={() => {
              void navigator.clipboard.writeText(link).then(() => setCopied(true));
            }}
          >
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      </Card>

      <Card padded={false} title="People who joined with your code" subtitle={`${(data.referrals || []).length} so far`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px]">
            <thead className="bg-[#f9fafb]">
              <tr>
                <th className={tableHead}>Member</th>
                <th className={tableHead}>Handle</th>
                <th className={tableHead}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {(data.referrals || []).map((person) => (
                <tr key={person.handle} className="border-t border-[#eff2f5]">
                  <td className={tableCell}>
                    <span className="flex items-center gap-3">
                      <Avatar name={person.name} size={30} />
                      {person.name}
                    </span>
                  </td>
                  <td className={tableCell}>@{person.handle}</td>
                  <td className={tableCell}>{person.joinedOn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(data.referrals || []).length === 0 ? (
          <Empty title="No one has used your code yet" text="Share your link to get started." />
        ) : null}
      </Card>

      {canManage ? <ReferralOverview currency={currency} /> : null}
    </div>
  );
}

function ReferralOverview({ currency }: { currency: string }) {
  const [overview, setOverview] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadMembers(more: boolean) {
    setLoading(true);
    try {
      const res: any = await peopleListFn({
        data: { filter: { segment: "referred" }, limit: 50, cursor: more ? cursor || undefined : undefined },
      });
      setMembers((prev) => (more ? [...prev, ...res.people] : res.people));
      setCursor(res.nextCursor || null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    peopleReferralOverviewFn()
      .then(setOverview)
      .catch((e) => setError(errorText(e)));
    void loadMembers(false);
    // Load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const t = overview?.totals;
  return (
    <div className="space-y-6">
      <div className="border-t border-[#eff2f5] pt-6">
        <h3 className="text-lg font-bold text-[#181c32]">Referral programme (staff view)</h3>
        <p className="mt-1 text-sm text-[#7e8299]">Across all members: signups, conversions and the leading referrers.</p>
      </div>
      {error ? <Notice tone="err">{error}</Notice> : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Referred members" value={t ? t.referredMembers.toLocaleString() : "…"} />
        <StatTile label="Signups" value={t ? t.signups.toLocaleString() : "…"} />
        <StatTile label="Conversions" value={t ? `${t.conversions.toLocaleString()} (${t.conversionRate}%)` : "…"} />
        <StatTile label="Referral earnings" value={t ? money(t.earningsCents, currency) : "…"} tone="success" />
      </div>

      <Card padded={false} title="Top referrers" subtitle="Ranked by conversions">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="bg-[#f9fafb]">
              <tr>
                <th className={tableHead}>Referrer</th>
                <th className={tableHead}>Code</th>
                <th className={tableHead + " text-right"}>Signups</th>
                <th className={tableHead + " text-right"}>Conversions</th>
                <th className={tableHead + " text-right"}>Earned</th>
              </tr>
            </thead>
            <tbody>
              {(overview?.topReferrers || []).map((r: any) => (
                <tr key={r.userId} className="border-t border-[#eff2f5]">
                  <td className={tableCell}>
                    <span className="block font-semibold text-[#181c32]">{r.name}</span>
                    <span className="block text-xs text-[#7e8299]">{r.email || (r.handle ? `@${r.handle}` : "")}</span>
                  </td>
                  <td className={tableCell + " font-mono text-xs"}>{r.code}</td>
                  <td className={tableCell + " text-right"}>{r.signups.toLocaleString()}</td>
                  <td className={tableCell + " text-right"}>{r.conversions.toLocaleString()}</td>
                  <td className={tableCell + " text-right"}>{money(r.earningsCents, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {overview && (overview.topReferrers || []).length === 0 ? <Empty title="No referrals yet" /> : null}
      </Card>

      <Card padded={false} title="Referred members" subtitle="Members who joined through someone's code">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-[#f9fafb]">
              <tr>
                <th className={tableHead}>Member</th>
                <th className={tableHead}>Email</th>
                <th className={tableHead}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.userId} className="border-t border-[#eff2f5]">
                  <td className={tableCell}>{m.displayName || m.handle || "Member"}</td>
                  <td className={tableCell}>{m.email || "—"}</td>
                  <td className={tableCell}>{fmtDate(m.joinedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {cursor ? (
          <div className="flex justify-center border-t border-[#eff2f5] p-4">
            <button type="button" className={primaryBtn} disabled={loading} onClick={() => void loadMembers(true)}>
              {loading ? "Loading…" : "Load more"}
            </button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
