import { useEffect, useState } from "react";
import { listMeDirectoryFn } from "@/lib/news/api-functions";

const GROUPS = [["company", "Company"], ["legal", "Legal"]] as const;

/** Homepage "Me pages": links are managed in the admin desk under CMS & Me pages. */
export function HomeMePages() {
  const [links, setLinks] = useState<{ id: string; groupKey: string; label: string; href: string }[]>([]);
  useEffect(() => {
    void listMeDirectoryFn().then((r: any) => setLinks(r || [])).catch(() => setLinks([]));
  }, []);
  const shown = links.filter((l) => GROUPS.some(([k]) => k === l.groupKey));
  if (!shown.length) return null;
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8" aria-label="Me pages">
      <h2 className="font-serif text-2xl">Me pages</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {GROUPS.map(([key, title]) => (
          <div key={key}>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-mute">{title}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {shown.filter((l) => l.groupKey === key).map((l) => (
                <a key={l.id} href={l.href} className="rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold no-underline">{l.label}</a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
