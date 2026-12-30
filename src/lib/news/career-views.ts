export type CardView = "seeker" | "employer" | "organiser";

export const VIEW_LABELS: Record<CardView, string> = { seeker: "Job seeker", employer: "Employer", organiser: "Organiser" };

/** Views a signed-in person may switch between. The first one is shown by default. */
export function cardViews(roles: readonly string[]): CardView[] {
  const views: CardView[] = roles.includes("employer") ? ["employer", "seeker"] : ["seeker"];
  if (roles.includes("organiser")) views.push("organiser");
  return views;
}
