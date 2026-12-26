import { usePageHref } from "@/lib/use-page-href";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, socialProfileFn, startChatFn, blockUserFn, submitReportFn, unfriendFn, unfollowSocialFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine } from "@/components/ui";

export const Route = createFileRoute("/community/u/$handle")({
  loader: async ({ params }) => {
    const home = await getHome();
    const profile = await socialProfileFn({ data: { handle: params.handle } });
    return { chrome: home.chrome, profile };
  },
  component: ProfilePage,
});

function ProfilePage() {
  const shareUrl = usePageHref("");
  const { chrome, profile } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [note, setNote] = useState("");

  if (!profile) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center text-mute">Profile not found or locked/banned.</p>
      </SiteFrame>
    );
  }


  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl px-3 py-8">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#e4e6eb] text-2xl font-bold">
            {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" /> : profile.name[0]}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{profile.name}</h1>
            <p className="text-mute">@{profile.handle}</p>
            <p className="text-sm text-mute">{profile.followers} followers · {profile.following} following</p>
            {profile.locked && !profile.isSelf ? <p className="text-sm text-amber-700">This profile is locked. Only the photo may be visible.</p> : null}
          </div>
        </div>
        {profile.bio ? <p className="mt-4 text-sm">{profile.bio}</p> : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {user && !profile.isSelf ? (
            <>
              <button type="button" className={btnClass} onClick={() => void startChatFn({ data: { otherUserId: profile.userId } }).then((id) => { window.location.href = "/community/inbox"; })}>
                Message
              </button>
              <button type="button" className={btnLine} onClick={() => void unfriendFn({ data: { otherUserId: profile.userId } }).then((m) => setNote(String(m)))}>
                Unfriend
              </button>
              <button type="button" className={btnLine} onClick={() => void unfollowSocialFn({ data: { followingId: profile.userId } }).then((m) => setNote(String(m)))}>
                Unfollow
              </button>
              <button type="button" className={btnLine} onClick={() => void blockUserFn({ data: { blockedId: profile.userId } }).then((m) => setNote(String(m)))}>
                Block
              </button>
              <button type="button" className={btnLine} onClick={() => void submitReportFn({ data: { targetType: "user", targetId: profile.userId, reason: "Suspicious", detail: "Reported from profile" } }).then((m) => setNote(String(m)))}>
                Report
              </button>
            </>
          ) : null}
          <a className={btnLine} href={`https://wa.me/?text=${encodeURIComponent(profile.name + " " + shareUrl)}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <a className={btnLine} href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(profile.name)}`} target="_blank" rel="noreferrer">X</a>
          <Link to="/community" className={btnLine}>Feed</Link>
        </div>
        {note ? <p className="mt-2 text-sm text-green-700">{note}</p> : null}

        <h2 className="mt-8 font-semibold">Posts</h2>
        <ul className="mt-2 space-y-3">
          {profile.posts?.length ? profile.posts.map((p: any) => (
            <li key={p.id} className="rounded-lg border border-line bg-card p-3 text-sm">
              <p>{p.body}</p>
              {p.imageUrl ? <img loading="lazy" decoding="async" src={p.imageUrl} alt="" className="mt-2 max-h-64 rounded object-contain" /> : null}
              {p.videoUrl ? <video src={p.videoUrl} controls className="mt-2 max-h-64 w-full" /> : null}
              <p className="mt-1 text-xs text-mute">{p.likes} likes · {p.views} views</p>
            </li>
          )) : <li className="text-mute text-sm">No public posts.</li>}
        </ul>
      </div>
    </SiteFrame>
  );
}
