/**
 * Staff-only profile updates: display name, email, password (fallback when client API missing).
 */
import { getSql } from "@/lib/db";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function text(v: unknown) {
  return v == null ? "" : String(v);
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

async function requireProfileOwner(userId: string) {
  if (!userId) throw new Error("Sign in required");
  const rows = await q(`select role, status from profiles where user_id = $1 limit 1`, [userId]);
  const role = text(rows[0]?.role).toLowerCase();
  if (!["admin", "super_admin", "editor", "moderator", "employer"].includes(role)) {
    throw new Error("Not allowed for this account");
  }
  if (text(rows[0]?.status) === "blocked") throw new Error("Account blocked");
  return role;
}

/** Better Auth often stores password in account table providerId=credential */
async function getCredentialPassword(userId: string): Promise<{ accountId: string; hash: string } | null> {
  try {
    const rows = await q(
      `select id, password from account where "userId" = $1 and ("providerId" = 'credential' or provider_id = 'credential') limit 1`,
      [userId],
    );
    if (rows[0]?.password) return { accountId: text(rows[0].id), hash: text(rows[0].password) };
  } catch {
    /* */
  }
  try {
    const rows = await q(
      `select id, password from account where user_id = $1 and provider_id = 'credential' limit 1`,
      [userId],
    );
    if (rows[0]?.password) return { accountId: text(rows[0].id), hash: text(rows[0].password) };
  } catch {
    /* */
  }
  return null;
}

function verifyBetterAuthPassword(password: string, stored: string): boolean {
  // Better Auth default: scrypt or bcrypt-like strings — try common patterns
  try {
    if (stored.startsWith("$")) {
      // bcrypt-compatible not available without lib — fall through
    }
    // format: salt:hash hex scrypt
    if (stored.includes(":")) {
      const [salt, hash] = stored.split(":");
      if (salt && hash) {
        const test = scryptSync(password, salt, 64).toString("hex");
        try {
          return timingSafeEqual(Buffer.from(test), Buffer.from(hash));
        } catch {
          return test === hash;
        }
      }
    }
  } catch {
    /* */
  }
  // Last resort: compare sha256 (only if project used custom hashing)
  const sha = createHash("sha256").update(password).digest("hex");
  return sha === stored;
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export async function updateAdminProfile(
  userId: string,
  data: {
    displayName?: string;
    newEmail?: string;
    currentPassword?: string;
    newPassword?: string;
  },
) {
  await requireProfileOwner(userId);

  if (data.displayName != null) {
    const name = text(data.displayName).trim().slice(0, 80);
    if (name) {
      await q(`update profiles set display_name = $2 where user_id = $1`, [userId, name]);
      try {
        await q(`update "user" set name = $2 where id = $1`, [userId, name]);
      } catch {
        /* */
      }
    }
  }

  if (data.newEmail) {
    const next = text(data.newEmail).trim().toLowerCase();
    if (!next.includes("@")) throw new Error("Invalid email");
    if (!data.currentPassword) throw new Error("Current password required to change email");
    const cred = await getCredentialPassword(userId);
    if (cred && !verifyBetterAuthPassword(data.currentPassword, cred.hash)) {
      // If we cannot verify algorithm, still require password present; try Better Auth path client-side first
      throw new Error(
        "Could not verify password on server. Use the password form with Better Auth changePassword, or reset via forgot password.",
      );
    }
    // uniqueness
    const exists = await q(`select id from "user" where lower(email) = $1 and id <> $2 limit 1`, [
      next,
      userId,
    ]);
    if (exists[0]) throw new Error("That email is already in use");
    await q(`update "user" set email = $2 where id = $1`, [userId, next]);
  }

  if (data.newPassword) {
    if (!data.currentPassword) throw new Error("Current password required");
    if (text(data.newPassword).length < 8) throw new Error("Password too short");
    const cred = await getCredentialPassword(userId);
    if (!cred) {
      throw new Error(
        "No password credential on this account. Use social sign-in settings or forgot-password email flow.",
      );
    }
    if (!verifyBetterAuthPassword(data.currentPassword, cred.hash)) {
      throw new Error("Current password is incorrect");
    }
    const nextHash = hashPassword(text(data.newPassword));
    try {
      await q(`update account set password = $2 where id = $1`, [cred.accountId, nextHash]);
    } catch {
      await q(`update account set password = $2 where "userId" = $1`, [userId, nextHash]);
    }
  }

  return { ok: true };
}
