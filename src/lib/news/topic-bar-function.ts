import { createServerFn } from "@tanstack/react-start";

/**
 * Topics strip (Home, Politics, …): the admin-managed site categories.
 * The same list drives author topic choices and the desk category editor,
 * so a category the admin adds appears in the strip and on author dashboards.
 */
export const listTopicBarFn = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const mod = await import("./categories");
    const cats = await mod.getSiteCategories();
    return cats
      .filter((c) => c.slug && c.label)
      .map((c) => ({ slug: String(c.slug), label: String(c.label) }));
  } catch {
    return [];
  }
});
