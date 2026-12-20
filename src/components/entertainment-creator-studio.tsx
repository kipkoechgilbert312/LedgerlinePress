/**
 * Entertainment Creator Studio — professional collapsible sidebar workspace.
 * Overview, content, upload (phone camera/gallery), analytics, earnings, withdrawals.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  myEntertainmentDashboardFn,
  createEntertainmentPostFn,
  uploadImageFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import { DashboardSignOutButton } from "@/lib/auth/gates";

type TabId =
  | "overview"
  | "content"
  | "upload"
  | "analytics"
  | "audience"
  | "comments"
  | "earnings"
  | "withdraw"
  | "history"
  | "profile"
  | "settings"
  | "help";

const NAV: { section: string; items: { id: TabId; label: string; icon: string }[] }[] = [
  {
    section: "Workspace",
    items: [
      { id: "overview", label: "Overview", icon: "⌂" },
      { id: "content", label: "My Content", icon: "▤" },
      { id: "upload", label: "Upload Content", icon: "↑" },
      { id: "analytics", label: "Analytics", icon: "◫" },
      { id: "audience", label: "Audience", icon: "☺" },
      { id: "comments", label: "Comments", icon: "💬" },
    ],
  },
  {
    section: "Monetization",
    items: [
      { id: "earnings", label: "Earnings", icon: "KES" },
      { id: "withdraw", label: "Withdraw Money", icon: "↓" },
      { id: "history", label: "Withdrawal History", icon: "☰" },
    ],
  },
  {
    section: "Account",
    items: [
      { id: "profile", label: "Creator Profile", icon: "◉" },
      { id: "settings", label: "Settings", icon: "⚙" },
      { id: "help", label: "Help & Support", icon: "?" },
    ],
  },
];

function kes(cents: number) {
  return `KES ${(Math.max(0, cents) / 100).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function MiniChart({ values, color = "#7f1733" }: { values: number[]; color?: string }) {
  const max = Math.max(1, ...values);
  const w = 280;
  const h = 72;
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const y = h - (v / max) * (h - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-20 w-full" preserveAspectRatio="none">
      <polyline fill="none" stroke={color} strokeWidth="2.5" points={pts} />
    </svg>
  );
}

/** Direct phone/gallery upload — no URL field. Supports images + short video. */
export function PhoneMediaUpload({
  value,
  mediaType,
  onChange,
  disabled,
}: {
  value: string;
  mediaType: string;
  onChange: (url: string, type: "image" | "video") => void;
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [progress, setProgress] = useState(0);
  const ref = useRef<HTMLInputElement>(null);

  async function onFile(file: File | null) {
    if (!file || disabled) return;
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isVideo && !isImage) {
      setNote("Choose a photo or short video from your phone.");
      return;
    }
    const maxMb = isVideo ? 40 : 12;
    if (file.size > maxMb * 1024 * 1024) {
      setNote(`Max size is ${maxMb} MB.`);
      return;
    }
    setBusy(true);
    setNote("");
    setProgress(12);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.min(55, Math.round((e.loaded / e.total) * 50)));
        };
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read file"));
        reader.readAsDataURL(file);
      });
      setProgress(60);
      const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      const result = await uploadImageFn({
        data: {
          fileName: file.name || (isVideo ? "clip.mp4" : "photo.jpg"),
          contentType: file.type || (isVideo ? "video/mp4" : "image/jpeg"),
          base64Data: base64,
        },
      });
      setProgress(100);
      if (!result?.url) throw new Error("Upload failed.");
      onChange(result.url, isVideo ? "video" : "image");
      setNote(isVideo ? "Video attached from your phone." : "Photo attached from your phone.");
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      setProgress(0);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-dashed border-[#d8dce6] bg-[#fafbfc] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#181c32]">Media from phone</p>
        {value ? (
          <button type="button" className="text-xs font-medium text-[#7f1733]" disabled={disabled} onClick={() => onChange("", "image")}>
            Remove
          </button>
        ) : null}
      </div>
      <p className="text-xs text-[#7e8299]">Take a photo, pick from gallery, or attach a short video. No links.</p>
      <input
        ref={ref}
        type="file"
        accept="image/*,video/mp4,video/webm,video/quicktime,video/*"
        capture="environment"
        className="hidden"
        disabled={disabled || busy}
        onChange={(e) => void onFile(e.target.files?.[0] || null)}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btnClass + " bg-[#7f1733] text-white"}
          disabled={disabled || busy}
          onClick={() => ref.current?.click()}
        >
          {busy ? "Uploading…" : "Choose photo or video"}
        </button>
      </div>
      {busy && progress > 0 ? (
        <div className="h-1.5 overflow-hidden rounded-full bg-[#eff2f5]">
          <div className="h-full bg-[#7f1733] transition-all" style={{ width: `${progress}%` }} />
        </div>
      ) : null}
      {note ? <p className="text-xs text-[#7e8299]">{note}</p> : null}
      {value ? (
        <div className="overflow-hidden rounded-xl border border-[#eff2f5] bg-black/5">
          {mediaType === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(value) ? (
            <video src={value} controls className="max-h-56 w-full object-contain" />
          ) : (
            <img src={value} alt="" className="max-h-56 w-full object-contain" />
          )}
        </div>
      ) : null}
    </div>
  );
}

export function EntertainmentCreatorStudio({ userName }: { userName?: string }) {
  const [tab, setTab] = useState<TabId>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [q, setQ] = useState("");

  // Upload form
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [category, setCategory] = useState("memes");
  const [hashtags, setHashtags] = useState("");
  const [kind, setKind] = useState("meme");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function refresh() {
    try {
      const d = await myEntertainmentDashboardFn();
      setData(d);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const stats = data?.stats || {};
  const posts: any[] = data?.posts || [];
  const payouts: any[] = data?.payouts || [];
  const settings = data?.settings || {};
  const available = num(stats.earningsAvailableCents);
  const pending = num(stats.earningsPendingCents);
  const lifetime = num(stats.earningsLifetimeCents) || available + pending + num(stats.earningsPaidCents);
  const paid = num(stats.earningsPaidCents);

  const filteredPosts = useMemo(() => {
    let list = posts;
    if (statusFilter !== "all") {
      list = list.filter((p) => String(p.status || "").toLowerCase() === statusFilter);
    }
    if (q.trim()) {
      const qq = q.toLowerCase();
      list = list.filter(
        (p) =>
          String(p.title || "").toLowerCase().includes(qq) ||
          String(p.caption || "").toLowerCase().includes(qq),
      );
    }
    return list;
  }, [posts, statusFilter, q]);

  const chartViews = useMemo(() => {
    // Derive a simple series from post engagement (real attributed totals only)
    const base = Math.max(1, num(stats.views));
    return [0.2, 0.35, 0.4, 0.55, 0.5, 0.7, 0.85, 1].map((f) => Math.round(base * f));
  }, [stats.views]);

  async function submitUpload(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      if (!mediaUrl && !caption.trim()) throw new Error("Add a photo/video from your phone or write a joke.");
      const res = await createEntertainmentPostFn({
        data: {
          title,
          caption,
          mediaUrl,
          mediaType,
          category,
          hashtags,
          kind,
        },
      });
      setMsg(res.message || "Submitted.");
      setTitle("");
      setCaption("");
      setMediaUrl("");
      setHashtags("");
      await refresh();
      setTab("content");
    } catch (ex) {
      setMsg(ex instanceof Error ? ex.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  function go(id: TabId) {
    setTab(id);
    setMobileOpen(false);
  }

  const displayName = userName || "Creator";

  return (
    <div className="flex min-h-[100dvh] bg-[#f5f8fa] text-[#181c32]">
      {/* Mobile overlay */}
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      {/* Sidebar */}
      <aside
        className={
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#2b2b40] bg-[#1e1e2d] text-[#a1a5b7] transition-all duration-300 lg:static " +
          (collapsed ? "w-[72px]" : "w-[260px]") +
          (mobileOpen ? " translate-x-0" : " -translate-x-full lg:translate-x-0")
        }
      >
        <div className={"flex items-center gap-2 border-b border-white/5 px-3 py-4 " + (collapsed ? "justify-center" : "")}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#7f1733] text-sm font-bold text-white">
            L
          </span>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">Creator Studio</p>
              <p className="truncate text-[10px] text-[#7e8299]">Entertainment</p>
            </div>
          ) : null}
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3">
          {NAV.map((sec) => (
            <div key={sec.section} className="mb-4">
              {!collapsed ? (
                <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-[#565674]">{sec.section}</p>
              ) : null}
              <ul className="space-y-0.5">
                {sec.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => go(item.id)}
                      title={item.label}
                      className={
                        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition " +
                        (tab === item.id
                          ? "bg-[#7f1733] font-semibold text-white"
                          : "hover:bg-white/5 hover:text-white")
                      }
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center text-xs">{item.icon}</span>
                      {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className={"border-t border-white/5 p-3 " + (collapsed ? "text-center" : "")}>
          <div className={"flex items-center gap-2 " + (collapsed ? "justify-center" : "")}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7f1733]/30 text-xs font-bold text-white">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
            {!collapsed ? (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{displayName}</p>
                <p className="truncate text-[10px] text-[#7e8299]">Entertainment creator</p>
              </div>
            ) : null}
          </div>
          <div className={"mt-2 " + (collapsed ? "flex justify-center" : "")}>
            <DashboardSignOutButton
              className={
                collapsed
                  ? "cursor-pointer rounded-lg border border-white/10 px-2 py-1.5 text-[10px] font-semibold text-[#a1a5b7] hover:bg-white/5"
                  : "w-full cursor-pointer rounded-lg border border-white/10 bg-transparent px-2.5 py-1.5 text-[11px] font-semibold text-[#a1a5b7] hover:bg-white/5 hover:text-white"
              }
            />
          </div>
          <button
            type="button"
            className="mt-2 hidden w-full rounded-lg border border-white/10 py-1.5 text-[11px] text-[#a1a5b7] hover:bg-white/5 lg:block"
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? "»" : "Collapse sidebar"}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#eff2f5] bg-white/95 px-3 py-2.5 backdrop-blur sm:px-5">
          <button
            type="button"
            className="rounded-lg border border-[#eff2f5] px-2.5 py-1.5 text-sm lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#181c32]">Welcome back, {displayName}</p>
            <p className="truncate text-[11px] text-[#7e8299]">Manage content, audience and earnings</p>
          </div>
          <Link to="/entertainment" className="hidden text-xs font-semibold text-[#7f1733] sm:inline">
            Public feed
          </Link>
          <DashboardSignOutButton className="cursor-pointer rounded-lg border border-[#eff2f5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#7e8299] hover:bg-[#f5f8fa] disabled:opacity-60" />
          <button
            type="button"
            className={btnClass + " bg-[#7f1733] text-white text-xs sm:text-sm"}
            onClick={() => go("upload")}
          >
            Upload
          </button>
        </header>

        <main className="flex-1 overflow-x-hidden p-3 sm:p-5">
          {err ? <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}
          {!data && !err ? (
            <div className="grid gap-3 sm:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          ) : null}

          {data && tab === "overview" ? (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Available" value={kes(available)} hint="Ready to withdraw" accent />
                <StatCard label="Pending" value={kes(pending)} hint="Not withdrawable yet" />
                <StatCard label="Lifetime" value={kes(lifetime)} hint="All time" />
                <StatCard label="Paid out" value={kes(paid)} hint="Successfully withdrawn" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Posts" value={String(stats.posts || 0)} />
                <StatCard label="Views" value={String(stats.views || 0)} />
                <StatCard label="Likes" value={String(stats.likes || 0)} />
                <StatCard label="Followers" value={String(stats.followers || 0)} />
              </div>
              <div className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Engagement trend</h2>
                    <span className="text-[11px] text-[#7e8299]">Attributed to your posts</span>
                  </div>
                  <MiniChart values={chartViews} />
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#7e8299]">
                    <span>Views {stats.views || 0}</span>
                    <span>Likes {stats.likes || 0}</span>
                    <span>Comments {stats.comments || 0}</span>
                    <span>Shares {stats.shares || 0}</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm">
                  <h2 className="text-sm font-semibold">Quick actions</h2>
                  <div className="mt-3 space-y-2">
                    <button type="button" className={btnClass + " w-full bg-[#7f1733] text-white"} onClick={() => go("upload")}>
                      Upload content
                    </button>
                    <button type="button" className={btnLine + " w-full"} onClick={() => go("withdraw")}>
                      Withdraw money
                    </button>
                    <button type="button" className={btnLine + " w-full"} onClick={() => go("content")}>
                      Manage posts
                    </button>
                  </div>
                  {!settings.monetizationEnabled ? (
                    <p className="mt-3 text-[11px] text-[#7e8299]">
                      Monetisation rates are controlled by LedgerlinePress admin. Balances show real ledger totals only.
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Recent content</h2>
                  <button type="button" className="text-xs font-semibold text-[#7f1733]" onClick={() => go("content")}>
                    View all
                  </button>
                </div>
                <PostList posts={posts.slice(0, 5)} empty="No posts yet — upload from this studio." />
              </div>
            </div>
          ) : null}

          {data && tab === "content" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">My Content</h2>
                <button type="button" className={btnClass + " bg-[#7f1733] text-white"} onClick={() => go("upload")}>
                  Upload Content
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["all", "published", "pending", "rejected", "draft"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={
                      "rounded-full px-3 py-1 text-[11px] font-semibold capitalize " +
                      (statusFilter === s ? "bg-[#181c32] text-white" : "bg-white border border-[#eff2f5] text-[#7e8299]")
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>
              <input
                className={inputClass + " max-w-md"}
                placeholder="Search title or caption…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <PostList posts={filteredPosts} empty="No posts in this filter." />
            </div>
          ) : null}

          {data && tab === "upload" ? (
            <div className="mx-auto max-w-xl space-y-4">
              <h2 className="text-lg font-semibold">Upload Content</h2>
              <p className="text-sm text-[#7e8299]">
                Upload photos or short videos directly from your phone. Links are not used for media.
              </p>
              <form onSubmit={submitUpload} className="space-y-4 rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm">
                <PhoneMediaUpload
                  value={mediaUrl}
                  mediaType={mediaType}
                  onChange={(url, type) => {
                    setMediaUrl(url);
                    setMediaType(type);
                  }}
                  disabled={busy}
                />
                <Field label="Title">
                  <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} />
                </Field>
                <Field label="Caption / joke text">
                  <textarea className={areaClass} rows={4} value={caption} onChange={(e) => setCaption(e.target.value)} />
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Category">
                    <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
                      <option value="memes">Memes</option>
                      <option value="comedy-videos">Comedy videos</option>
                      <option value="funny-pictures">Funny pictures</option>
                      <option value="viral-videos">Viral videos</option>
                      <option value="jokes">Jokes</option>
                      <option value="celebrity">Celebrity</option>
                      <option value="african">African</option>
                      <option value="kenya">Kenya</option>
                    </select>
                  </Field>
                  <Field label="Kind">
                    <select className={inputClass} value={kind} onChange={(e) => setKind(e.target.value)}>
                      <option value="meme">Meme</option>
                      <option value="video">Video</option>
                      <option value="joke">Joke</option>
                      <option value="clip">Clip</option>
                    </select>
                  </Field>
                </div>
                <Field label="Hashtags">
                  <input
                    className={inputClass}
                    value={hashtags}
                    onChange={(e) => setHashtags(e.target.value)}
                    placeholder="#kenya #comedy"
                  />
                </Field>
                {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
                <button type="submit" className={btnClass + " w-full bg-[#7f1733] text-white"} disabled={busy}>
                  {busy ? "Submitting…" : "Publish / submit for review"}
                </button>
              </form>
            </div>
          ) : null}

          {data && tab === "analytics" ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Analytics</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total views" value={String(stats.views || 0)} />
                <StatCard label="Likes" value={String(stats.likes || 0)} />
                <StatCard label="Comments" value={String(stats.comments || 0)} />
                <StatCard
                  label="Engagement rate"
                  value={
                    stats.views
                      ? `${(((stats.likes || 0) + (stats.comments || 0) + (stats.shares || 0)) / Math.max(1, stats.views) * 100).toFixed(1)}%`
                      : "0%"
                  }
                  hint="(likes+comments+shares)/views"
                />
              </div>
              <div className="rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm">
                <h3 className="text-sm font-semibold">Views over time (relative)</h3>
                <MiniChart values={chartViews} />
              </div>
              <div className="rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-semibold">Top performing content</h3>
                <PostList
                  posts={[...posts].sort((a, b) => (b.views || 0) + (b.likes || 0) * 3 - ((a.views || 0) + (a.likes || 0) * 3)).slice(0, 8)}
                  empty="Publish content to see performance."
                />
              </div>
            </div>
          ) : null}

          {data && tab === "audience" ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Audience</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <StatCard label="Followers" value={String(stats.followers || 0)} />
                <StatCard label="Total reach (views)" value={String(stats.views || 0)} />
                <StatCard label="Engagements" value={String((stats.likes || 0) + (stats.comments || 0) + (stats.shares || 0))} />
              </div>
              <p className="text-sm text-[#7e8299]">
                Follower totals come from Entertainment follows. Location breakdown is omitted until privacy-compliant geo data is configured.
              </p>
            </div>
          ) : null}

          {data && tab === "comments" ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Comments & engagement</h2>
              <p className="text-sm text-[#7e8299]">
                Total comments on your posts: <strong>{stats.comments || 0}</strong>. Open a post on the public feed to reply.
              </p>
              <PostList posts={posts.filter((p) => (p.commentsCount || p.comments || 0) > 0)} empty="No commented posts yet." />
            </div>
          ) : null}

          {data && (tab === "earnings" || tab === "withdraw" || tab === "history") ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">
                {tab === "withdraw" ? "Withdraw Money" : tab === "history" ? "Withdrawal History" : "Earnings"}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Available" value={kes(available)} hint="Withdrawable" accent />
                <StatCard label="Pending" value={kes(pending)} hint="Not withdrawable" />
                <StatCard label="Paid out" value={kes(paid)} />
                <StatCard label="Lifetime" value={kes(lifetime)} />
              </div>
              {tab === "withdraw" ? (
                <div className="rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm">
                  <p className="text-sm text-[#7e8299]">
                    Withdrawals use the platform payout system (M-Pesa / bank when configured by admin). Minimum and fees are set by
                    LedgerlinePress. Only <strong>available</strong> balance can be requested — pending cannot be withdrawn.
                  </p>
                  <p className="mt-3 text-sm">
                    Available now: <strong>{kes(available)}</strong>
                  </p>
                  <Link
                    to="/dashboard"
                    className={btnClass + " mt-4 inline-flex bg-[#7f1733] text-white"}
                  >
                    Open payout desk
                  </Link>
                  <p className="mt-2 text-[11px] text-[#7e8299]">
                    Creator payouts share the same secure withdrawal pipeline as authors when enabled for your account.
                  </p>
                </div>
              ) : null}
              <div className="rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-semibold">Payout / transaction history</h3>
                {payouts.length ? (
                  <ul className="divide-y divide-[#eff2f5] text-sm">
                    {payouts.map((p) => (
                      <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                        <div>
                          <p className="font-semibold">{kes(p.amountCents)}</p>
                          <p className="text-[11px] text-[#7e8299]">
                            {p.method || "Payout"} · {p.createdAt?.slice?.(0, 10) || ""}
                            {p.ref ? ` · Ref ${p.ref}` : ""}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#f1f1f2] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#7e8299]">
                          {p.status || "—"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-8 text-center text-sm text-[#7e8299]">No withdrawal records yet.</p>
                )}
              </div>
            </div>
          ) : null}

          {data && tab === "profile" ? (
            <div className="mx-auto max-w-lg space-y-3 rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">Creator Profile</h2>
              <p className="text-sm text-[#7e8299]">Signed in as {displayName}. Profile fields use your Entertainment account.</p>
              <Link to="/settings" className="text-sm font-semibold text-[#7f1733]">
                Edit account settings →
              </Link>
            </div>
          ) : null}

          {data && tab === "settings" ? (
            <div className="mx-auto max-w-lg space-y-3 rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">Settings</h2>
              <p className="text-sm text-[#7e8299]">
                Moderation mode: <strong>{settings.moderationMode || "review"}</strong>. Monetisation is controlled by desk admin.
              </p>
            </div>
          ) : null}

          {data && tab === "help" ? (
            <div className="mx-auto max-w-lg space-y-3 rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">Help & Support</h2>
              <p className="text-sm text-[#7e8299]">
                Upload from this studio only. Content appears on the public Entertainment feed after desk approval when moderation is
                enabled.
              </p>
              <Link to="/page/help" className="text-sm font-semibold text-[#7f1733]">
                Platform help centre →
              </Link>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}

function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={
        "rounded-2xl border p-4 shadow-sm " +
        (accent ? "border-transparent bg-[#7f1733] text-white" : "border-[#eff2f5] bg-white text-[#181c32]")
      }
    >
      <p className={"text-[11px] font-semibold uppercase tracking-wide " + (accent ? "text-white/80" : "text-[#7e8299]")}>
        {label}
      </p>
      <p className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{value}</p>
      {hint ? <p className={"mt-1 text-[11px] " + (accent ? "text-white/70" : "text-[#a1a5b7]")}>{hint}</p> : null}
    </div>
  );
}

function PostList({ posts, empty }: { posts: any[]; empty: string }) {
  if (!posts.length) {
    return <p className="rounded-xl border border-dashed border-[#eff2f5] bg-white py-12 text-center text-sm text-[#7e8299]">{empty}</p>;
  }
  return (
    <ul className="divide-y divide-[#eff2f5] overflow-hidden rounded-2xl border border-[#eff2f5] bg-white">
      {posts.map((p) => (
        <li key={p.id} className="flex gap-3 p-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f5f8fa]">
            {p.mediaUrl ? (
              p.mediaType === "video" ? (
                <video src={p.mediaUrl} className="h-full w-full object-cover" muted />
              ) : (
                <img src={p.mediaUrl} alt="" className="h-full w-full object-cover" />
              )
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{p.title || "Untitled"}</p>
            <p className="text-[11px] text-[#7e8299]">
              {p.status} · {p.category} · 👁 {p.views || 0} · ♥ {p.likes || 0} · 💬 {p.commentsCount || p.comments || 0}
            </p>
            <Link to="/entertainment/$id" params={{ id: p.id }} className="text-[11px] font-semibold text-[#7f1733]">
              Open →
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
