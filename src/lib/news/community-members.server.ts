/**
 * Meet Your Community. A member is listed only after they opt in, and withdrawing removes them at once.
 * A listing shows the display name and the profile photo, and nothing else: no email, phone or other profile fields.
 * The profile's own photo setting (profile_photo_public) still applies, so a hidden photo is never shown.
 */
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}

export async function getMemberConsent(userId: string) {
  const sql = await getSql();
  const rows = await sql.query(`select opted_in from community_member_consent where user_id = $1 limit 1`, [userId]);
  return { optedIn: (rows as any[])[0]?.opted_in === true };
}

export async function setMemberConsent(userId: string, optIn: boolean) {
  const sql = await getSql();
  if (optIn) {
    await sql.query(
      `insert into community_member_consent (user_id, opted_in, consented_at, withdrawn_at, updated_at)
       values ($1, true, now(), null, now())
       on conflict (user_id) do update set opted_in = true, consented_at = now(), withdrawn_at = null, updated_at = now()`,
      [userId],
    );
  } else {
    await sql.query(
      `insert into community_member_consent (user_id, opted_in, withdrawn_at, updated_at)
       values ($1, false, now(), now())
       on conflict (user_id) do update set opted_in = false, withdrawn_at = now(), updated_at = now()`,
      [userId],
    );
  }
  return { optedIn: optIn };
}

export async function listCommunityMembers(limit = 60) {
  const sql = await getSql();
  const lim = Math.min(Math.max(limit, 1), 120);
  const rows = await sql.query(
    `select coalesce(nullif(p.display_name, ''), 'Member') as name,
            case when coalesce(p.profile_photo_public, true) then coalesce(p.avatar_url, '') else '' end as avatar_url
     from community_member_consent c
     join profiles p on p.user_id = c.user_id
     where c.opted_in = true and coalesce(p.social_banned, false) = false
     order by c.consented_at desc nulls last
     limit $1`,
    [lim],
  );
  return (rows as any[]).map((r) => ({ name: text(r.name), avatarUrl: text(r.avatar_url) }));
}
