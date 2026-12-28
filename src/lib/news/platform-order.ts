/**
 * Order of the four platform promo cards (strategy 5.5 and 7). A reader's role may
 * change the order, but never removes a card: every destination stays reachable.
 */

export const PLATFORM_CARDS = ["career", "biz", "tech"] as const;
export type PlatformCard = (typeof PLATFORM_CARDS)[number];

const BY_ROLE: Readonly<Record<string, readonly PlatformCard[]>> = {
  employer: ["biz", "career", "tech"],
  business_connect: ["biz", "career", "tech"],
  career_seeker: ["career", "tech", "biz"],
  community_reporter: ["tech", "biz", "career"],
  author: ["tech", "career", "biz"],
};

export function platformOrder(role: string | null | undefined): PlatformCard[] {
  const preferred = BY_ROLE[String(role || "")] ?? PLATFORM_CARDS;
  // Always every card, each exactly once, in the preferred order first.
  return [...preferred, ...PLATFORM_CARDS.filter((c) => !preferred.includes(c))];
}
