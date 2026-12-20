import { useEffect, useState } from "react";
import {
  getPaymentGatesFn,
  adminSetGlobalPaymentGatesFn,
  adminSetUserPaymentGatesFn,
  listModerationRulesFn,
  adminSaveModerationRuleFn,
  adminSetUgcVerificationFn,
  adminAddBlockedTermFn,
  adminListVerificationQueueFn,
  adminResolveVerificationFn,
  adminSetDefaultPublishAsFn,
  searchUsersFn,
} from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export function AdminPaymentsModerationPanel() {
  const [gates, setGates] = useState<any>(null);
  const [rules, setRules] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [userId, setUserId] = useState("");
  const [term, setTerm] = useState("");
  const [publishAs, setPublishAs] = useState("ledgerlinepress");
  const [authorQ, setAuthorQ] = useState("");
  const [authors, setAuthors] = useState<any[]>([]);
  const [note, setNote] = useState("");

  function reload() {
    void getPaymentGatesFn({ data: {} }).then(setGates).catch(() => null);
    void listModerationRulesFn().then((r) => setRules(r.rules || [])).catch(() => null);
    void adminListVerificationQueueFn()
      .then((r) => setQueue(r.items || []))
      .catch(() => null);
  }
  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="space-y-10">
      <section>
        <h3 className="font-serif text-2xl">Payments · deposits · withdrawals</h3>
        <p className="text-sm text-mute">
          Disable all at once, or override per person. Per-user null inherits the global setting.
        </p>
        {gates ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={btnClass}
              onClick={() =>
                void adminSetGlobalPaymentGatesFn({
                  data: { paymentsEnabled: !gates.global.payments },
                }).then(reload)
              }
            >
              Site payments: {gates.global.payments ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              className={btnClass}
              onClick={() =>
                void adminSetGlobalPaymentGatesFn({
                  data: { depositsEnabled: !gates.global.deposits },
                }).then(reload)
              }
            >
              Deposits: {gates.global.deposits ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              className={btnClass}
              onClick={() =>
                void adminSetGlobalPaymentGatesFn({
                  data: { withdrawalsEnabled: !gates.global.withdrawals },
                }).then(reload)
              }
            >
              Withdrawals: {gates.global.withdrawals ? "ON" : "OFF"}
            </button>
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <input
            className={inputClass + " max-w-xs"}
            placeholder="User id for personal override"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void adminSetUserPaymentGatesFn({
                data: { userId, paymentsEnabled: false, withdrawalsEnabled: false },
              }).then(() => setNote("User payments/withdrawals disabled."))
            }
          >
            Disable payments for user
          </button>
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void adminSetUserPaymentGatesFn({
                data: {
                  userId,
                  paymentsEnabled: true,
                  depositsEnabled: true,
                  withdrawalsEnabled: true,
                },
              }).then(() => setNote("User payment gates enabled."))
            }
          >
            Enable all for user
          </button>
        </div>
      </section>

      <section>
        <h3 className="font-serif text-2xl">Publish as</h3>
        <p className="text-sm text-mute">
          Admin/staff posts can show as <strong>LedgerlinePress</strong> or as a selected person.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className={btnClass}
            onClick={() => {
              setPublishAs("ledgerlinepress");
              void adminSetDefaultPublishAsFn({ data: { defaultPublishAs: "ledgerlinepress" } });
            }}
          >
            Default: LedgerlinePress
          </button>
          <input
            className={inputClass + " max-w-xs"}
            placeholder="Search user to publish as…"
            value={authorQ}
            onChange={(e) => setAuthorQ(e.target.value)}
          />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void searchUsersFn({ data: { q: authorQ } }).then((r) => setAuthors(r.users || []))
            }
          >
            Find
          </button>
        </div>
        <ul className="mt-2 text-sm">
          {authors.map((u) => (
            <li key={u.user_id || u.id}>
              <button
                type="button"
                className="text-claret underline"
                onClick={() => {
                  const id = u.user_id || u.id;
                  setPublishAs(`user:${id}`);
                  void adminSetDefaultPublishAsFn({ data: { defaultPublishAs: `user:${id}` } });
                  setNote(`Default publish-as set to @${u.handle}`);
                }}
              >
                @{u.handle} — {u.display_name}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-xs text-mute">Current default: {publishAs}</p>
      </section>

      <section>
        <h3 className="font-serif text-2xl">User content verification</h3>
        <p className="text-sm text-mute">
          When enabled, classifieds and other user posts go through verification (or auto-approve if
          set). Staff/LedgerlinePress posts can publish immediately.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className={btnClass}
            onClick={() => void adminSetUgcVerificationFn({ data: { enabled: true } }).then(reload)}
          >
            Verification ON
          </button>
          <button
            type="button"
            className={btnClass}
            onClick={() => void adminSetUgcVerificationFn({ data: { enabled: false } }).then(reload)}
          >
            Verification OFF
          </button>
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void adminSetUgcVerificationFn({ data: { autoApprove: true } }).then(reload)
            }
          >
            Auto-approve safe posts
          </button>
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void adminSetUgcVerificationFn({ data: { autoApprove: false } }).then(reload)
            }
          >
            Manual review only
          </button>
        </div>
        <h4 className="mt-4 font-semibold">Pending queue ({queue.length})</h4>
        <ul className="mt-2 max-h-56 space-y-2 overflow-auto text-sm">
          {queue.map((item) => (
            <li key={item.id} className="rounded border border-line p-2">
              <p className="font-semibold">
                {item.content_type}: {item.title || item.content_id}
              </p>
              <p className="text-xs text-mute">{item.body_preview}</p>
              <div className="mt-1 flex gap-2">
                <button
                  type="button"
                  className={btnClass}
                  onClick={() =>
                    void adminResolveVerificationFn({
                      data: { id: item.id, status: "approved" },
                    }).then(reload)
                  }
                >
                  Approve
                </button>
                <button
                  type="button"
                  className={btnClass}
                  onClick={() =>
                    void adminResolveVerificationFn({
                      data: { id: item.id, status: "rejected" },
                    }).then(reload)
                  }
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
          {!queue.length ? <li className="text-mute">Queue empty.</li> : null}
        </ul>
      </section>

      <section>
        <h3 className="font-serif text-2xl">House rules</h3>
        <p className="text-sm text-mute">
          Set what is blocked vs reviewed. Example: full nudity blocked; partial/suggestive can be
          set to review or allow.
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          {rules.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-2 rounded border border-line p-2">
              <span className="font-semibold">{r.title}</span>
              <span className="text-mute">({r.rule_key})</span>
              <select
                className={inputClass + " max-w-[8rem]"}
                defaultValue={r.severity}
                onChange={(e) =>
                  void adminSaveModerationRuleFn({
                    data: {
                      id: r.id,
                      ruleKey: r.rule_key,
                      title: r.title,
                      description: r.description,
                      severity: e.target.value,
                      enabled: r.enabled,
                    },
                  }).then(() => setNote(`Updated ${r.rule_key}`))
                }
              >
                <option value="block">Block</option>
                <option value="review">Review</option>
                <option value="allow">Allow</option>
              </select>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            className={inputClass + " max-w-xs"}
            placeholder="Add blocked term"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void adminAddBlockedTermFn({ data: { term, severity: "block" } }).then(() => {
                setTerm("");
                setNote("Term added.");
              })
            }
          >
            Add blocked term
          </button>
        </div>
      </section>

      {note ? <p className="text-sm text-green-800">{note}</p> : null}
    </div>
  );
}
