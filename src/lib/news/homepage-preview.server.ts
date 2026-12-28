/**
 * Admin-only persona preview (strategy section 12). It reads the public homepage
 * stories and ranks them in memory for a chosen persona. It never writes anything
 * and never changes a real reader's preferences.
 */
import { getSql } from "@/lib/db";
import { fetchHome } from "./store.server";

export async function assertHomepageAdmin(userId: string): Promise<void> {
  if (!userId) throw new Error("Sign in as an admin to preview the homepage.");
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId}`;
  const role = String(rows[0]?.role || "");
  if (role !== "admin" && role !== "super_admin") throw new Error("Admins only.");
}

export type PreviewStory = {
  id: string;
  title: string;
  dek: string;
  slug: string;
  category: string;
  publishedAt: string;
  authorId: string | null;
  featured: boolean;
  views: number;
  likes: number;
  shares: number;
  comments: number;
};

export async function loadPreviewStories(): Promise<PreviewStory[]> {
  const home: any = await fetchHome();
  const seen = new Set<string>();
  const out: PreviewStory[] = [];
  const lists = [home?.highlights, home?.lead ? [home.lead] : [], home?.trending, home?.forYou, home?.stories];
  for (const list of lists) {
    for (const s of Array.isArray(list) ? list : []) {
      if (!s?.id || seen.has(s.id)) continue;
      seen.add(s.id);
      out.push({
        id: String(s.id),
        title: String(s.title || ""),
        dek: String(s.dek || ""),
        slug: String(s.slug || ""),
        category: String(s.category || ""),
        publishedAt: String(s.publishedOn || ""),
        authorId: s.authorId ? String(s.authorId) : null,
        featured: !!s.featured,
        views: Number(s.views) || 0,
        likes: Number(s.likes) || 0,
        shares: Number(s.shares) || 0,
        comments: Number(s.comments) || 0,
      });
    }
  }
  return out.slice(0, 80);
}
