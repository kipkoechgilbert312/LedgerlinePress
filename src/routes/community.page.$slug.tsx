import { usePageHref } from "@/lib/use-page-href";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getPageFn, followPageFn, invitePageFn, requestPageDeleteFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine } from "@/components/ui";

export const Route = createFileRoute("/community/page/$slug")({
  loader: async ({ params }) => {
    const home = await getHome();
    const page = await getPageFn({ data: { slug: params.slug } });
    return { chrome: home.chrome, page };
  },
  component: PageView,
});

function PageView() {
  const url = usePageHref("");
  const { chrome, page } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [note, setNote] = useState("");
  if (!page) {
    return <SiteFrame chrome={chrome}><p className="py-12 text-center text-mute">Page not found or banned.</p></SiteFrame>;
  }
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl px-3 py-8">
        <h1 className="text-3xl font-bold">{page.name}</h1>
        <p className="text-mute">{page.followers} followers · {page.category}</p>
        <p className="mt-2 text-sm">{page.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {user ? (
            <button type="button" className={btnClass} onClick={() => void followPageFn({ data: { pageId: page.id } }).then((m) => setNote(String(m)))}>Follow</button>
          ) : null}
          {user ? (
            <button type="button" className={btnLine} onClick={() => void invitePageFn({ data: { pageId: page.id } }).then((code) => setNote(`Invite code: ${code} — share /community/page/${page.slug}?invite=${code}`))}>Invite link</button>
          ) : null}
          <a className={btnLine} href={`https://wa.me/?text=${encodeURIComponent(page.name + " " + url)}`} target="_blank" rel="noreferrer">Share WhatsApp</a>
          <a className={btnLine} href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(page.name)}`} target="_blank" rel="noreferrer">Share X</a>
          <Link to="/community" className={btnLine}>Feed</Link>
          {user && user.id === page.ownerId ? (
            <button type="button" className={btnLine} onClick={() => {
              const mode = confirm("Permanent delete? OK = permanent, Cancel = temporary hide") ? "permanent" : "temporary";
              const reason = prompt("Reason for deletion request") || "";
              if (!reason) return;
              void requestPageDeleteFn({ data: { pageId: page.id, mode: mode as any, reason } }).then((m) => setNote(String(m)));
            }}>Request delete</button>
          ) : null}
        </div>
        {note ? <p className="mt-2 text-sm text-green-700">{note}</p> : null}
        <h2 className="mt-8 font-semibold">Posts on this page</h2>
        <ul className="mt-2 space-y-3">
          {page.posts?.map((p: any) => (
            <li key={p.id} className="rounded-lg border border-line p-3 text-sm">
              <p className="font-semibold">{p.authorName}</p>
              <p>{p.body}</p>
              {p.imageUrl ? <img loading="lazy" decoding="async" src={p.imageUrl} alt="" className="mt-2 max-h-64 object-contain" /> : null}
              {p.videoUrl ? <video src={p.videoUrl} controls className="mt-2 max-h-64 w-full" /> : null}
            </li>
          ))}
        </ul>
      </div>
    </SiteFrame>
  );
}
