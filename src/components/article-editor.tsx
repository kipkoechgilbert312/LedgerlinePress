/**
 * Admin-enabled article editors: markdown | richtext | block
 * Full formatting toolbar, image upload from device,
 * optional AI writer trigger, media strip, headings/lists/links/quote/code/HR
 * without forcing authors to type markdown asterisks.
 * Content remains Markdown-compatible for front-end rendering and SEO.
 */
import { useMemo, useState, useRef, useCallback } from "react";
import { MarkdownEditor } from "@/components/markdown-editor";
import { TinyMceEditor } from "@/components/tinymce-editor";
import { QuillPlainEditor } from "@/components/quill-plain-editor";
import { Field, inputClass, areaClass } from "@/components/ui";

export type EditorType = "markdown" | "richtext" | "block" | "tinymce" | "quill";

type MediaProps = {
  photos?: string[];
  onPhotosChange?: (photos: string[]) => void;
  maxPhotos?: number;
  allowVideos?: boolean;
  videoUrl?: string;
  onVideoChange?: (url: string) => void;
  allowImageUrls?: boolean;
  allowImageUploads?: boolean;
  maxUploadMb?: number;
};

export function ArticleEditor({
  value,
  onChange,
  enabledEditors = ["markdown"],
  preferred = "markdown",
  disabled,
  onEditorTypeChange,
  photos = [],
  onPhotosChange,
  maxPhotos = 8,
  allowVideos = false,
  videoUrl = "",
  onVideoChange,
  allowImageUrls = true,
  allowImageUploads = true,
  maxUploadMb = 4,
  onAiWriter,
}: {
  value: string;
  onChange: (v: string) => void;
  enabledEditors?: string[];
  preferred?: string;
  disabled?: boolean;
  onEditorTypeChange?: (t: EditorType) => void;
  /** Opens AI writer modal (Varient parity) when provided */
  onAiWriter?: () => void;
} & MediaProps) {
  const allowed = useMemo(() => {
    const list = (enabledEditors || []).filter((e) =>
      ["markdown", "richtext", "block", "tinymce", "quill"].includes(e),
    ) as EditorType[];
    return list.length ? list : (["markdown"] as EditorType[]);
  }, [enabledEditors]);

  const [mode, setMode] = useState<EditorType>(
    allowed.includes(preferred as EditorType) ? (preferred as EditorType) : allowed[0],
  );

  function switchMode(m: EditorType) {
    setMode(m);
    onEditorTypeChange?.(m);
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {allowed.length > 1
          ? allowed.map((m) => (
              <button
                key={m}
                type="button"
                disabled={disabled}
                className={
                  "border px-2 py-1 font-semibold " +
                  (mode === m ? "border-claret text-claret" : "border-line text-mute")
                }
                onClick={() => switchMode(m)}
              >
                {m === "markdown" ? "Markdown" : m === "richtext" ? "Rich text" : m === "tinymce" ? "TinyMCE" : m === "quill" ? "Quill" : "Block"}
              </button>
            ))
          : null}
        {onAiWriter ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onAiWriter}
            className="ml-auto border border-claret bg-claret/10 px-2 py-1 font-semibold text-claret"
            title="Generate or improve content with AI"
          >
            ✨ AI Writer
          </button>
        ) : null}
      </div>

      {mode === "markdown" ? (
        <MarkdownEditor
          value={value}
          onChange={onChange}
          disabled={disabled}
          photos={photos}
          onPhotosChange={onPhotosChange || (() => {})}
          maxPhotos={maxPhotos}
          allowVideos={allowVideos}
          videoUrl={videoUrl}
          onVideoChange={onVideoChange}
          allowImageUrls={allowImageUrls}
          allowImageUploads={allowImageUploads}
          maxUploadMb={maxUploadMb}
        />
      ) : null}

      {mode === "richtext" ? (
        <RichTextEditor
          value={value}
          onChange={onChange}
          disabled={disabled}
          photos={photos}
          onPhotosChange={onPhotosChange}
          maxPhotos={maxPhotos}
          allowImageUrls={allowImageUrls}
          allowImageUploads={allowImageUploads}
          maxUploadMb={maxUploadMb}
        />
      ) : null}

      {mode === "quill" ? (
        <QuillPlainEditor
          value={value}
          onChange={onChange}
          disabled={disabled}
          photos={photos}
          onPhotosChange={onPhotosChange}
          maxPhotos={maxPhotos}
          allowImageUrls={allowImageUrls}
          allowImageUploads={allowImageUploads}
          maxUploadMb={maxUploadMb}
        />
      ) : null}

      {mode === "block" ? (
        <BlockEditor
          value={value}
          onChange={onChange}
          disabled={disabled}
          photos={photos}
          onPhotosChange={onPhotosChange}
          maxPhotos={maxPhotos}
          allowImageUrls={allowImageUrls}
          allowImageUploads={allowImageUploads}
          maxUploadMb={maxUploadMb}
        />
      ) : null}

      {mode === "tinymce" ? (
        <TinyMceEditor
          value={value}
          onChange={onChange}
          disabled={disabled}
          onAiWriter={onAiWriter}
          onUploadImage={
            allowImageUploads
              ? async (file) => {
                  const reader = new FileReader();
                  const dataUrl = await new Promise<string>((resolve, reject) => {
                    reader.onload = () => resolve(String(reader.result || ""));
                    reader.onerror = () => reject(new Error("read failed"));
                    reader.readAsDataURL(file);
                  });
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
                    if (result?.url) {
                      onPhotosChange?.([...(photos || []), result.url].slice(0, maxPhotos));
                      return result.url;
                    }
                  } catch {
                    /* fall through */
                  }
                  return dataUrl;
                }
              : undefined
          }
        />
      ) : null}
    </div>
  );
}

const btnLine =
  "inline-flex h-9 items-center justify-center border border-ink bg-card px-3 text-xs font-semibold text-ink disabled:opacity-50";

/** Rich text mode: toolbar applies formatting (bold/italic/headings) without authors typing asterisks.
 * Content is still stored as Markdown-compatible text for consistent site rendering.
 * Direct image upload from device is supported.
 */
function RichTextEditor({
  value,
  onChange,
  disabled,
  photos = [],
  onPhotosChange,
  maxPhotos = 8,
  allowImageUrls = true,
  allowImageUploads = true,
  maxUploadMb = 4,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
} & MediaProps) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const canAddMore = photos.length < maxPhotos;

  function wrapSelection(prefix: string, suffix: string, placeholder: string) {
    if (disabled) return;
    const el = taRef.current;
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

  function insert(snippet: string, selectHint?: string) {
    if (disabled) return;
    const el = taRef.current;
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

  function addPhotoUrl(url: string, alt = "image") {
    if (!url || !canAddMore || !onPhotosChange) return;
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

  }

  async function onFile(files: FileList | null) {
    if (!files || disabled || !allowImageUploads || !onPhotosChange) return;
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

      } catch (e) {
        alert(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    }
  }

  function removePhoto(i: number) {
    onPhotosChange?.(photos.filter((_, idx) => idx !== i));
  }

  return (
    <div className="space-y-2">
      <div className="sticky top-0 z-10 flex flex-wrap gap-1 border border-line bg-card p-2 text-xs shadow-sm">
        <button type="button" className={btnLine} disabled={disabled} onClick={() => wrapSelection("**", "**", "bold text")} title="Bold">B</button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => wrapSelection("*", "*", "italic text")} title="Italic"><em>I</em></button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => wrapSelection("~~", "~~", "strike")} title="Strikethrough">S</button>
        <span className="mx-1 self-center text-line">|</span>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n## ", "")} title="Heading H2">H2</button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n### ", "")} title="Heading H3">H3</button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n#### ", "")} title="Heading H4">H4</button>
        <span className="mx-1 self-center text-line">|</span>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n> ", "")} title="Blockquote">“ Quote</button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => wrapSelection("`", "`", "code")} title="Inline code">Code</button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n```\ncode\n```\n", "code")} title="Code block">{"{ }"}</button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n---\n", "")} title="Horizontal rule">― HR</button>
        <span className="mx-1 self-center text-line">|</span>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => wrapSelection("[", "](https://)", "link text")} title="Link">Link</button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n- ", "")} title="Bullet list">• List</button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n1. ", "")} title="Numbered list">1. List</button>
        <button type="button" className={btnLine} disabled={disabled} onClick={() => insert("\n- [ ] ", "")} title="Checklist">☑ Task</button>
        <span className="mx-1 self-center text-line">|</span>
        {allowImageUploads && (
          <button
            type="button"
            className={btnLine}
            disabled={disabled || !canAddMore || uploading}
            onClick={() => fileRef.current?.click()}
            title="Upload image from device"
          >
            {uploading ? "Uploading…" : `📷 Image (${photos.length}/${maxPhotos})`}
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            void onFile(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      <textarea
        ref={taRef}
        className={areaClass + " min-h-[280px] font-serif text-lg"}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your article… Use the toolbar for Bold, Headings, and Images. No need to type asterisks."
      />
      <p className="text-xs text-mute">
        Rich text mode uses toolbar buttons for formatting (bold, headings, images). Content is stored as
        Markdown-compatible text for consistent rendering. Prefer Upload for images instead of pasting URLs.
      </p>

      {(allowImageUrls || allowImageUploads) && onPhotosChange && (
        <div className="mt-2 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-mute">
            Attached images · {photos.length}/{maxPhotos}
          </p>
          {allowImageUrls && canAddMore && !disabled && (
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className="h-10 flex-1 rounded-lg border border-line bg-card px-3 text-sm text-ink outline-none focus:border-claret"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addPhotoUrl(urlInput.trim()), setUrlInput(""))}
                placeholder="Optional URL only if you cannot upload from phone"
              />
              <button
                type="button"
                className={btnLine + " h-10 shrink-0 rounded-lg"}
                onClick={() => {
                  addPhotoUrl(urlInput.trim());
                  setUrlInput("");
                }}
                disabled={!urlInput.trim()}
              >
                Add URL
              </button>
            </div>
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
                {uploading ? "…" : "📷 Phone"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Block editor: paragraphs / headings / quotes / images as structured blocks → markdown.
 * Images: open phone gallery/camera. URL paste is optional only.
 * Headings and bold applied via controls — authors do not type asterisks.
 */
function BlockEditor({
  value,
  onChange,
  disabled,
  photos = [],
  onPhotosChange,
  maxPhotos = 8,
  allowImageUrls = true,
  allowImageUploads = true,
  maxUploadMb = 4,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
} & MediaProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const blocks = value
    ? value.split(/\n\n+/).map((b) => b.trim()).filter(Boolean)
    : [""];

  function updateBlock(i: number, text: string) {
    const next = [...blocks];
    next[i] = text;
    onChange(next.filter((b) => b.trim()).join("\n\n") || "");
  }

  function setBlockKind(i: number, kind: "p" | "h2" | "h3" | "quote") {
    let text = blocks[i] || "";
    text = text.replace(/^#{1,6}\s+/, "").replace(/^>\s?/, "").trim();
    if (kind === "h2") text = "## " + text;
    else if (kind === "h3") text = "### " + text;
    else if (kind === "quote") text = "> " + text;
    updateBlock(i, text || (kind === "h2" ? "## Heading" : kind === "h3" ? "### Sub-heading" : kind === "quote" ? "> Quote" : "Paragraph"));
  }

  function boldBlock(i: number) {
    let text = blocks[i] || "";
    const m = text.match(/^(#{1,6}\s+|>\s?)?(.*)$/s);
    if (!m) return;
    const prefix = m[1] || "";
    let body = (m[2] || "").trim();
    if (body.startsWith("**") && body.endsWith("**") && body.length > 4) {
      body = body.slice(2, -2);
    } else {
      body = "**" + (body || "bold text") + "**";
    }
    updateBlock(i, prefix + body);
  }

  function addBlock(kind: "p" | "h2" | "h3" | "quote" | "image") {
    if (kind === "image") {
      if (allowImageUploads) {
        fileRef.current?.click();
      } else {
        alert("Attach images using the Story images section.");
      }
      return;
    }
    const prefix =
      kind === "h2" ? "## " : kind === "h3" ? "### " : kind === "quote" ? "> " : "";
    const placeholder =
      kind === "h2" ? "Heading" : kind === "h3" ? "Sub-heading" : kind === "quote" ? "Quote text" : "New paragraph.";
    const next = [...blocks.filter(Boolean), prefix + placeholder];
    onChange(next.join("\n\n"));
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next.join("\n\n"));
  }

  function removeBlock(i: number) {
    const next = blocks.filter((_, idx) => idx !== i);
    onChange(next.join("\n\n") || "");
  }

  async function onFile(files: FileList | null) {
    if (!files || disabled || !allowImageUploads) return;
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Only image files are allowed.");
      return;
    }
    const maxBytes = maxUploadMb * 1024 * 1024;
    if (file.size > maxBytes) {
      alert(`Image too large (max ${maxUploadMb} MB).`);
      return;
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
      if (onPhotosChange && photos.length < maxPhotos) {
        onPhotosChange([...photos, finalUrl].slice(0, maxPhotos));
      } else {
        throw new Error("Photo limit reached. Remove an existing photo before uploading another.");
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function detectKind(b: string): "p" | "h2" | "h3" | "quote" | "image" {
    if (/^!\[[^\]]*\]\([^)]+\)$/.test(b.trim())) return "image";
    if (/^##\s/.test(b)) return "h2";
    if (/^###\s/.test(b)) return "h3";
    if (/^>\s?/.test(b)) return "quote";
    return "p";
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 text-xs">
        <button type="button" className="border border-line px-2 py-1" disabled={disabled} onClick={() => addBlock("p")}>
          + Paragraph
        </button>
        <button type="button" className="border border-line px-2 py-1" disabled={disabled} onClick={() => addBlock("h2")}>
          + Heading
        </button>
        <button type="button" className="border border-line px-2 py-1" disabled={disabled} onClick={() => addBlock("h3")}>
          + Sub-heading
        </button>
        <button type="button" className="border border-line px-2 py-1" disabled={disabled} onClick={() => addBlock("quote")}>
          + Quote
        </button>
        <button
          type="button"
          className="border border-line px-2 py-1 font-semibold"
          disabled={disabled || uploading || (!allowImageUploads && !allowImageUrls)}
          onClick={() => addBlock("image")}
        >
          {uploading ? "Uploading…" : "+ Image (upload)"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void onFile(e.target.files)}
        />
      </div>

      {blocks.map((b, i) => {
        const kind = detectKind(b);
        const isImage = kind === "image";
        const imgMatch = isImage ? b.match(/!\[([^\]]*)\]\(([^)]+)\)/) : null;
        return (
          <div key={i} className="border border-line p-2 rounded">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-mute">
              <span className="font-semibold text-ink">
                {kind === "h2" ? "Heading" : kind === "h3" ? "Sub-heading" : kind === "quote" ? "Quote" : kind === "image" ? "Image" : "Paragraph"}
              </span>
              {!isImage && (
                <>
                  <button type="button" className="border border-line px-1.5" disabled={disabled} onClick={() => setBlockKind(i, "p")} title="Paragraph">
                    P
                  </button>
                  <button type="button" className="border border-line px-1.5" disabled={disabled} onClick={() => setBlockKind(i, "h2")} title="Heading H2">
                    H2
                  </button>
                  <button type="button" className="border border-line px-1.5" disabled={disabled} onClick={() => setBlockKind(i, "h3")} title="Sub-heading H3">
                    H3
                  </button>
                  <button type="button" className="border border-line px-1.5" disabled={disabled} onClick={() => setBlockKind(i, "quote")} title="Quote">
                    “
                  </button>
                  <button type="button" className="border border-line px-1.5 font-bold" disabled={disabled} onClick={() => boldBlock(i)} title="Bold (no asterisks to type)">
                    B
                  </button>
                </>
              )}
              <button type="button" disabled={disabled} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button type="button" disabled={disabled} onClick={() => move(i, 1)}>
                ↓
              </button>
              <button type="button" className="text-claret" disabled={disabled} onClick={() => removeBlock(i)}>
                Remove
              </button>
            </div>
            {isImage && imgMatch ? (
              <div className="space-y-1">
                <img loading="lazy" decoding="async" src={imgMatch[2]} alt={imgMatch[1]} className="max-h-40 max-w-full rounded border border-line object-contain" />
                <p className="text-xs text-mute truncate">{imgMatch[2].startsWith("data:") ? "Local / uploaded image" : imgMatch[2]}</p>
              </div>
            ) : (
              <textarea
                className={areaClass}
                rows={kind === "h2" || kind === "h3" ? 2 : 3}
                disabled={disabled}
                value={b}
                onChange={(e) => updateBlock(i, e.target.value)}
                placeholder={
                  kind === "h2"
                    ? "Heading text (toolbar applies ## — no asterisks needed)"
                    : kind === "h3"
                      ? "Sub-heading"
                      : "Write text… Use B for bold without typing asterisks"
                }
              />
            )}
          </div>
        );
      })}
      <p className="text-xs text-mute">
        Blocks are saved as Markdown sections (headings, quotes, images) for reliable publishing and SEO.
        Use the toolbar buttons for Bold and Headings — you do not need to type asterisks. Prefer the Image upload button for attaching pictures from your device.
      </p>
    </div>
  );
}

export function SourcesEditor({
  sources,
  onChange,
  disabled,
}: {
  sources: { label: string; url: string }[];
  onChange: (s: { label: string; url: string }[]) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">Sources (optional)</p>
      <p className="text-xs text-mute">Where the reporting was found — website, Facebook page, wire, etc.</p>
      {sources.map((s, i) => (
        <div key={i} className="grid gap-2 sm:grid-cols-2">
          <input
            className={inputClass}
            placeholder="Label (e.g. Citizen Digital)"
            disabled={disabled}
            value={s.label}
            onChange={(e) => {
              const next = [...sources];
              next[i] = { ...next[i], label: e.target.value };
              onChange(next);
            }}
          />
          <input
            className={inputClass}
            placeholder="https://…"
            disabled={disabled}
            value={s.url}
            onChange={(e) => {
              const next = [...sources];
              next[i] = { ...next[i], url: e.target.value };
              onChange(next);
            }}
          />
        </div>
      ))}
      <button
        type="button"
        className="text-sm text-claret"
        disabled={disabled}
        onClick={() => onChange([...sources, { label: "", url: "" }])}
      >
        + Add source
      </button>
    </div>
  );
}
