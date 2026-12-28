import { renderMarkdownSafe } from "./markdown-safe";
import { SeoQualityPanel } from "@/components/seo-quality-panel";
/**
 * Markdown editor with live preview + image slots for Ledgerline stories.
 * Supports both URL paste and direct file upload (admin-togglable).
 */
import { useMemo, useState, useRef } from "react";

const areaClass =
  "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none font-mono text-sm";
const btnLine =
  "inline-flex h-9 items-center justify-center border border-ink bg-card px-3 text-xs font-semibold text-ink disabled:opacity-50";

/** Minimal safe Markdown → HTML for preview (headings, bold, italic, lists, links, images, code, paragraphs). */
export function renderMarkdown(src: string): string {
  return renderMarkdownSafe(src);
}

type Props = {
  value: string;
  onChange: (value: string) => void;
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
  /** Desk/admin only — authors never see SEO gate noise */
  showSeoGate?: boolean;
  maxPhotos?: number;
  allowVideos?: boolean;
  videoUrl?: string;
  onVideoChange?: (url: string) => void;
  disabled?: boolean;
  /** Admin-controlled: allow pasting external image URLs */
  allowImageUrls?: boolean;
  /** Admin-controlled: allow direct file upload to S3-compatible storage */
  allowImageUploads?: boolean;
  /** Max upload size in MB (from LedgerlinePress settings) */
  maxUploadMb?: number;
};

export function MarkdownEditor({
  value,
  onChange,
  photos,
  onPhotosChange,
  showSeoGate = false,
  maxPhotos = 3,
  allowVideos = false,
  videoUrl = "",
  onVideoChange,
  disabled = false,
  allowImageUrls = true,
  allowImageUploads = true,
  maxUploadMb = 4, // device upload works with or without S3
}: Props) {
  const [tab, setTab] = useState<"write" | "preview" | "split">("split");
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const previewHtml = useMemo(() => renderMarkdown(value), [value]);
  const canAddMore = photos.length < maxPhotos;

  function insert(snippet: string, selectHint?: string) {
    if (disabled) return;
    const el = document.getElementById("md-body") as HTMLTextAreaElement | null;
    if (!el) {
      onChange(value + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = value.slice(0, start) + snippet + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + (selectHint ? snippet.indexOf(selectHint) : snippet.length);
      el.setSelectionRange(pos, pos + (selectHint ? selectHint.length : 0));
    });
  }

  function wrapSelection(prefix: string, suffix: string, placeholder: string) {
    if (disabled) return;
    const el = document.getElementById("md-body") as HTMLTextAreaElement | null;
    if (!el) {
      onChange(value + prefix + placeholder + suffix);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const inner = selected || placeholder;
    const snippet = prefix + inner + suffix;
    const next = value.slice(0, start) + snippet + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      if (selected) {
        el.setSelectionRange(start, start + snippet.length);
      } else {
        const i = start + prefix.length;
        el.setSelectionRange(i, i + placeholder.length);
      }
    });
  }

  function addPhotoUrl(url: string, alt = "image") {
    if (!url || !canAddMore) return;
    const clean = url.trim();
    if (
      !clean.startsWith("http://") &&
      !clean.startsWith("https://") &&
      !clean.startsWith("data:") &&
      !clean.startsWith("/api/media/") &&
      !clean.startsWith("/uploads/")
    ) {
      alert("Please enter a valid image URL (https://… or uploaded media path).");
      return;
    }
    onPhotosChange([...photos, clean].slice(0, maxPhotos));
    // Attached images appear in the gallery below — do not dump markdown into the body.
  }

  function addUrlFromInput() {
    if (!allowImageUrls || disabled || !urlInput.trim()) return;
    addPhotoUrl(urlInput.trim());
    setUrlInput("");
  }

  async function onFile(files: FileList | null) {
    if (!files || disabled || !allowImageUploads) return;
    const remaining = maxPhotos - photos.length;
    const list = Array.from(files).slice(0, remaining);
    const maxBytes = maxUploadMb * 1024 * 1024;

    for (const file of list) {
      if (!file.type.startsWith("image/")) {
        alert("Only image files are allowed.");
        continue;
      }
      if (file.size > maxBytes) {
        alert(`Image too large (max ${maxUploadMb} MB).`);
        continue;
      }
      setUploading(true);
      try {
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Failed to read file"));
          reader.readAsDataURL(file);
        });
        let finalUrl = "";
        try {
          const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
          const { uploadImageFn } = await import("@/lib/news/api-functions");
          const result = await uploadImageFn({
            data: { keepName: true,
              fileName: file.name,
              contentType: file.type,
              base64Data: base64,
            },
          });
          if (result?.url) finalUrl = result.url;
        } catch (upErr) {
          const msg = upErr instanceof Error ? upErr.message : "Could not store image.";
          throw new Error(
            /sign in|unauthorized/i.test(msg)
              ? "Could not store image. Sign in and try again."
              : msg,
          );
        }
        if (!finalUrl) throw new Error("Upload did not return a URL.");
        onPhotosChange([...photos, finalUrl].slice(0, maxPhotos));
        // Visual gallery only — published story uses the photos array / hero image.
      } catch (e) {
        alert(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    }
  }

  function removePhoto(i: number) {
    onPhotosChange(photos.filter((_, idx) => idx !== i));
  }

  return (
    <div className="space-y-3">
      {showSeoGate ? (
        <SeoQualityPanel title={value.slice(0, 90)} summary={value.slice(0, 180)} body={value} imageUrl={photos[0]} />
      ) : null}
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border border-line bg-card p-1">
        <button type="button" className={btnLine} disabled={disabled} onClick={() => wrapSelection("**", "**", "bold")} title="Bold">
          B
        </button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => wrapSelection("*", "*", "italic")} title="Italic">
          I
        </button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n## Heading\n", "Heading")} title="Heading">
          H
        </button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n- list item\n", "list item")} title="List">
          • List
        </button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n> quote\n", "quote")} title="Quote">
          “
        </button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("[link text](https://)", "link text")} title="Link">
          Link
        </button>
        {allowImageUploads && (
          <button
            type="button"
            className={btnLine}
            disabled={disabled || !canAddMore || uploading}
            onClick={() => fileRef.current?.click()}
            title="Upload image"
          >
            {uploading ? "Uploading…" : `Upload (${photos.length}/${maxPhotos})`}
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          /* Opens phone camera/gallery on mobile */
          className="hidden"
          onChange={(e) => {
            void onFile(e.target.files);
            e.target.value = "";
          }}
        />
        <span className="ml-auto flex gap-1">
          {(["write", "split", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={btnLine + (tab === t ? " bg-ink text-paper" : "")}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </span>
      </div>

      {/* Editor + preview */}
      <div className={tab === "split" ? "grid gap-3 lg:grid-cols-2" : "grid gap-3"}>
        {(tab === "write" || tab === "split") && (
          <textarea
            id="md-body"
            className={areaClass + " min-h-[22rem]"}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            placeholder={"Write your story… Use the toolbar for Bold, Heading, and lists. Tap 📷 to attach photos from your phone."}
          />
        )}
        {(tab === "preview" || tab === "split") && (
          <div
            className="story-body min-h-[22rem] border border-line bg-card px-4 py-3 text-base leading-relaxed"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        )}
      </div>

      {/* Photos — phone camera/gallery first */}
      {(allowImageUrls || allowImageUploads) && (
        <div>
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-mute">
                Photos
              </p>
              <p className="text-[11px] text-mute">
                {photos.length}/{maxPhotos} · Open your phone gallery or camera to attach photos
              </p>
            </div>
          </div>

          {allowImageUploads && canAddMore && !disabled && (
            <div className="mb-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={btnLine + " h-11 rounded-lg bg-claret px-4 text-white"}
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? "Uploading…" : "📷 Choose photos from phone"}
              </button>
            </div>
          )}

          {allowImageUrls && canAddMore && !disabled && (
            <details className="mb-3">
              <summary className="cursor-pointer text-xs font-semibold text-mute">Optional: paste image URL instead</summary>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  className="h-10 flex-1 rounded-lg border border-line bg-card px-3 text-sm text-ink outline-none focus:border-claret"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrlFromInput())}
                  placeholder="https://… image URL"
                />
                <button type="button" className={btnLine + " h-10 shrink-0 rounded-lg"} onClick={addUrlFromInput} disabled={!urlInput.trim()}>
                  Add URL
                </button>
              </div>
            </details>
          )}

          <div className="flex flex-wrap gap-3">
            {photos.map((src, i) => (
              <div key={i} className="relative h-24 w-32 overflow-hidden border border-line">
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  className="absolute right-1 top-1 bg-ink/80 px-1.5 text-xs text-paper"
                  onClick={() => removePhoto(i)}
                  disabled={disabled}
                >
                  ×
                </button>
              </div>
            ))}
            {allowImageUploads && canAddMore && !disabled && (
              <button
                type="button"
                className="flex h-24 w-32 items-center justify-center border border-dashed border-line text-sm text-mute hover:border-ink"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? "…" : "+ Upload"}
              </button>
            )}
          </div>
          <p className="mt-1 text-xs text-mute">
            {allowImageUploads
              ? `Attached images appear here immediately as previews (max ${maxUploadMb} MB each). They are saved with your story — not as raw markdown in the body.`
              : allowImageUrls
                ? "Paste an image URL to attach a preview."
                : "Image attachments are disabled."}
          </p>
        </div>
      )}

      {/* Video */}
      {allowVideos && onVideoChange && (
        <div>
          <p className="mb-1 text-xs font-semibold tracking-widest text-mute uppercase">Video URL (optional)</p>
          <input
            className="h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none"
            value={videoUrl}
            disabled={disabled}
            onChange={(e) => onVideoChange(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=… or direct mp4"
          />
        </div>
      )}

      <style>{`
        .md-pre { background: #f4f1ea; padding: 0.75rem; overflow-x: auto; margin: 0.75rem 0; font-size: 0.9rem; }
        .md-code { background: #f4f1ea; padding: 0.1em 0.35em; font-size: 0.9em; }
        .md-img { max-width: 100%; height: auto; margin: 0.75rem 0; display: block; }
        .md-link { color: #8B1A2B; text-decoration: underline; }
        .md-ul { padding-left: 1.25rem; margin: 0.5rem 0; list-style: disc; }
        .md-quote { border-left: 3px solid #8B1A2B; padding-left: 0.75rem; color: #5c5346; margin: 0.75rem 0; }
        .md-hr { border: none; border-top: 1px solid #d4cfc4; margin: 1rem 0; }
        .story-body h1, .story-body h2, .story-body h3 { font-family: Georgia, serif; margin: 1rem 0 0.4rem; }
        .story-body p { margin: 0.6rem 0; }
      `}</style>
    </div>
  );
}
