import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { PageAd } from "@/components/page-ad";
import { SECTIONS } from "@/lib/brand-labels";

export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: "Kenya Tools — Calculators & Utilities · LedgerlinePress" },
      {
        name: "description",
        content: "Free calculators for salary, loans, savings, and business figures. Sponsored tools and premium downloads available.",
      },
    ],
  }),
  component: KenyaToolsPage,
});

const TOOLS = [
  { id: "paye", title: "PAYE / net salary estimate", blurb: "Estimate take-home pay after statutory deductions." },
  { id: "loan", title: "Loan repayment", blurb: "Monthly repayment and total interest on a fixed loan." },
  { id: "savings", title: "Savings goal", blurb: "How long to reach a target with regular deposits." },
  { id: "margin", title: "Business margin", blurb: "Gross margin and markup from cost and selling price." },
  { id: "convert", title: "Unit conversion", blurb: "Common length, weight, and volume conversions." },
];

function KenyaToolsPage() {
  return (
    <SiteFrame>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <PageAd pageKey="tools" className="mb-4" />
        <p className="text-xs font-semibold uppercase tracking-widest text-claret">LedgerlinePress</p>
        <h1 className="mt-1 font-serif text-3xl text-ink">{SECTIONS.kenyaTools.name}</h1>
        <p className="mt-2 text-sm text-mute">{SECTIONS.kenyaTools.description}</p>

        <ul className="mt-8 space-y-3">
          {TOOLS.map((t) => (
            <li key={t.id} className="rounded-2xl border border-line bg-white p-4">
              <h2 className="font-semibold text-ink">{t.title}</h2>
              <p className="mt-1 text-sm text-mute">{t.blurb}</p>
              <p className="mt-2 text-xs text-mute">
                Interactive calculators can be expanded here; premium spreadsheet packs sell via StudyHub / Resource Store.
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <Link to="/courses" className="text-claret underline">
            StudyHub resources
          </Link>
          <Link to="/promote" className="text-claret underline">
            Sponsor a tool
          </Link>
        </div>
      </div>
    </SiteFrame>
  );
}
