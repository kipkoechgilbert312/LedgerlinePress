/**
 * Horizontal category chips for hub feeds (admin-managed via hub_categories).
 */
export function HubCategoryBar({
  categories,
  active,
  onSelect,
}: {
  categories: { slug: string; name: string }[];
  active: string;
  onSelect: (slug: string) => void;
}) {
  const list = categories.length
    ? categories
    : [{ slug: "all", name: "All" }];
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {list.map((c) => {
        const on = active === c.slug || (active === "" && c.slug === "all");
        return (
          <button
            key={c.slug}
            type="button"
            onClick={() => onSelect(c.slug === "all" ? "" : c.slug)}
            className={
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition " +
              (on
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:border-slate-400")
            }
          >
            {c.name}
          </button>
        );
      })}
    </div>
  );
}
