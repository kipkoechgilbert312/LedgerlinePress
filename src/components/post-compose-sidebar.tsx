/**
 * Varient-inspired post compose sidebar:
 * featured image, tags, SEO meta, schedule, visibility, category.
 */
import { Field, inputClass, areaClass } from "@/components/ui";

export type ComposeSidebarValue = {
  summary?: string;
  tags?: string;
  categoryId?: string;
  featuredImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  visibility?: "public" | "members" | "premium" | "draft";
  scheduledAt?: string;
  isBreaking?: boolean;
  isFeatured?: boolean;
  isSlider?: boolean;
  optionalUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
};

export function PostComposeSidebar({
  value,
  onChange,
  categories = [],
  disabled,
  showVideo = false,
  showAudio = false,
}: {
  value: ComposeSidebarValue;
  onChange: (patch: Partial<ComposeSidebarValue>) => void;
  categories?: { id: string; name: string }[];
  disabled?: boolean;
  showVideo?: boolean;
  showAudio?: boolean;
}) {
  const v = value || {};

  return (
    <div className="space-y-5">
      <section className="space-y-2 rounded-xl border border-line bg-card p-4">
        <h3 className="text-sm font-bold uppercase tracking-wide text-mute">Featured image</h3>
        {v.featuredImage ? (
          <div className="relative overflow-hidden rounded-lg border border-line">
            <img src={v.featuredImage} alt="" className="max-h-48 w-full object-cover" />
            <button
              type="button"
              disabled={disabled}
              className="absolute right-2 top-2 rounded bg-ink/80 px-2 py-0.5 text-xs text-paper"
              onClick={() => onChange({ featuredImage: "" })}
            >
              Remove
            </button>
          </div>
        ) : null}
        <input
          className={inputClass}
          disabled={disabled}
          placeholder="Image URL or upload from editor"
          value={v.featuredImage || ""}
          onChange={(e) => onChange({ featuredImage: e.target.value })}
        />
      </section>

      <section className="space-y-2 rounded-xl border border-line bg-card p-4">
        <h3 className="text-sm font-bold uppercase tracking-wide text-mute">Summary</h3>
        <textarea
          className={areaClass}
          rows={3}
          disabled={disabled}
          placeholder="Short description / deck for cards and SEO"
          value={v.summary || ""}
          onChange={(e) => onChange({ summary: e.target.value })}
        />
      </section>

      <section className="space-y-2 rounded-xl border border-line bg-card p-4">
        <h3 className="text-sm font-bold uppercase tracking-wide text-mute">Tags</h3>
        <input
          className={inputClass}
          disabled={disabled}
          placeholder="kenya, politics, nairobi (comma-separated)"
          value={v.tags || ""}
          onChange={(e) => onChange({ tags: e.target.value })}
        />
      </section>

      {categories.length > 0 ? (
        <section className="space-y-2 rounded-xl border border-line bg-card p-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-mute">Category</h3>
          <select
            className={inputClass}
            disabled={disabled}
            value={v.categoryId || ""}
            onChange={(e) => onChange({ categoryId: e.target.value })}
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </section>
      ) : null}

      {showVideo ? (
        <section className="space-y-2 rounded-xl border border-line bg-card p-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-mute">Video URL / embed</h3>
          <input
            className={inputClass}
            disabled={disabled}
            placeholder="https://youtube.com/watch?v=… or embed URL"
            value={v.videoUrl || ""}
            onChange={(e) => onChange({ videoUrl: e.target.value })}
          />
        </section>
      ) : null}

      {showAudio ? (
        <section className="space-y-2 rounded-xl border border-line bg-card p-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-mute">Audio URL</h3>
          <input
            className={inputClass}
            disabled={disabled}
            placeholder="https://…/episode.mp3"
            value={v.audioUrl || ""}
            onChange={(e) => onChange({ audioUrl: e.target.value })}
          />
        </section>
      ) : null}

      <section className="space-y-2 rounded-xl border border-line bg-card p-4">
        <h3 className="text-sm font-bold uppercase tracking-wide text-mute">Visibility & schedule</h3>
        <Field label="Visibility">
          <select
            className={inputClass}
            disabled={disabled}
            value={v.visibility || "public"}
            onChange={(e) =>
              onChange({
                visibility: e.target.value as ComposeSidebarValue["visibility"],
              })
            }
          >
            <option value="public">Public</option>
            <option value="members">Members only</option>
            <option value="premium">Premium / pay-per-post</option>
            <option value="draft">Draft</option>
          </select>
        </Field>
        <Field label="Schedule publish (optional)">
          <input
            type="datetime-local"
            className={inputClass}
            disabled={disabled}
            value={v.scheduledAt || ""}
            onChange={(e) => onChange({ scheduledAt: e.target.value })}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            disabled={disabled}
            checked={!!v.isBreaking}
            onChange={(e) => onChange({ isBreaking: e.target.checked })}
          />
          Breaking news
        </label>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            disabled={disabled}
            checked={!!v.isFeatured}
            onChange={(e) => onChange({ isFeatured: e.target.checked })}
          />
          Featured on home
        </label>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            disabled={disabled}
            checked={!!v.isSlider}
            onChange={(e) => onChange({ isSlider: e.target.checked })}
          />
          Include in slider
        </label>
      </section>

      <section className="space-y-2 rounded-xl border border-line bg-card p-4">
        <h3 className="text-sm font-bold uppercase tracking-wide text-mute">SEO</h3>
        <Field label="Meta title">
          <input
            className={inputClass}
            disabled={disabled}
            placeholder="Overrides page title in search results"
            value={v.metaTitle || ""}
            onChange={(e) => onChange({ metaTitle: e.target.value })}
          />
        </Field>
        <Field label="Meta description">
          <textarea
            className={areaClass}
            rows={2}
            disabled={disabled}
            placeholder="150–160 characters recommended"
            value={v.metaDescription || ""}
            onChange={(e) => onChange({ metaDescription: e.target.value })}
          />
        </Field>
        <Field label="Meta keywords">
          <input
            className={inputClass}
            disabled={disabled}
            placeholder="optional, comma-separated"
            value={v.metaKeywords || ""}
            onChange={(e) => onChange({ metaKeywords: e.target.value })}
          />
        </Field>
        <Field label="Canonical / optional URL">
          <input
            className={inputClass}
            disabled={disabled}
            placeholder="https://… (optional external canonical)"
            value={v.optionalUrl || ""}
            onChange={(e) => onChange({ optionalUrl: e.target.value })}
          />
        </Field>
      </section>
    </div>
  );
}
