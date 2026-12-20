export function SponsoredDisclosure({
  label = "Sponsored",
  detail = "This content is paid for by an advertiser. LedgerlinePress reviews it before publication.",
}: {
  label?: string;
  detail?: string;
}) {
  return (
    <aside
      className="my-4 rounded-xl border border-amber-300/80 bg-amber-50 px-4 py-3 text-sm text-amber-950"
      role="note"
      aria-label="Advertising disclosure"
    >
      <p className="text-xs font-bold uppercase tracking-wider">{label}</p>
      <p className="mt-1 text-sm leading-relaxed">{detail}</p>
    </aside>
  );
}

export function AdLabel({ className = "" }: { className?: string }) {
  return (
    <span className={"inline-block text-[10px] font-semibold uppercase tracking-widest text-mute " + className}>
      Advertisement
    </span>
  );
}
