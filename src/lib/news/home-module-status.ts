/**
 * Status of homepage components that exist in the code but are not rendered on any
 * page (strategy phase 8: dead-code decision). Nothing here is deleted: each module
 * is kept until the product owner decides to activate or remove it. The test
 * home-module-status.test.ts stops one from being wired in silently.
 */

export type RetainedModule = {
  file: string;
  /** Components allowed to import this module (empty when nothing imports it). */
  allowedImporters: string[];
  note: string;
  /** Recommendation from strategy section 13 for this module. */
  recommendation: string;
};

export const RETAINED_HOME_MODULES: readonly RetainedModule[] = [
  {
    file: "src/components/rotating-home-widgets.tsx",
    allowedImporters: [],
    note: "Root of an unused rotator. Nothing imports it, so nothing it loads is shown.", recommendation: "Do not activate the rotator as a whole. Activate single modules only, each after its own review below.",
  },
  { file: "src/components/homepage-habit-widgets.tsx", allowedImporters: ["src/components/rotating-home-widgets.tsx"], note: "Only reachable through the unused rotator.", recommendation: "Consider only if it supports a clear user benefit and does not clutter the news front page." },
  { file: "src/components/homepage-revenue-widgets.tsx", allowedImporters: ["src/components/rotating-home-widgets.tsx"], note: "Only reachable through the unused rotator.", recommendation: "Keep private financial and creator information out of the public homepage. Show only owner-specific contribution summaries in the private module (already built)." },
  { file: "src/components/election-polls-home.tsx", allowedImporters: ["src/components/rotating-home-widgets.tsx"], note: "Election widgets: must go through the us_election_info rules before any use.", recommendation: "Use only with a clear methodology, moderation, dates and safeguards against misleading results. Election results come from the us_election_info rules only." },
  { file: "src/components/predictions-strip.tsx", allowedImporters: ["src/components/rotating-home-widgets.tsx"], note: "Only reachable through the unused rotator.", recommendation: "Treat as a separate engagement feature with clear rules. Never present a prediction as fact." },
  { file: "src/components/promoted-posts-strip.tsx", allowedImporters: ["src/components/rotating-home-widgets.tsx"], note: "Promoted content: needs the sponsored-placement rules before use.", recommendation: "Activate only with strong labelling, review, targeting controls and frequency caps." },
  { file: "src/components/homepage-employer-strip.tsx", allowedImporters: ["src/components/rotating-home-widgets.tsx"], note: "Only reachable through the unused rotator.", recommendation: "Potentially useful as a contextual career band, but must not duplicate the jobs band." },
  { file: "src/components/sidebar-widgets.tsx", allowedImporters: [], note: "Not imported by any page.", recommendation: "Not rendered anywhere. Decide with the rotator; it has no owner in the current layout." },
  { file: "src/components/poll-widget.tsx", allowedImporters: ["src/components/rotating-home-widgets.tsx", "src/components/sidebar-widgets.tsx"], note: "Only reachable through unused widgets.", recommendation: "Shares the poll safeguards above. Activate only together with the election-polls decision." },
  { file: "src/components/paa-blocks.tsx", allowedImporters: [], note: "Not imported by any page.", recommendation: "Use where they answer real reader questions and add search value. Avoid repetitive SEO filler." },
  { file: "src/components/breaking-ticker.tsx", allowedImporters: [], note: "Not imported. Breaking news already appears in the masthead and hero.", recommendation: "Do not create a second breaking-news source. Consolidate into the existing masthead and hero, then retire this file." },
  { file: "src/components/affiliate-offers.tsx", allowedImporters: [], note: "Not imported. Monetisation changes need a product decision first.", recommendation: "Use only if relevant, transparent, clearly disclosed, and never allowed to crowd out editorial content." },
];
