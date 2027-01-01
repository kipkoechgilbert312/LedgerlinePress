/**
 * Admin desk panels for Varient parity features.
 * Mount inside desk-app under tabs: Quizzes, Events, Galleries, Widgets, Nav, Import, AI, Authors, Badges, Blacklist.
 */
import { useEffect, useState } from "react";
import {
  listQuizzesFn,
  saveQuizFn,
  listEventsFn,
  saveEventFn,
  listGalleriesFn,
  saveGalleryFn,
  listWidgetsFn,
  saveWidgetFn,
  deleteWidgetFn,
  listNavFn,
  saveNavFn,
  bulkImportFn,
  aiDraftFn,
  listAuthorAppsFn,
  reviewAuthorAppFn,
  listBlacklistFn,
  addBlacklistFn,
  listBadgesFn,
  saveBadgeFn,
  removeMagazineFn,
  type Quiz,
  type EventItem,
  type Gallery,
  type SiteWidget,
  type NavItem,
} from "@/lib/news/varient-parity";

type Tab =
  | "quizzes"
  | "events"
  | "galleries"
  | "widgets"
  | "nav"
  | "import"
  | "ai"
  | "authors"
  | "badges"
  | "blacklist";

export function DeskVarientPanel({ initialTab = "quizzes" }: { initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const tabs: { id: Tab; label: string }[] = [
    { id: "quizzes", label: "Quizzes" },
    { id: "events", label: "Events" },
    { id: "galleries", label: "Galleries" },
    { id: "widgets", label: "Widgets" },
    { id: "nav", label: "Navigation" },
    { id: "import", label: "Bulk import" },
    { id: "ai", label: "AI writer" },
    { id: "authors", label: "Author apps" },
    { id: "badges", label: "Badges" },
    { id: "blacklist", label: "Email block" },
  ];

  const hints: Record<Tab, [string, string]> = {
    quizzes: ["❓", "Shown on the homepage"], events: ["📅", "Shown on the homepage"], galleries: ["🖼️", "Shown on the homepage"],
    widgets: ["🧩", "Blocks for the homepage"], nav: ["🔗", "Homepage quick links"], import: ["📥", "Creates drafts"],
    ai: ["✨", "Drafting help"], authors: ["✍️", "Review writers"], badges: ["🏅", "Shown on the homepage"], blacklist: ["⛔", "Blocks sign-up"],
  };

  return (
    <div className="ll-desk space-y-5">
      <div className="ll-masthead flex items-center justify-between gap-3 rounded-2xl">
        <div><h2 className="font-serif text-2xl">Magazine studio</h2><p>Publish extras and manage what readers see.</p></div>
        <a href="/" target="_blank" rel="noreferrer" className="shrink-0 rounded-xl border border-white/30 px-3 py-2 text-sm font-semibold">View homepage</a>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {tabs.map((t) => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)} className="ll-tile">
            <span aria-hidden="true">{hints[t.id][0]}</span>
            <strong>{t.label}</strong>
            <small>{hints[t.id][1]}</small>
          </button>
        ))}
      </div>
      {tab === "quizzes" && <QuizzesPanel />}
      {tab === "events" && <EventsPanel />}
      {tab === "galleries" && <GalleriesPanel />}
      {tab === "widgets" && <WidgetsPanel />}
      {tab === "nav" && <NavPanel />}
      {tab === "import" && <ImportPanel />}
      {tab === "ai" && <AiPanel />}
      {tab === "authors" && <AuthorsPanel />}
      {tab === "badges" && <BadgesPanel />}
      {tab === "blacklist" && <BlacklistPanel />}
    </div>
  );
}

function QuizzesPanel() {
  const [list, setList] = useState<Quiz[]>([]);
  const [title, setTitle] = useState("");
  const [qText, setQText] = useState("");
  const [opts, setOpts] = useState("");
  const [correct, setCorrect] = useState(0);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    listQuizzesFn({ data: false }).then(setList).catch(() => setList([]));
  }, []);

  async function create() {
    const answers = opts.split("\n").map((x) => x.trim()).filter(Boolean);
    if (!qText.trim() || answers.length < 2) return setMsg("Enter a question and at least two answers.");
    const options = answers.map((label, i) => ({
      id: `o${i}`,
      label: label.trim(),
      correct: i === correct,
    }));
    const questions = [
      {
        id: "q1",
        text: qText || "Sample question?",
        options,
        explanation: "",
      },
    ];
    const res = await saveQuizFn({
      data: {
        title: title || "Untitled quiz",
        description: "",
        quizType: "trivia",
        questions,
        results: [
          { id: "r1", title: "Great!", description: "You know your stuff.", minScore: 70, maxScore: 100 },
          { id: "r2", title: "Keep learning", description: "Try again.", minScore: 0, maxScore: 69 },
        ],
        status: "published",
      },
    });
    setMsg(res.ok ? `Saved · /quiz/${res.slug}` : res.error || "Failed");
    if (res.ok) listQuizzesFn({ data: false }).then(setList);
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">Quizzes</h3>
      <div className="grid gap-2 rounded border border-line p-3 sm:grid-cols-2">
        <input
          placeholder="Quiz title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <input
          placeholder="Question"
          value={qText}
          onChange={(e) => setQText(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <textarea placeholder="Answers, one per line" rows={4} value={opts} onChange={(e) => { setOpts(e.target.value); setCorrect(0); }} className="sm:col-span-2" />
        <label className="text-sm font-semibold sm:col-span-2">
          Correct answer
          <select value={correct} onChange={(e) => setCorrect(Number(e.target.value))}>
            {opts.split("\n").map((x) => x.trim()).filter(Boolean).map((x, i) => <option key={i} value={i}>{x}</option>)}
          </select>
        </label>
        <button type="button" onClick={create} className="rounded bg-claret px-3 py-1.5 text-sm text-white">
          Create trivia quiz
        </button>
      </div>
      {msg ? <p className="text-xs text-mute">{msg}</p> : null}
      <ul className="space-y-1 text-sm">
        {list.map((q) => (
          <li key={q.id} className="flex justify-between border-b border-line py-1">
            <span>
              {q.title} <span className="text-mute">({q.quizType})</span>
            </span>
            <span className="flex gap-3"><a href={`/quiz/${q.slug}`} className="text-claret underline" target="_blank" rel="noreferrer">
              Open
            </a><Remove kind="quiz" id={q.id} done={() => void listQuizzesFn({ data: false }).then(setList)} /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EventsPanel() {
  const [list, setList] = useState<EventItem[]>([]);
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [location, setLocation] = useState("");
  const [reg, setReg] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    listEventsFn({ data: false }).then(setList).catch(() => setList([]));
  }, []);

  async function create() {
    const res = await saveEventFn({
      data: {
        title: title || "Untitled event",
        startsAt: startsAt ? `${startsAt}:00+03:00` : new Date().toISOString(),
        locationName: location,
        registrationUrl: reg,
        status: "published",
        description: "",
        body: "",
      },
    });
    setMsg(res.ok ? `Saved · /event/${res.slug}` : res.error || "Failed");
    if (res.ok) listEventsFn({ data: false }).then(setList);
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">Events</h3>
      <div className="grid gap-2 rounded border border-line p-3 sm:grid-cols-2">
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <input
          type="datetime-local"
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <input
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <input
          placeholder="Registration URL"
          value={reg}
          onChange={(e) => setReg(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <button type="button" onClick={create} className="rounded bg-claret px-3 py-1.5 text-sm text-white">
          Publish event
        </button>
      </div>
      {msg ? <p className="text-xs text-mute">{msg}</p> : null}
      <ul className="space-y-1 text-sm">
        {list.map((e) => (
          <li key={e.id} className="flex justify-between border-b border-line py-1">
            <span>{e.title}</span>
            <span className="flex gap-3"><a href={`/event/${e.slug}`} className="text-claret underline" target="_blank" rel="noreferrer">
              Open
            </a><Remove kind="event" id={e.id} done={() => void listEventsFn({ data: false }).then(setList)} /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GalleriesPanel() {
  const [list, setList] = useState<Gallery[]>([]);
  const [title, setTitle] = useState("");
  const [urls, setUrls] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    listGalleriesFn({ data: false }).then(setList).catch(() => setList([]));
  }, []);

  async function create() {
    const items = urls
      .split(/\n/)
      .map((u) => u.trim())
      .filter(Boolean)
      .map((imageUrl, i) => ({ imageUrl, caption: "", sortOrder: i }));
    const res = await saveGalleryFn({
      data: {
        title: title || "Album",
        status: "published",
        coverImage: items[0]?.imageUrl || "",
        items,
      },
    });
    setMsg(res.ok ? `Saved · /gallery/${res.slug}` : res.error || "Failed");
    if (res.ok) listGalleriesFn({ data: false }).then(setList);
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">Galleries</h3>
      <div className="space-y-2 rounded border border-line p-3">
        <input
          placeholder="Album title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <textarea
          placeholder="Image URLs (one per line)"
          rows={4}
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
          className="w-full rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <button type="button" onClick={create} className="rounded bg-claret px-3 py-1.5 text-sm text-white">
          Publish gallery
        </button>
      </div>
      {msg ? <p className="text-xs text-mute">{msg}</p> : null}
      <ul className="space-y-1 text-sm">
        {list.map((g) => (
          <li key={g.id} className="flex justify-between border-b border-line py-1">
            <span>{g.title}</span>
            <span className="flex gap-3"><a href={`/gallery/${g.slug}`} className="text-claret underline" target="_blank" rel="noreferrer">
              Open
            </a><Remove kind="gallery" id={g.id} done={() => void listGalleriesFn({ data: false }).then(setList)} /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WidgetsPanel() {
  const [list, setList] = useState<SiteWidget[]>([]);
  const [title, setTitle] = useState("");
  const [html, setHtml] = useState("");
  const [placement, setPlacement] = useState("home_top");

  useEffect(() => {
    listWidgetsFn({ data: "" }).then(setList).catch(() => setList([]));
  }, []);

  async function create() {
    const res = await saveWidgetFn({
      data: { title, htmlContent: html, widgetType: "html", placement, active: true },
    });
    if (!res.ok) return window.alert(res.error || "Could not save.");
    listWidgetsFn({ data: "" }).then(setList);
    setTitle("");
    setHtml("");
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">Custom widgets</h3>
      <div className="space-y-2 rounded border border-line p-3">
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <select
          value={placement}
          onChange={(e) => setPlacement(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        >
          <option value="home_top">Home top</option>
          <option value="home_bottom">Home lower section</option>
        </select>
        <textarea
          placeholder="HTML content"
          rows={4}
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          className="w-full rounded border border-line bg-bg px-2 py-1.5 font-mono text-xs"
        />
        <button type="button" onClick={create} className="rounded bg-claret px-3 py-1.5 text-sm text-white">
          Add widget
        </button>
      </div>
      <ul className="space-y-1 text-sm">
        {list.map((w) => (
          <li key={w.id} className="flex items-center justify-between border-b border-line py-1">
            <span>
              {w.title || w.widgetType} · {w.placement}
            </span>
            <button
              type="button"
              className="text-xs text-red-600"
              onClick={async () => {
                await deleteWidgetFn({ data: w.id });
                listWidgetsFn({ data: "" }).then(setList);
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NavPanel() {
  const [list, setList] = useState<NavItem[]>([]);
  const [label, setLabel] = useState("");
  const [href, setHref] = useState("");

  useEffect(() => {
    listNavFn().then(setList).catch(() => setList([]));
  }, []);

  async function add() {
    const res = await saveNavFn({ data: { label, href, sortOrder: list.length, active: true } });
    if (!res.ok) return window.alert(res.error || "Could not save.");
    listNavFn().then(setList);
    setLabel("");
    setHref("");
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">Navigation builder</h3>
      <div className="flex flex-wrap gap-2">
        <input
          placeholder="Label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <input
          placeholder="/path or https://"
          value={href}
          onChange={(e) => setHref(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <button type="button" onClick={add} className="rounded bg-claret px-3 py-1.5 text-sm text-white">
          Add link
        </button>
      </div>
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        {list.map((n) => (
          <li key={n.id}>
            {n.label} → {n.href} <Remove kind="nav" id={n.id} done={() => void listNavFn().then(setList)} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function ImportPanel() {
  const [csv, setCsv] = useState("title,body,category,dek,tags\nSample story,\"Hello world body\",news,A dek,tag1|tag2");
  const [msg, setMsg] = useState("");

  async function run() {
    const res = await bulkImportFn({ data: { csv } });
    if (res.ok) setMsg(`Imported ${res.success} rows. Errors: ${res.errors?.length || 0}`);
    else setMsg(res.error || "Failed");
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">Bulk CSV import</h3>
      <p className="text-xs text-mute">Columns: title, body (required); category, dek, tags optional. Creates drafts.</p>
      <textarea
        rows={8}
        value={csv}
        onChange={(e) => setCsv(e.target.value)}
        className="w-full rounded border border-line bg-bg px-2 py-1.5 font-mono text-xs"
      />
      <button type="button" onClick={run} className="rounded bg-claret px-3 py-1.5 text-sm text-white">
        Import
      </button>
      {msg ? <p className="text-sm text-mute">{msg}</p> : null}
    </div>
  );
}

function AiPanel() {
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<"draft" | "rewrite" | "expand" | "headline">("draft");
  const [out, setOut] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    setErr("");
    try {
      const res = await aiDraftFn({ data: { prompt, mode } });
      if (res.ok) setOut(res.text);
      else setErr(res.error || "AI failed — set API keys in Settings");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">AI writer</h3>
      <p className="text-xs text-mute">Requires OpenAI or Gemini API key saved as a server secret (OPENAI_API_KEY or GEMINI_API_KEY).</p>
      <select
        value={mode}
        onChange={(e) => setMode(e.target.value as typeof mode)}
        className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
      >
        <option value="draft">Draft article</option>
        <option value="rewrite">Rewrite</option>
        <option value="expand">Expand outline</option>
        <option value="headline">Headlines</option>
      </select>
      <textarea
        rows={5}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Prompt or paste text…"
        className="w-full rounded border border-line bg-bg px-2 py-1.5 text-sm"
      />
      <button
        type="button"
        disabled={busy || !prompt.trim()}
        onClick={run}
        className="rounded bg-claret px-3 py-1.5 text-sm text-white disabled:opacity-50"
      >
        {busy ? "Generating…" : "Generate"}
      </button>
      {err ? <p className="text-sm text-red-600">{err}</p> : null}
      {out ? (
        <button type="button" className="rounded bg-claret px-3 py-1.5 text-sm text-white" onClick={async () => {
          const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;
          const res = await bulkImportFn({ data: { csv: `title,body\n${cell(prompt.slice(0, 120))},${cell(out)}` } });
          setErr(res.ok && res.success ? "Saved as a draft." : "Could not save the draft.");
        }}>Save as draft</button>
      ) : null}
      {out ? (
        <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded border border-line bg-bg p-3 text-xs">
          {out}
        </pre>
      ) : null}
    </div>
  );
}

function AuthorsPanel() {
  const [list, setList] = useState<
    { id: string; displayName: string; bio: string; status: string; topics: string }[]
  >([]);

  function refresh() {
    listAuthorAppsFn()
      .then(setList)
      .catch(() => setList([]));
  }
  useEffect(() => {
    refresh();
  }, []);

  async function review(id: string, status: "approved" | "rejected" | "soft_rejected") {
    await reviewAuthorAppFn({ data: { id, status } });
    refresh();
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">Author applications</h3>
      <p className="text-xs text-mute">
        Public form: <a href="/become-author" className="text-claret underline">/become-author</a>
      </p>
      <ul className="space-y-3 text-sm">
        {list.map((a) => (
          <li key={a.id} className="rounded border border-line p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>{a.displayName}</strong>
              <span className="text-xs uppercase text-mute">{a.status}</span>
            </div>
            <p className="mt-1 text-mute">{a.bio.slice(0, 200)}</p>
            {a.topics ? <p className="text-xs">Topics: {a.topics}</p> : null}
            {a.status === "pending" || a.status === "soft_rejected" ? (
              <div className="mt-2 flex gap-2">
                <button type="button" className="rounded bg-green-700 px-2 py-1 text-xs text-white" onClick={() => review(a.id, "approved")}>
                  Approve
                </button>
                <button type="button" className="rounded bg-amber-600 px-2 py-1 text-xs text-white" onClick={() => review(a.id, "soft_rejected")}>
                  Soft reject
                </button>
                <button type="button" className="rounded bg-red-700 px-2 py-1 text-xs text-white" onClick={() => review(a.id, "rejected")}>
                  Reject
                </button>
              </div>
            ) : null}
          </li>
        ))}
        {!list.length ? <p className="text-mute">No applications yet.</p> : null}
      </ul>
    </div>
  );
}

function BadgesPanel() {
  const [list, setList] = useState<{ id: string; name: string; icon: string; color: string }[]>([]);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("★");

  useEffect(() => {
    listBadgesFn().then(setList).catch(() => setList([]));
  }, []);

  async function add() {
    const res = await saveBadgeFn({ data: { name, icon, color: "#8B0000" } });
    if (!res.ok) return window.alert(res.error || "Could not save.");
    listBadgesFn().then(setList);
    setName("");
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">Visual badges</h3>
      <div className="flex gap-2">
        <input
          placeholder="Badge name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <input
          placeholder="Icon"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="w-16 rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <button type="button" onClick={add} className="rounded bg-claret px-3 py-1.5 text-sm text-white">
          Add
        </button>
      </div>
      <ul className="flex flex-wrap gap-2 text-sm">
        {list.map((b) => (
          <li key={b.id} className="rounded-full border border-line px-3 py-1" style={{ color: b.color }}>
            {b.icon} {b.name} <Remove kind="badge" id={b.id} done={() => void listBadgesFn().then(setList)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlacklistPanel() {
  const [list, setList] = useState<{ id: string; emailOrDomain: string; reason: string }[]>([]);
  const [val, setVal] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    listBlacklistFn()
      .then(setList)
      .catch(() => setList([]));
  }, []);

  async function add() {
    const res = await addBlacklistFn({ data: { emailOrDomain: val, reason } });
    if (!res.ok) return window.alert(res.error || "Could not save.");
    listBlacklistFn().then(setList);
    setVal("");
    setReason("");
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-semibold">Email blacklist</h3>
      <div className="flex flex-wrap gap-2">
        <input
          placeholder="email or domain"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <input
          placeholder="Reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="rounded border border-line bg-bg px-2 py-1.5 text-sm"
        />
        <button type="button" onClick={add} className="rounded bg-claret px-3 py-1.5 text-sm text-white">
          Block
        </button>
      </div>
      <ul className="space-y-1 text-sm">
        {list.map((b) => (
          <li key={b.id} className="border-b border-line py-1">
            <code>{b.emailOrDomain}</code> {b.reason ? `— ${b.reason}` : ""} <Remove kind="block" id={b.id} done={() => void listBlacklistFn().then(setList)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Remove({ kind, id, done }: { kind: "quiz" | "event" | "gallery" | "nav" | "badge" | "block"; id: string; done: () => void }) {
  const [sure, setSure] = useState(false);
  return (
    <button type="button" className="text-sm font-semibold text-red-700" onClick={() => {
      if (!sure) return setSure(true);
      void removeMagazineFn({ data: { kind, id } }).then(done).catch((e) => window.alert(e.message));
    }}>
      {sure ? "Tap again to confirm" : kind === "quiz" || kind === "event" || kind === "gallery" ? "Unpublish" : "Remove"}
    </button>
  );
}
