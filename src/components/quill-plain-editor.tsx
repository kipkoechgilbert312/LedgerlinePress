/**
 * Quill-style toolbar editor that stores **plain text only** (no HTML tags).
 * Admin can enable/disable via enabledEditors including "quill".
 */
import { useRef, useState } from "react";
import { areaClass, btnLine, inputClass } from "@/components/ui";

function stripHtml(s: string): string {
  return s
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd();
}

export function QuillPlainEditor({
  value,
  onChange,
  disabled,
  photos = [],
  onPhotosChange,
  maxPhotos = 12,
  allowImageUrls = true,
  allowImageUploads = true,
  maxUploadMb = 4,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  photos?: string[];
  onPhotosChange?: (photos: string[]) => void;
  maxPhotos?: number;
  allowImageUrls?: boolean;
  allowImageUploads?: boolean;
  maxUploadMb?: number;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const canAdd = (photos?.length || 0) < maxPhotos;

  function insertAround(before: string, after: string, placeholder = "") {
    if (disabled) return;
    const el = taRef.current;
    if (!el) {
      onChange(value + before + placeholder + after);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(stripHtml(next));
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + before.length + selected.length + after.length;
      el.setSelectionRange(pos, pos);
    });
  }

  function onPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain") || stripHtml(e.clipboardData.getData("text/html") || "");
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(stripHtml(next));
  }

  async function onFiles(files: FileList | null) {
    if (!files || !onPhotosChange || !allowImageUploads || disabled) return;
    setUploading(true);
    try {
      const next = [...(photos || [])];
      for (const file of Array.from(files)) {
        if (next.length >= maxPhotos) break;
        if (!file.type.startsWith("image/")) continue;
        if (file.size > maxUploadMb * 1024 * 1024) continue;
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ""));
          r.onerror = () => reject(new Error("read failed"));
          r.readAsDataURL(file);
        });
        const { uploadImageFn } = await import("@/lib/news/api-functions");
        const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
        const result = await uploadImageFn({
          data: { keepName: true,
            fileName: file.name || "photo.jpg",
            contentType: file.type || "image/jpeg",
            base64Data,
          },
        });
        if (!(result as any)?.url) throw new Error("Upload failed");
        next.push((result as any).url);
      }
      onPhotosChange(next.slice(0, maxPhotos));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        {[
          { label: "B", title: "Bold (plain markers)", fn: () => insertAround("**", "**", "bold") },
          { label: "I", title: "Italic", fn: () => insertAround("_", "_", "italic") },
          { label: "H2", title: "Heading", fn: () => insertAround("\n## ", "\n", "Heading") },
          { label: "• List", title: "Bullet", fn: () => insertAround("\n- ", "\n", "item") },
          { label: "Quote", title: "Quote", fn: () => insertAround("\n> ", "\n", "quote") },
        ].map((b) => (
          <button key={b.label} type="button" className={btnLine + " px-2 py-1 text-xs"} disabled={disabled} onClick={b.fn} title={b.title}>
            {b.label}
          </button>
        ))}
        {allowImageUploads && onPhotosChange ? (
          <button
            type="button"
            className={btnLine + " px-2 py-1 text-xs"}
            disabled={disabled || !canAdd || uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? "Uploading…" : `📷 Attach (${photos.length}/${maxPhotos})`}
          </button>
        ) : null}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif"
          multiple
          className="hidden"
          onChange={(e) => {
            void onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      <textarea
        ref={taRef}
        className={areaClass + " min-h-[280px] font-serif text-lg"}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(stripHtml(e.target.value))}
        onPaste={onPaste}
        placeholder="Write your story… HTML is stripped. Attach images from your phone below — previews appear before you submit."
      />
      <p className="text-xs text-mute">
        Quill-style editor stores plain text only (no HTML tags). Images are attached separately and shown as previews before publish.
      </p>
      {onPhotosChange ? (
        <div className="space-y-2 rounded-xl border border-line bg-card p-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-mute">
            Attached images · {photos.length}/{maxPhotos} (visible before submit)
          </p>
          {allowImageUrls && canAdd && !disabled ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className={inputClass}
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Optional image URL"
              />
              <button
                type="button"
                className={btnLine}
                onClick={() => {
                  const u = urlInput.trim();
                  if (!u) return;
                  onPhotosChange([...(photos || []), u].slice(0, maxPhotos));
                  setUrlInput("");
                }}
              >
                Add URL
              </button>
            </div>
          ) : null}
          {photos.length ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {photos.map((src, i) => (
                <div key={src + i} className="relative overflow-hidden rounded-lg border border-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-28 w-full object-cover" />
                  {!disabled ? (
                    <button
                      type="button"
                      className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white"
                      onClick={() => onPhotosChange(photos.filter((_, j) => j !== i))}
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-mute">No images yet. Use Attach from phone or paste a URL.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
