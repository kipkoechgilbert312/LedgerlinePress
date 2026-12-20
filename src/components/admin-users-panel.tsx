import { useState } from "react";
import {
  searchUsersFn,
  adminGetUserDetailFn,
  adminListUsersByRoleFn,
  adminBanUserFn,
  adminResendPasswordResetFn,
  adminSendMessageFn,
} from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import {
  adminApproveEmployerFn,
  adminCreateEmployerInviteFn,
  adminCreateEmployerAccountFn,
  adminUpdateEmployerFn,
  adminDeleteEmployerFn,
  adminListEmployersWithPaymentsFn,
} from "@/lib/news/employer-dashboard-function";

/**
 * Desk: search users, view profile, message (with audience confirm), ban, resend reset.
 * Outbound messages show as Name · LedgerlinePress Role + email (no phone).
 */
export function AdminUsersPanel() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [detail, setDetail] = useState<any>(null);
  const [audience, setAudience] = useState("authors");
  const [directory, setDirectory] = useState<any[]>([]);
  const [msgBody, setMsgBody] = useState("");
  const [msgSubject, setMsgSubject] = useState("");
  const [targetId, setTargetId] = useState("");
  const [note, setNote] = useState("");
  const [confirmMass, setConfirmMass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [empEmail, setEmpEmail] = useState("");
  const [empCompany, setEmpCompany] = useState("");
  const [empName, setEmpName] = useState("");
  const [empPassword, setEmpPassword] = useState("");
  const [empWebsite, setEmpWebsite] = useState("");
  const [empPhone, setEmpPhone] = useState("");
  const [empAbout, setEmpAbout] = useState("");
  const [empPremiumPlan, setEmpPremiumPlan] = useState("");
  const [empPremiumDays, setEmpPremiumDays] = useState("0");
  const [employerList, setEmployerList] = useState<any[]>([]);
  const [editPremiumPlan, setEditPremiumPlan] = useState("");
  const [editPremiumDays, setEditPremiumDays] = useState("30");


  async function search(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setNote("");
    try {
      const r = await searchUsersFn({ data: { q } });
      setResults(r.users || []);
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  async function openUser(id: string) {
    setBusy(true);
    try {
      const r = await adminGetUserDetailFn({ data: { userId: id } });
      setDetail(r);
      setTargetId(r.user?.user_id || r.user?.id || id);
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  async function loadAudience(a: string) {
    setAudience(a);
    setBusy(true);
    try {
      const r = await adminListUsersByRoleFn({ data: { audience: a } });
      setDirectory(r.users || []);
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  async function ban(banned: boolean) {
    if (!targetId) return;
    setBusy(true);
    try {
      await adminBanUserFn({
        data: { userId: targetId, banned, reason: banned ? "Banned by staff" : "" },
      });
      setNote(banned ? "User banned." : "User unbanned.");
      void openUser(targetId);
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  async function resendReset() {
    if (!targetId && !detail?.user?.email) return;
    setBusy(true);
    try {
      const r = await adminResendPasswordResetFn({
        data: { userId: targetId, email: detail?.user?.email },
      });
      setNote(r.message + (r.resetPath ? ` Path: ${r.resetPath}` : ""));
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  async function sendMsg(toOne: boolean) {
    setBusy(true);
    setNote("");
    try {
      const r = await adminSendMessageFn({
        data: {
          audience: toOne ? "one" : audience,
          targetUserId: toOne ? targetId : undefined,
          subject: msgSubject,
          body: msgBody,
          confirmAudience: toOne ? true : confirmMass,
        },
      });
      if ((r as any).needsConfirm) {
        setNote((r as any).prompt + ` Sender will appear as: ${(r as any).senderLabel}`);
        setConfirmMass(true);
      } else {
        setNote(
          (r as any).message ||
            `Sent from ${(r as any).senderLabel} (${(r as any).count || 1} recipient).`,
        );
        setConfirmMass(false);
        setMsgBody("");
      }
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-teal-950">CareerBridge · manage employers</h3>
          <p className="mt-1 text-xs text-teal-900/80">
            Create employer accounts with password, approve, edit company details, set premium, ban/block, or delete.
            Employers sign in only at /login/employer.
          </p>
        </div>

        <div className="rounded-xl border border-teal-100 bg-white/80 p-3 space-y-2">
          <p className="text-xs font-semibold text-teal-900">Create employer (full account)</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className={inputClass} placeholder="Contact name" value={empName} onChange={(e) => setEmpName(e.target.value)} />
            <input className={inputClass} placeholder="Company name" value={empCompany} onChange={(e) => setEmpCompany(e.target.value)} />
            <input className={inputClass} placeholder="Email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} />
            <input className={inputClass} type="password" placeholder="Password (min 8)" value={empPassword} onChange={(e) => setEmpPassword(e.target.value)} />
            <input className={inputClass} placeholder="Website" value={empWebsite} onChange={(e) => setEmpWebsite(e.target.value)} />
            <input className={inputClass} placeholder="Phone" value={empPhone} onChange={(e) => setEmpPhone(e.target.value)} />
            <input className={inputClass} placeholder="About / industry" value={empAbout} onChange={(e) => setEmpAbout(e.target.value)} />
            <select className={inputClass} value={empPremiumPlan} onChange={(e) => setEmpPremiumPlan(e.target.value)}>
              <option value="">No premium</option>
              <option value="employer_pro">Employer Pro</option>
              <option value="job_premium">Job premium pack</option>
              <option value="employer_cv_services">CV services</option>
            </select>
            <input className={inputClass} type="number" min={0} placeholder="Premium days" value={empPremiumDays} onChange={(e) => setEmpPremiumDays(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={btnClass}
              disabled={busy || !empEmail.includes("@") || empPassword.length < 8}
              onClick={() =>
                void (async () => {
                  setBusy(true);
                  setNote("");
                  try {
                    const r = await adminCreateEmployerAccountFn({
                      data: {
                        email: empEmail,
                        password: empPassword,
                        name: empName || empCompany || "Employer",
                        companyName: empCompany,
                        website: empWebsite,
                        phone: empPhone,
                        about: empAbout,
                        premiumPlan: empPremiumPlan || undefined,
                        premiumDays: parseInt(empPremiumDays || "0", 10) || 0,
                      },
                    });
                    setNote(`Employer created: ${r.email} (id ${r.userId}). They can sign in at /login/employer.`);
                    setEmpEmail("");
                    setEmpPassword("");
                    setEmpName("");
                    setEmpCompany("");
                    setEmpWebsite("");
                    setEmpPhone("");
                    setEmpAbout("");
                    setEmpPremiumPlan("");
                    setEmpPremiumDays("0");
                    try {
                      const list = await adminListEmployersWithPaymentsFn();
                      setEmployerList(list?.employers || []);
                    } catch { /* */ }
                  } catch (err: any) {
                    setNote(String(err?.message || err));
                  } finally {
                    setBusy(false);
                  }
                })()
              }
            >
              Create employer + password
            </button>
            <button
              type="button"
              className="text-sm font-semibold text-teal-900 underline"
              disabled={busy || !empEmail.includes("@")}
              onClick={() =>
                void (async () => {
                  setBusy(true);
                  setNote("");
                  try {
                    const r = await adminCreateEmployerInviteFn({
                      data: { email: empEmail, companyName: empCompany, name: empName || empCompany || "Employer" },
                    });
                    setNote(`Invite emailed to ${r.email}. Code: ${r.inviteCode}`);
                  } catch (err: any) {
                    setNote(String(err?.message || err));
                  } finally {
                    setBusy(false);
                  }
                })()
              }
            >
              Or email invite only
            </button>
          </div>
        </div>

        {targetId ? (
          <div className="rounded-xl border border-teal-100 bg-white/80 p-3 space-y-2">
            <p className="text-xs font-semibold text-teal-900">Selected user · employer actions</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={btnClass}
                disabled={busy}
                onClick={() =>
                  void (async () => {
                    setBusy(true);
                    try {
                      await adminApproveEmployerFn({ data: { userId: targetId } });
                      setNote("Employer approved — hiring workspace unlocked.");
                    } catch (err: any) {
                      setNote(String(err?.message || err));
                    } finally {
                      setBusy(false);
                    }
                  })()
                }
              >
                Approve as employer
              </button>
              <button
                type="button"
                className={btnClass}
                disabled={busy}
                onClick={() =>
                  void (async () => {
                    setBusy(true);
                    try {
                      await adminUpdateEmployerFn({
                        data: {
                          userId: targetId,
                          premiumPlan: editPremiumPlan || "employer_pro",
                          premiumDays: parseInt(editPremiumDays || "30", 10) || 30,
                        },
                      });
                      setNote("Premium updated for selected employer.");
                    } catch (err: any) {
                      setNote(String(err?.message || err));
                    } finally {
                      setBusy(false);
                    }
                  })()
                }
              >
                Set premium
              </button>
              <select className={inputClass + " w-auto"} value={editPremiumPlan} onChange={(e) => setEditPremiumPlan(e.target.value)}>
                <option value="employer_pro">Employer Pro</option>
                <option value="job_premium">Job premium</option>
                <option value="employer_cv_services">CV services</option>
              </select>
              <input className={inputClass + " w-24"} type="number" min={1} value={editPremiumDays} onChange={(e) => setEditPremiumDays(e.target.value)} title="Days" />
              <button
                type="button"
                className="text-sm font-semibold text-amber-800 underline"
                disabled={busy}
                onClick={() =>
                  void (async () => {
                    setBusy(true);
                    try {
                      await adminUpdateEmployerFn({ data: { userId: targetId, status: "blocked" } });
                      setNote("Employer blocked.");
                    } catch (err: any) {
                      setNote(String(err?.message || err));
                    } finally {
                      setBusy(false);
                    }
                  })()
                }
              >
                Block
              </button>
              <button
                type="button"
                className="text-sm font-semibold text-red-800 underline"
                disabled={busy}
                onClick={() =>
                  void (async () => {
                    if (!confirm("Mark this employer as deleted? They will lose workspace access.")) return;
                    setBusy(true);
                    try {
                      await adminDeleteEmployerFn({ data: { userId: targetId, hard: true } });
                      setNote("Employer marked deleted.");
                    } catch (err: any) {
                      setNote(String(err?.message || err));
                    } finally {
                      setBusy(false);
                    }
                  })()
                }
              >
                Delete
              </button>
            </div>
          </div>
        ) : null}

        <div className="rounded-xl border border-teal-100 bg-white/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-teal-900">Employer directory</p>
            <button
              type="button"
              className="text-xs font-semibold text-teal-800 underline"
              disabled={busy}
              onClick={() =>
                void (async () => {
                  setBusy(true);
                  try {
                    const list = await adminListEmployersWithPaymentsFn();
                    setEmployerList(list?.employers || []);
                    setNote(`Loaded ${list?.employers?.length || 0} employers.`);
                  } catch (err: any) {
                    setNote(String(err?.message || err));
                  } finally {
                    setBusy(false);
                  }
                })()
              }
            >
              Refresh list
            </button>
          </div>
          {employerList.length ? (
            <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-xs">
              {employerList.map((e: any) => (
                <li key={e.userId} className="flex flex-wrap items-center gap-2 border-b border-teal-50 py-1">
                  <button type="button" className="font-medium text-teal-900 underline" onClick={() => void openUser(e.userId)}>
                    {e.companyName || e.displayName || e.email || e.userId}
                  </button>
                  <span className="text-mute">{e.email}</span>
                  <span className="text-mute">{e.applicationStatus}</span>
                  {e.premiumUntil ? <span className="text-teal-800">Pro until {String(e.premiumUntil).slice(0, 10)}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-xs text-mute">Click refresh to load employers.</p>
          )}
        </div>
      </div>

      <div>
        <h3 className="font-serif text-2xl">Find users</h3>
        <p className="text-sm text-mute">
          Search by username (handle), display name, email, or phone. Full profile is staff-only.
        </p>
        <form onSubmit={search} className="mt-3 flex flex-wrap gap-2">
          <input
            className={inputClass + " max-w-md flex-1"}
            placeholder="handle, email, phone…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="submit" className={btnClass} disabled={busy}>
            Search
          </button>
        </form>
        <ul className="mt-3 max-h-48 overflow-auto rounded border border-line text-sm">
          {results.map((u) => (
            <li key={u.user_id || u.id || u.handle}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left hover:bg-paper"
                onClick={() => void openUser(u.user_id || u.id || u.handle)}
              >
                <span className="font-semibold">@{u.handle}</span> {u.display_name} · {u.role}
                {u.email ? ` · ${u.email}` : ""}
                {u.banned ? " · BANNED" : ""}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {detail?.user ? (
        <div className="rounded-xl border border-line bg-card p-4">
          <h4 className="font-semibold">Profile</h4>
          <dl className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-mute">Handle</dt>
              <dd>@{detail.user.handle}</dd>
            </div>
            <div>
              <dt className="text-mute">Name</dt>
              <dd>{detail.user.display_name}</dd>
            </div>
            <div>
              <dt className="text-mute">Role</dt>
              <dd>{detail.user.role}</dd>
            </div>
            <div>
              <dt className="text-mute">Email</dt>
              <dd>{detail.user.email || "—"}</dd>
            </div>
            <div>
              <dt className="text-mute">Phone</dt>
              <dd>{detail.user.phone || "—"}</dd>
            </div>
            <div>
              <dt className="text-mute">Account</dt>
              <dd>{detail.user.account_type || "—"}</dd>
            </div>
            <div>
              <dt className="text-mute">Banned</dt>
              <dd>{detail.user.banned ? `Yes — ${detail.user.ban_reason || ""}` : "No"}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-mute">Bio</dt>
              <dd>{detail.user.short_bio || "—"}</dd>
            </div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btnClass} onClick={() => void ban(true)} disabled={busy}>
              Ban / block
            </button>
            <button type="button" className={btnClass} onClick={() => void ban(false)} disabled={busy}>
              Unban
            </button>
            <button type="button" className={btnClass} onClick={() => void resendReset()} disabled={busy}>
              Resend password reset
            </button>
          </div>
        </div>
      ) : null}

      <div>
        <h3 className="font-serif text-xl">Directories</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {(
            [
              "authors",
              "employers",
              "editors",
              "subscribers",
              "feed_users",
              "staff",
              "banned",
              "all",
            ] as const
          ).map((a) => (
            <button key={a} type="button" className={btnClass} onClick={() => void loadAudience(a)}>
              {a}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-mute">Showing: {audience} ({directory.length})</p>
        <ul className="mt-2 max-h-40 overflow-auto rounded border border-line text-xs">
          {directory.map((u) => (
            <li key={u.user_id || u.id} className="border-b border-line px-2 py-1">
              <button type="button" className="text-claret underline" onClick={() => void openUser(u.user_id || u.id)}>
                @{u.handle}
              </button>{" "}
              {u.display_name} · {u.role}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-line bg-card p-4">
        <h3 className="font-serif text-xl">Message</h3>
        <p className="text-xs text-mute">
          Appears as your name · LedgerlinePress role with staff email — never your phone number.
          Mass sends ask for confirmation (authors, employers, everyone, etc.).
        </p>
        <input
          className={inputClass + " mt-2"}
          placeholder="Subject"
          value={msgSubject}
          onChange={(e) => setMsgSubject(e.target.value)}
        />
        <textarea
          className={areaClass + " mt-2"}
          rows={4}
          placeholder="Message body"
          value={msgBody}
          onChange={(e) => setMsgBody(e.target.value)}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className={btnClass}
            disabled={busy || !targetId || !msgBody}
            onClick={() => void sendMsg(true)}
          >
            Send to selected user
          </button>
          <select
            className={inputClass + " max-w-xs"}
            value={audience}
            onChange={(e) => {
              setAudience(e.target.value);
              setConfirmMass(false);
            }}
          >
            <option value="authors">Authors</option>
            <option value="employers">Employers</option>
            <option value="editors">Editors</option>
            <option value="subscribers">Subscribers</option>
            <option value="feed_users">Open feed users</option>
            <option value="staff">Staff</option>
            <option value="all">Everyone</option>
          </select>
          <button
            type="button"
            className={btnClass}
            disabled={busy || !msgBody}
            onClick={() => void sendMsg(false)}
          >
            {confirmMass ? "Confirm send to group" : "Send to group…"}
          </button>
        </div>
      </div>

      {note ? <p className="text-sm text-green-800 whitespace-pre-wrap">{note}</p> : null}
    </div>
  );
}
