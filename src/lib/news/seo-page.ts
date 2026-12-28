/** Shared title, description, canonical and social tags. Admin rules override the defaults. */
export function pageHead(path: string, name: string, fallback: string, matches?: any[]) {
  const rules: any[] = matches?.[0]?.loaderData?.seoRules || [];
  const rule = rules.find((r) => r.path === path);
  const site = rules.find((r) => r.path === "*");
  const title = `${rule?.title || name} · ${site?.title || "LedgerlinePress"}`;
  const description = rule?.description || fallback || site?.description || "";
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: path }],
  };
}

/** Lets an admin page rule replace the title and description of a route's own metadata. */
export function withRule<T extends { meta: any[] }>(path: string, matches: any[], head: T): T {
  const rule = (matches?.[0]?.loaderData?.seoRules || []).find((r: any) => r.path === path);
  if (!rule) return head;
  const meta = head.meta.map((m) => {
    const key = m.name || m.property || "";
    if (rule.title && ("title" in m)) return { title: rule.title };
    if (rule.title && key === "og:title") return { ...m, content: rule.title };
    if (rule.description && /description$/.test(key)) return { ...m, content: rule.description };
    return m;
  });
  return { ...head, meta };
}
