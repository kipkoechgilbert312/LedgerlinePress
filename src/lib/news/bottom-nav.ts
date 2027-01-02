/** Bottom navigation rules shared by the admin and the phone bar. Pure: safe in the browser and on the server. */

export const BOTTOM_KINDS = [
  { value: "link", label: "Page link" },
  { value: "home", label: "Home (becomes Refresh while reading)" },
  { value: "menu", label: "Menu (opens the sections drawer)" },
  { value: "my_space", label: "My Space (chooses the right space for the user)" },
] as const;

export const BOTTOM_ICONS = [
  "home", "menu", "search", "space", "me", "refresh", "bookmark", "bell", "briefcase", "book", "mail", "heart", "calendar", "tag", "star",
] as const;

export const BOTTOM_MAX_ENABLED = 7;

export type BottomItem = { id: string; label: string; icon: string; href: string; kind: string; sort_order: number };

/** Used only if the list cannot be loaded, so the bar never disappears on a slow connection. */
export const DEFAULT_BOTTOM_ITEMS: BottomItem[] = [
  { id: "bn_home", label: "Home", icon: "home", href: "/", kind: "home", sort_order: 10 },
  { id: "bn_menu", label: "Menu", icon: "menu", href: "/", kind: "menu", sort_order: 20 },
  { id: "bn_search", label: "Search", icon: "search", href: "/search", kind: "link", sort_order: 30 },
  { id: "bn_space", label: "My Space", icon: "space", href: "/my-space", kind: "my_space", sort_order: 40 },
  { id: "bn_me", label: "Me pages", icon: "me", href: "/me", kind: "link", sort_order: 50 },
];

/** Checks one item and returns its cleaned values. Throws a readable message otherwise. */
export function validateBottomItem(d: any) {
  const label = String(d?.label || "").trim();
  if (label.length < 1 || label.length > 14) throw new Error("Label must be 1 to 14 characters.");
  const icon = String(d?.icon || "");
  if (!(BOTTOM_ICONS as readonly string[]).includes(icon)) throw new Error("Choose an icon from the list.");
  const kind = String(d?.kind || "");
  if (!BOTTOM_KINDS.some((k) => k.value === kind)) throw new Error("Choose what the item does.");
  let href = String(d?.href || "/").trim();
  if (kind === "link") {
    if (!/^(\/(?!\/)|https:\/\/)/.test(href)) throw new Error("A page link must start with / or https://");
    href = href.slice(0, 400);
  } else {
    href = "/";
  }
  const sortOrder = Math.min(9999, Math.max(0, Math.round(Number(d?.sortOrder) || 0)));
  return { label, icon, kind, href, sortOrder, enabled: d?.enabled !== false };
}
