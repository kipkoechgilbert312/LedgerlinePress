import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listHeartBridgeProfilesFn, likeHeartBridgeProfileFn } from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { ProfileAvatar } from "@/components/profile-avatar";
import { RequireAuthButton } from "@/components/require-auth-action";
import { ReportActivityButton } from "@/components/report-activity";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/heartbridge/partners")({
  component: FindPartnerPage,
});

type Profile = {
  userId: string;
  displayName: string;
  avatarUrl: string;
  avatarStyle: "full" | "half";
  age: number | null;
  gender: string;
  country: string;
  county: string;
  town: string;
  occupation: string;
  bio: string;
  intention: string;
  tags: string[];
  verified: boolean;
  featured: boolean;
};

function FindPartnerPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [q, setQ] = useState("");
  const [gender, setGender] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await listHeartBridgeProfilesFn({
        data: { q: q || undefined, gender: gender || undefined, limit: 36 },
      });
      setProfiles((res.profiles || []) as Profile[]);
    } catch {
      setProfiles([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gender]);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link to="/heartbridge/home" className="text-xs text-claret hover:underline">
              ← HeartBridge
            </Link>
            <h1 className="mt-1 font-serif text-3xl text-ink">Find a Partner</h1>
            <p className="mt-1 text-sm text-mute">
              Serious singles seeking commitment. Contact details stay private until you unlock.
            </p>
          </div>
          <Link to="/heartbridge/dashboard" className={btnClass + " bg-claret text-white"}>
            My profile
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: "", label: "All" },
            { id: "woman", label: "Women" },
            { id: "man", label: "Men" },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGender(g.id)}
              className={`rounded-full border px-3 py-1 text-xs ${
                gender === g.id ? "border-claret bg-claret/10 text-claret" : "border-line text-mute"
              }`}
            >
              {g.label}
            </button>
          ))}
          <form
            className="ml-auto flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void load();
            }}
          >
            <input
              className={inputClass}
              placeholder="Search town, name…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button type="submit" className={btnClass}>
              Search
            </button>
          </form>
        </div>

        {loading ? <p className="mt-8 text-sm text-mute">Loading profiles…</p> : null}
        {!loading && profiles.length === 0 ? (
          <p className="mt-12 text-center text-sm text-mute">
            No public profiles yet.{" "}
            <Link to="/heartbridge/dashboard" className="text-claret underline">
              Create yours
            </Link>
          </p>
        ) : null}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((p) => (
            <article
              key={p.userId}
              className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:border-claret/30"
            >
              <div className="aspect-[4/5] bg-sand">
                {p.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.avatarUrl}
                    alt=""
                    className="h-full w-full object-cover object-[center_15%]"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <ProfileAvatar name={p.displayName} size="xl" style="full" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-serif text-xl text-ink">
                    {p.displayName}
                    {p.age ? `, ${p.age}` : ""}
                  </h2>
                  {p.verified ? (
                    <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                      Verified
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-xs text-mute">
                  {[p.town, p.county, p.country].filter(Boolean).join(", ")}
                  {p.occupation ? ` · ${p.occupation}` : ""}
                </p>
                <p className="mt-2 line-clamp-3 text-sm text-ink/90">
                  {p.bio || "Member of HeartBridge."}
                </p>
                {p.tags.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {p.tags.slice(0, 4).map((t) => (
                      <span key={t} className="rounded-full bg-sand px-2 py-0.5 text-[10px] text-mute">
                        {t}
                      </span>
                    ))}
                    {p.intention ? (
                      <span className="rounded-full bg-claret/10 px-2 py-0.5 text-[10px] text-claret">
                        Seeking {p.intention}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                <div className="mt-2">
                  <ReportActivityButton targetType="profile" targetId={p.userId} label="Report profile" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <RequireAuthButton
                    className="rounded-xl border border-line py-2 text-center text-sm hover:border-claret"
                    onClick={async () => {
                      try {
                        await likeHeartBridgeProfileFn({ data: { userId: p.userId } });
                      } catch {
                        /* */
                      }
                    }}
                  >
                    ♥ Like Profile
                  </RequireAuthButton>
                  <Link
                    to="/heartbridge/profile/$userId"
                    params={{ userId: p.userId }}
                    className="rounded-xl border border-claret bg-claret/5 py-2 text-center text-sm text-claret"
                  >
                    View · Unlock
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SiteFrame>
  );
}
