import { a as getSql } from "./db-DOpDkRS7.js";
//#region src/lib/news/author-profile.server.ts
/**
* Author self-service profile: display name, username (handle), email, avatar.
*/
function text(v) {
	return v == null ? "" : String(v).trim();
}
function uid(context) {
	const c = context;
	const id = text(c.userId || c.user?.id);
	if (!id) throw new Error("Sign in required");
	return id;
}
function cleanHandle(raw) {
	return raw.toLowerCase().replace(/[^a-z0-9_]+/g, "").replace(/^_+|_+$/g, "").slice(0, 32);
}
function isEmail(v) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 160;
}
async function getMyAuthorProfileFn({ context }) {
	const userId = uid(context);
	const r = (await (await getSql())`
      select p.user_id, p.display_name, p.handle, p.bio, p.avatar_url, p.role, p.short_bio,
             u.email, u.image as user_image
      from profiles p
      left join "user" u on u.id = p.user_id
      where p.user_id = ${userId}
      limit 1
    `)[0];
	if (!r) throw new Error("Profile not found.");
	return {
		userId,
		displayName: text(r.display_name),
		handle: text(r.handle),
		bio: text(r.bio || r.short_bio),
		avatarUrl: text(r.avatar_url) || text(r.user_image),
		email: text(r.email),
		role: text(r.role)
	};
}
async function updateMyAuthorProfileFn({ context, data }) {
	const userId = uid(context);
	const sql = await getSql();
	const existing = await sql`
      select display_name, handle, avatar_url, bio from profiles where user_id = ${userId} limit 1
    `;
	if (!existing[0]) throw new Error("Profile not found.");
	const displayName = data.displayName !== void 0 ? text(data.displayName).slice(0, 120) : text(existing[0].display_name);
	if (!displayName) throw new Error("Name is required.");
	let handle = data.handle !== void 0 ? cleanHandle(text(data.handle)) : text(existing[0].handle);
	if (!handle || handle.length < 3) throw new Error("Username must be at least 3 characters (letters, numbers, _).");
	if ((await sql`
      select user_id from profiles where lower(handle) = ${handle} and user_id <> ${userId} limit 1
    `)[0]) throw new Error("That username is already taken.");
	const avatarUrl = data.avatarUrl !== void 0 ? text(data.avatarUrl).slice(0, 800) : text(existing[0].avatar_url);
	const bio = data.bio !== void 0 ? text(data.bio).slice(0, 2e3) : text(existing[0].bio);
	await sql`
      update profiles set
        display_name = ${displayName},
        handle = ${handle},
        avatar_url = ${avatarUrl},
        bio = ${bio}
      where user_id = ${userId}
    `;
	try {
		await sql`
        update "user" set
          name = ${displayName},
          image = coalesce(nullif(${avatarUrl}, ''), image),
          "updatedAt" = now()
        where id = ${userId}
      `;
	} catch {}
	if (data.email !== void 0) {
		const email = text(data.email).toLowerCase();
		if (!isEmail(email)) throw new Error("Enter a valid email address.");
		if ((await sql`
        select id from "user" where lower(email) = ${email} and id <> ${userId} limit 1
      `)[0]) throw new Error("That email is already in use.");
		try {
			await sql`
          update "user" set
            email = ${email},
            "emailVerified" = false,
            "updatedAt" = now()
          where id = ${userId}
        `;
		} catch (e) {
			throw new Error(e instanceof Error ? e.message : "Could not update email. Try again or contact admin.");
		}
	}
	return {
		ok: true,
		message: "Profile updated.",
		profile: {
			displayName,
			handle,
			avatarUrl,
			bio,
			email: data.email !== void 0 ? text(data.email).toLowerCase() : void 0
		}
	};
}
//#endregion
export { getMyAuthorProfileFn, updateMyAuthorProfileFn };

//# sourceMappingURL=author-profile.server-fb8oncgl.js.map