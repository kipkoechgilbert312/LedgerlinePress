/**
 * State for the "Your Career – Next Step" card (decision 3). Pure: it decides which
 * single prompt to show from the reader's real records. The card never claims a
 * profile that does not exist; anonymous visitors get the general prompt.
 */

export type CareerState =
  | "anonymous"
  | "employer"
  | "cv_order_pending"
  | "no_cv"
  | "cv_completed"
  | "no_career_prefs"
  | "matches"
  | "cv_improve";

export type CareerFacts = {
  signedIn: boolean;
  role: string;
  cvCount: number;
  /** Statuses of this reader's CV service orders (pending | paid | in_progress | delivered). */
  cvOrderStatuses: string[];
  careerInterests: string[];
  matchCount: number;
};

export const ACTIVE_CV_ORDER = ["pending", "paid", "in_progress"];

export function careerState(f: CareerFacts): CareerState {
  if (!f.signedIn) return "anonymous";
  // Employers see employer actions, never job-seeker prompts.
  if (f.role === "employer") return "employer";
  if (f.cvOrderStatuses.some((s) => ACTIVE_CV_ORDER.includes(s))) return "cv_order_pending";
  if (f.cvCount === 0) return "no_cv";
  if (f.cvOrderStatuses.includes("delivered")) return "cv_completed";
  if (f.careerInterests.length === 0) return "no_career_prefs";
  if (f.matchCount > 0) return "matches";
  return "cv_improve";
}

/** The single prompt for each state. Kept short: one sentence and one link. */
export const CAREER_PROMPTS: Readonly<Record<CareerState, { text: string; href: string; cta: string }>> = {
  anonymous: { text: "Build a CV that gets read, and find jobs that fit your skills.", href: "/services", cta: "Explore CV and career help" },
  employer: { text: "Post a role and reach job seekers in Kenya.", href: "/employer/dashboard", cta: "Open your employer dashboard" },
  cv_order_pending: { text: "Your CV order is in progress.", href: "/my-space", cta: "Check your CV order" },
  no_cv: { text: "Create your first CV.", href: "/services", cta: "Create your CV" },
  cv_completed: { text: "Your CV is ready. Explore jobs that match your profile.", href: "/jobs", cta: "See matching jobs" },
  no_career_prefs: { text: "Choose career interests to improve your job matches.", href: "/explore-services", cta: "Choose career interests" },
  matches: { text: "", href: "/jobs", cta: "See all matches" },
  cv_improve: { text: "Improve your CV or check its status.", href: "/services", cta: "Improve your CV" },
};

/** Text for the match state, with the count. Never shows more than one number. */
export function matchPrompt(count: number): string {
  return count === 1 ? "1 job matches your interests." : `${count} jobs match your interests.`;
}
