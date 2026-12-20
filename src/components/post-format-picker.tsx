/**
 * Varient-style post format chooser.
 * Writers pick a format before composing (article, gallery, video, audio, recipe, quiz, event, sorted list).
 */
import type { ReactNode } from "react";

export type PostFormatId =
  | "article"
  | "gallery"
  | "video"
  | "audio"
  | "recipe"
  | "trivia_quiz"
  | "personality_quiz"
  | "poll"
  | "event"
  | "sorted_list"
  | "table_of_contents";

export type PostFormatDef = {
  id: PostFormatId;
  title: string;
  description: string;
  icon: string;
  enabled?: boolean;
};

export const DEFAULT_POST_FORMATS: PostFormatDef[] = [
  {
    id: "article",
    title: "Article",
    description: "Standard news story with rich text, images, and SEO fields.",
    icon: "📰",
  },
  {
    id: "gallery",
    title: "Gallery",
    description: "Photo album with captions and lightbox on the public page.",
    icon: "🖼️",
  },
  {
    id: "video",
    title: "Video",
    description: "Embed YouTube/Vimeo or upload a video URL with summary.",
    icon: "🎬",
  },
  {
    id: "audio",
    title: "Audio",
    description: "Podcast or audio story with player and transcript.",
    icon: "🎧",
  },
  {
    id: "recipe",
    title: "Recipe",
    description: "Ingredients, steps, and Google Recipe structured data.",
    icon: "🍳",
  },
  {
    id: "trivia_quiz",
    title: "Trivia quiz",
    description: "Multiple-choice quiz with scores and explanations.",
    icon: "❓",
  },
  {
    id: "personality_quiz",
    title: "Personality quiz",
    description: "Scored outcomes mapped to personality results.",
    icon: "🧠",
  },
  {
    id: "poll",
    title: "Poll",
    description: "Single or multi-option poll for readers to vote.",
    icon: "📊",
  },
  {
    id: "event",
    title: "Event",
    description: "Date, location, speakers, and optional registration.",
    icon: "📅",
  },
  {
    id: "sorted_list",
    title: "Sorted list",
    description: "Numbered listicle with optional images per item.",
    icon: "📋",
  },
  {
    id: "table_of_contents",
    title: "Table of contents",
    description: "Long-form with auto TOC from headings.",
    icon: "📑",
  },
];

export function PostFormatPicker({
  formats = DEFAULT_POST_FORMATS,
  selected,
  onSelect,
  disabled,
  title = "Choose post format",
  subtitle = "Pick the layout that matches your story. You can still edit content after choosing.",
}: {
  formats?: PostFormatDef[];
  selected?: PostFormatId | string;
  onSelect: (id: PostFormatId) => void;
  disabled?: boolean;
  title?: string;
  subtitle?: string;
}) {
  const active = formats.filter((f) => f.enabled !== false);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-xl font-bold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-mute">{subtitle}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {active.map((f) => {
          const isSelected = selected === f.id;
          return (
            <button
              key={f.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(f.id)}
              className={
                "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition " +
                (isSelected
                  ? "border-claret bg-claret/5 ring-2 ring-claret/30"
                  : "border-line bg-card hover:border-ink/40")
              }
            >
              <span className="text-2xl" aria-hidden>
                {f.icon}
              </span>
              <span className="font-semibold text-ink">{f.title}</span>
              <span className="text-xs leading-relaxed text-mute">{f.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PostFormatBadge({
  format,
  formats = DEFAULT_POST_FORMATS,
}: {
  format: string;
  formats?: PostFormatDef[];
}): ReactNode {
  const def = formats.find((f) => f.id === format);
  if (!def) return <span className="text-xs text-mute">{format}</span>;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2 py-0.5 text-xs font-medium text-ink">
      <span aria-hidden>{def.icon}</span>
      {def.title}
    </span>
  );
}
