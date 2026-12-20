import { Link } from "@tanstack/react-router";
import { CareerShowcase } from "@/components/career-showcase";

/** Homepage CareerBridge section: live roles and hiring signals, two columns on phones, four on desktop. */
export function HomeJobsShowcase() {
  return (
    <section aria-labelledby="home-hiring" className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">CareerBridge</p>
            <h2 id="home-hiring" className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#07152D] sm:text-3xl">
              A living career marketplace
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">Live roles from employers, ranked by real activity.</p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1 rounded-full border border-[#12366A]/20 px-4 py-2 text-xs font-semibold text-[#12366A] transition hover:border-[#176BFF] hover:text-[#176BFF]"
          >
            Browse all jobs <span aria-hidden>→</span>
          </Link>
        </div>
        <div className="mt-6">
          <CareerShowcase />
        </div>
      </div>
    </section>
  );
}
