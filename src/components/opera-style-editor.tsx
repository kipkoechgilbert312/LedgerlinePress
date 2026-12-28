/**
 * Opera Mini Hub–style article editor:
 * clean title field, simple formatting toolbar (H1 H2 B I link image),
 * large content area, single/triple thumbs, topic — no Markdown asterisks/## in the UI.
 * Output is sanitized HTML (semantic tags only) so the front page never shows ## or **.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { uploadImageFn } from "@/lib/news/image-upload";
import { fileToBase64 } from "@/lib/client/file-to-base64";

function sanitizeHtml(html: string): string {
  if (typeof document === "undefined") {
    return html
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      .replace(/ on\w+="[^"]*"/gi, "");
  }
  const div = document.createElement("div");
  div.innerHTML = html;
  div.querySelectorAll("script, style, iframe, object, embed").forEach((n) => n.remove());
  div.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((attr) => {
      if (attr.name.startsWith("on") || attr.name === "style") el.removeAttribute(attr.name);
    });
  });
  return div.innerHTML;
}

/** Convert paste that includes markdown markers into clean text */
function stripMarkdownArtifacts(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
}

export function OperaStyleEditor({
  title,
  onTitleChange,
  value,
  onChange,
  placeholder = "Add content…",
  disabled,
  onUploadImage,
}: {
  title?: string;
  onTitleChange?: (v: string) => void;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  onUploadImage?: (url: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    if (ref.current.innerHTML !== value) {
      ref.current.innerHTML = value || "";
    }
  }, [value]);

  const emit = useCallback(() => {
    if (!ref.current) return;
    onChange(sanitizeHtml(ref.current.innerHTML));
  }, [onChange]);

  function cmd(command: string, val?: string) {
    if (disabled) return;
    document.execCommand(command, false, val);
    ref.current?.focus();
    emit();
  }

  async function onFiles(files: FileList | null) {
    if (!files?.length || disabled) return;
    setUploading(true);
    try {
      for (const file of Array.from(files).slice(0, 6)) {
        if (!file.type.startsWith("image/")) continue;
        // FileReader avoids "Maximum call stack size exceeded" on large phone photos
        const b64 = await fileToBase64(file);
        const res = await uploadImageFn({
          data: { keepName: true,
            fileName: file.name,
            contentType: file.type || "image/jpeg",
            base64Data: b64,
          },
        } as any);
        const url = (res as any)?.url || (res as any)?.publicUrl;
        if (url) {
          document.execCommand("insertImage", false, url);
          onUploadImage?.(url);
          emit();
        }
      }
    } catch (e) {
      console.error(e);
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      {onTitleChange != null ? (
        <input
          className="w-full border-b border-line px-4 py-3 text-lg font-medium text-ink outline-none placeholder:text-mute"
          placeholder="Add title to your article…"
          value={title || ""}
          onChange={(e) => onTitleChange(e.target.value)}
          disabled={disabled}
        />
      ) : null}

      <div className="flex flex-wrap gap-1 border-b border-line bg-[#fafafa] px-2 py-1.5">
        {[
          { label: "H1", action: () => cmd("formatBlock", "h1") },
          { label: "H2", action: () => cmd("formatBlock", "h2") },
          { label: "B", action: () => cmd("bold"), className: "font-bold" },
          { label: "I", action: () => cmd("italic"), className: "italic" },
          { label: "• List", action: () => cmd("insertUnorderedList") },
          { label: "1. List", action: () => cmd("insertOrderedList") },
          {
            label: "Link",
            action: () => {
              const u = prompt("Link URL");
              if (u) cmd("createLink", u);
            },
          },
          {
            label: uploading ? "…" : "📷",
            action: () => fileRef.current?.click(),
          },
        ].map((b) => (
          <button
            key={b.label}
            type="button"
            disabled={disabled}
            className={
              "rounded px-2.5 py-1 text-xs font-semibold text-[#444] hover:bg-white " +
              (b.className || "")
            }
            onClick={b.action}
          >
            {b.label}
          </button>
        ))}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif"
          multiple
          className="hidden"
          onChange={(e) => void onFiles(e.target.files)}
        />
      </div>

      <div
        ref={ref}
        contentEditable={!disabled}
        className="story-body min-h-[220px] px-4 py-3 text-[15px] leading-relaxed text-ink outline-none empty:before:pointer-events-none empty:before:text-mute empty:before:content-[attr(data-placeholder)]"
        data-placeholder={placeholder}
        onInput={emit}
        onPaste={(e) => {
          e.preventDefault();
          const text = e.clipboardData.getData("text/plain");
          document.execCommand("insertText", false, stripMarkdownArtifacts(text));
          emit();
        }}
        suppressContentEditableWarning
      />
    </div>
  );
}

export function OperaThumbPicker({
  mode,
  onModeChange,
  photos,
  onPhotosChange,
  max = 3,
  disabled,
}: {
  mode: "single" | "triple";
  onModeChange: (m: "single" | "triple") => void;
  photos: string[];
  onPhotosChange: (p: string[]) => void;
  max?: number;
  disabled?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const slots = mode === "triple" ? 3 : 1;

  const [activeSlot, setActiveSlot] = useState(0);

  async function onFiles(files: FileList | null) {
    if (!files?.length || disabled) return;
    setUploading(true);
    try {
      const next = Array.from({ length: slots }, (_, i) => photos[i] || "");
      let slot = Math.min(activeSlot, slots - 1);
      // Prefer first empty slot when not explicitly replacing
      if (next[slot]) {
        const empty = next.findIndex((x) => !x);
        if (empty >= 0) slot = empty;
      }
      for (const file of Array.from(files)) {
        if (slot >= slots) break;
        if (!file.type.startsWith("image/")) continue;
        const localUrl = URL.createObjectURL(file);
        next[slot] = localUrl;
        onPhotosChange([...next]);
        try {
          const b64 = await fileToBase64(file);
          const res = await uploadImageFn({
            data: { keepName: true, fileName: file.name, contentType: file.type || "image/jpeg", base64Data: b64 },
          } as any);
          const url = (res as any)?.url || (res as any)?.publicUrl;
          if (url) {
            try {
              URL.revokeObjectURL(localUrl);
            } catch {
              /* */
            }
            next[slot] = url;
            onPhotosChange([...next]);
          }
        } catch (upErr) {
          console.warn("image upload", upErr);
        }
        slot += 1;
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4 text-sm">
        <span className="font-medium text-ink">Thumbs</span>
        <label className="flex items-center gap-1.5">
          <input
            type="radio"
            checked={mode === "single"}
            onChange={() => onModeChange("single")}
            disabled={disabled}
          />
          Single
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="radio"
            checked={mode === "triple"}
            onChange={() => onModeChange("triple")}
            disabled={disabled}
          />
          Triple
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: slots }).map((_, i) => (
          <button
            key={i}
            type="button"
            disabled={disabled || uploading}
            onClick={() => {
              setActiveSlot(i);
              fileRef.current?.click();
            }}
            className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border border-dashed border-line bg-[#fafafa] text-2xl text-mute hover:border-claret"
          >
            {photos[i] ? (
              <img src={photos[i]} alt="" className="h-full w-full object-cover" />
            ) : (
              <span>{uploading ? "…" : "+"}</span>
            )}
          </button>
        ))}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif"
        multiple={mode === "triple"}
        className="hidden"
        onChange={(e) => void onFiles(e.target.files)}
      />
      <p className="text-[11px] text-mute">
        Tap + to choose from your phone gallery (or take a new photo). Gallery opens first — no forced camera.
      </p>
    </div>
  );
}
