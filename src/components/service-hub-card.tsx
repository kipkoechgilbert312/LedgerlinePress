import { Link } from "@tanstack/react-router";

export function ServiceHubCard({
  title,
  description,
  href,
  kicker,
}: {
  title: string;
  description: string;
  href: string;
  kicker?: string;
}) {
  return (
    <Link
      to={href as any}
      className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
    >
      {kicker ? (
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{kicker}</p>
      ) : null}
      <h3 className="mt-1 font-serif text-lg text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-600 line-clamp-3">{description}</p>
    </Link>
  );
}
