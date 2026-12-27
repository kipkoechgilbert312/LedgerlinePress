import { useEffect, useState } from "react";
import { debateFn, debateVoteFn, franchiseHomeFn } from "@/lib/news/franchise";

export function StoryCards({ stories }: { stories: any[] }) {
  return (
    <ul className="space-y-4">
      {stories.map((s) => (
        <li key={s.slug}>
          <a href={`/story/${s.slug}`} className="flex gap-3 rounded-2xl bg-white p-3 text-neutral-900 no-underline shadow">
            {s.image ? <img src={s.image} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-xl object-cover" /> : null}
            <span className="min-w-0">
              <span className="block font-serif text-lg font-bold leading-snug">{s.title}</span>
              <span className="text-xs font-bold" style={{ color: s.accent }}>{s.franchise}</span>
              <span className="line-clamp-2 text-sm text-neutral-600">{s.dek}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function HomeFranchises() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    franchiseHomeFn().then(setData).catch(() => null);
  }, []);
  if (!data?.franchises?.length) return null;
  return (
    <section className="my-8 px-3" aria-label="Editorial franchises">
      <h2 className="font-serif text-3xl font-bold">Explore Our Franchises</h2>
      <p className="mb-3 text-sm opacity-70">Original stories. Different perspectives.</p>
      <div className="flex snap-x gap-3 overflow-x-auto pb-3">
        {data.franchises.map((f: any) => (
          <a key={f.slug} href={`/franchises/${f.slug}`} className="w-40 shrink-0 snap-start overflow-hidden rounded-3xl p-4 text-neutral-900 no-underline sm:w-52" style={{ background: f.accent + "22" }}>
            {f.cover ? <img src={f.cover} alt="" loading="lazy" className="mb-2 h-20 w-full rounded-2xl object-cover" /> : <span className="text-2xl">{f.icon}</span>}
            <span className="mt-2 block font-bold leading-snug">{f.name}</span>
            <span className="mt-1 block text-xs font-semibold" style={{ color: f.accent }}>{f.description}</span>
          </a>
        ))}
      </div>
      <Debate />
      {data.stories.length ? (
        <>
          <h3 className="mb-3 mt-4 font-serif text-2xl font-bold">Latest from our series</h3>
          <StoryCards stories={data.stories} />
        </>
      ) : null}
    </section>
  );
}

function Debate() {
  const [p, setP] = useState<any>(null);
  const [note, setNote] = useState("");
  useEffect(() => {
    debateFn().then(setP).catch(() => null);
  }, []);
  if (!p) return null;
  const total = p.yes + p.no;
  return (
    <div className="my-4 rounded-3xl bg-violet-50 p-4 text-neutral-900">
      <h3 className="font-serif text-2xl font-bold">The Great Kenyan Debate</h3>
      <p className="my-2 font-bold">{p.question}</p>
      {([[1, p.yes_label, p.yes], [2, p.no_label, p.no]] as [number, string, number][]).map(([choice, label, n]) => (
        <button key={choice} type="button" className="mb-2 flex w-full justify-between rounded-full bg-white px-4 py-3 text-left text-sm shadow" onClick={() => debateVoteFn({ data: { id: p.id, choice } }).then((r) => { setP(r); setNote("Your vote is in. One vote per reader."); }).catch(() => setNote("Sign in to vote."))}>
          <span>{label}</span>
          <b>{total ? Math.round((n / total) * 100) + "%" : ""}</b>
        </button>
      ))}
      <p role="status" className="text-xs">{note || total + " votes"}</p>
    </div>
  );
}
