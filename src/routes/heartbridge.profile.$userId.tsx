import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  getHeartBridgeProfileFn,
  likeHeartBridgeProfileFn,
  recordContactUnlockFn,
} from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { RequireAuthButton } from "@/components/require-auth-action";
import { ReportActivityButton } from "@/components/report-activity";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/heartbridge/profile/$userId")({
  component: ProfileDetailPage,
});

function ProfileDetailPage() {
  const { userId } = Route.useParams();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    try {
      const res = await getHeartBridgeProfileFn({ data: { userId } });
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Not found");
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  if (error) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-amber-800">{error}</div>
      </SiteFrame>
    );
  }
  if (!data) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-mute">Loading…</div>
      </SiteFrame>
    );
  }

  const p = data.profile;
  const price = ((data.unlockPriceCents || 10000) / 100).toFixed(0);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-lg px-4 py-8">
        <Link to="/heartbridge/partners" className="text-xs text-claret hover:underline">
          ← Find a Partner
        </Link>

        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <div className="aspect-[4/5] bg-sand">
            {p.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.avatarUrl}
                alt=""
                className="h-full w-full object-cover object-[center_15%]"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-4xl text-mute">
                {(p.displayName || "?")[0]}
              </div>
            )}
          </div>
          <div className="p-5">
            <div className="flex items-start justify-between">
              <h1 className="font-serif text-2xl">
                {p.displayName}
                {p.age ? `, ${p.age}` : ""}
              </h1>
              {p.verified ? (
                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                  Verified
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-mute">
              {[p.town, p.county, p.country].filter(Boolean).join(", ")}
              {p.occupation ? ` · ${p.occupation}` : ""}
            </p>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">{p.bio}</p>
            {p.lookingFor ? (
              <div className="mt-3 rounded-xl bg-sand/50 p-3 text-sm">
                <p className="text-xs font-semibold text-mute">Looking for</p>
                <p className="mt-1">{p.lookingFor}</p>
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-1">
              {p.education ? (
                <span className="rounded-full bg-sand px-2 py-0.5 text-[11px]">{p.education}</span>
              ) : null}
              {p.occupation ? (
                <span className="rounded-full bg-sand px-2 py-0.5 text-[11px]">{p.occupation}</span>
              ) : null}
              {p.intention ? (
                <span className="rounded-full bg-claret/10 px-2 py-0.5 text-[11px] text-claret">
                  Seeking {p.intention}
                </span>
              ) : null}
              {(p.tags || []).map((t: string) => (
                <span key={t} className="rounded-full bg-sand px-2 py-0.5 text-[11px]">
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <RequireAuthButton
                className="rounded-xl border border-line py-3 text-sm"
                onClick={async () => {
                  try {
                    await likeHeartBridgeProfileFn({ data: { userId: p.userId } });
                    setMsg("Liked");
                  } catch (e) {
                    setMsg(e instanceof Error ? e.message : "Sign in to like");
                  }
                }}
              >
                ♥ Like Profile
              </RequireAuthButton>
              {data.contactUnlocked && data.contact ? (
                <div className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-900">
                  {data.contact.phone ? <p>Phone: {data.contact.phone}</p> : null}
                  {data.contact.email ? <p>Email: {data.contact.email}</p> : null}
                </div>
              ) : (
                <RequireAuthButton
                  className={btnClass + " bg-claret text-white py-3"}
                  onClick={async () => {
                    try {
                      // Wire to real STK/Paystack in production; entitlement only after paid row
                      const res = await recordContactUnlockFn({
                        data: {
                          profileUserId: p.userId,
                          amountCents: data.unlockPriceCents,
                          method: "platform",
                        },
                      });
                      setMsg("Contact unlocked.");
                      setData((d: any) => ({
                        ...d,
                        contactUnlocked: true,
                        contact: res.contact,
                      }));
                    } catch (e) {
                      setMsg(e instanceof Error ? e.message : "Payment required");
                    }
                  }}
                >
                  🔒 Unlock Contact · {price} KES
                </RequireAuthButton>
              )}
            </div>
            {msg ? <p className="mt-2 text-sm text-teal-800">{msg}</p> : null}
            <ReportActivityButton
              targetType="profile"
              targetId={p.userId}
              label="Report suspicious activity"
              className="mt-3"
            />
            <p className="mt-3 text-[11px] text-mute">
              Contact details are never sent to your browser until LedgerlinePress confirms payment.
              Profile owners choose what may be unlocked.
            </p>
          </div>
        </div>
      </div>
    </SiteFrame>
  );
}
