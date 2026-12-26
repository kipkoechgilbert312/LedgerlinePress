/**
 * Rotates the order of homepage widget blocks each rotation bucket
 * so elections, promoted, hope-related, jobs, revenue, etc. all surface
 * near the top across different visits — nothing permanently buried.
 */
import { useMemo, useState, useEffect } from "react";
import { TeamFavoritesStrip } from "@/components/football-widgets";
import { PollWidget } from "@/components/poll-widget";
import { ElectionPollsHome } from "@/components/election-polls-home";
import { PromotedPostsStrip } from "@/components/promoted-posts-strip";
import { HomepageRevenueWidgets } from "@/components/homepage-revenue-widgets";
import { HomepageHabitStack } from "@/components/homepage-habit-widgets";
import { HomepageEmployerStrip } from "@/components/homepage-employer-strip";
import { PredictionsStrip } from "@/components/predictions-strip";
import {
  HOME_WIDGET_ORDER,
  rotateArray,
  rotationSeed,
  type WidgetBlockId,
} from "@/lib/news/fair-home-rotation";


function renderBlock(id: WidgetBlockId) {
  switch (id) {
    case "community_network":
      // Homepage promo card removed — use top nav (/reporters) + footer join link
      return null;
    case "promoted":
      return <PromotedPostsStrip key={id} />;
    case "team":
      return <TeamFavoritesStrip key={id} />;
    case "elections":
      return (
        <div key={id} className="mx-auto max-w-7xl px-3 sm:px-4">
          <ElectionPollsHome />
        </div>
      );
    case "predictions":
      return (
        <div key={id} className="mx-auto max-w-7xl px-3 sm:px-4">
          <PredictionsStrip placement="home" />
        </div>
      );
    case "habit":
      return (
        <div key={id} className="mx-auto max-w-7xl px-3 sm:px-4">
          <HomepageHabitStack />
        </div>
      );
    case "employer":
      return (
        <div key={id} className="mx-auto max-w-7xl px-3 sm:px-4">
          <HomepageEmployerStrip />
        </div>
      );
    case "revenue":
      return (
        <div key={id} className="mx-auto max-w-7xl px-3 sm:px-4">
          <HomepageRevenueWidgets />
        </div>
      );
    case "poll":
      return (
        <div key={id} className="mx-auto max-w-7xl px-3 sm:px-4">
          <PollWidget />
        </div>
      );
    default:
      return null;
  }
}

export function RotatingHomeWidgets() {
  // Start from a fixed seed so server HTML matches the first client render; rotate after mount.
  const [seed, setSeed] = useState(0);
  useEffect(() => {
    setSeed(rotationSeed());
    const t = window.setInterval(() => setSeed(rotationSeed()), 60_000);
    return () => clearInterval(t);
  }, []);

  const order = useMemo(() => rotateArray([...HOME_WIDGET_ORDER], seed), [seed]);

  return <div className="space-y-2 py-2">{order.map((id) => renderBlock(id))}</div>;
}
