import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { listLivePromotedPostsFn } from "@/lib/news/daily-revenue-function";

export function PromotedPostsStrip() {
  const [posts, setPosts] = useState<any[]>([]);
  useEffect(() => {
    void listLivePromotedPostsFn()
      .then((r) => setPosts(r.posts || []))
      .catch(() => setPosts([]));
  }, []);
  if (!posts.length) return null;
  return (
    <section className="border-y border-line bg-amber-50/50 px-3 py-3">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-900">Promoted</p>
          <Link to="/promote" className="text-xs text-teal-800 underline">Promote yours</Link>
        </div>
        <div className="mt-2 flex gap-3 overflow-x-auto pb-1">
          {posts.map((p) => (
            <a
              key={p.id}
              href={p.link_url || "#"}
              className="min-w-[12rem] max-w-[16rem] shrink-0 rounded-lg border border-amber-200 bg-white p-3 text-sm"
            >
              {p.image_url ? (
                <img src={p.image_url} alt="" className="mb-2 h-20 w-full rounded object-cover" />
              ) : null}
              <p className="font-semibold line-clamp-2">{p.title}</p>
              <p className="mt-1 text-xs text-mute line-clamp-2">{p.body}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
