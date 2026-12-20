/**
 * TinyMCE editor (Varient parity).
 * Loads self-hosted assets from /vendor/tinymce (copied from Codecanyon Varient).
 * Falls back to a plain textarea if TinyMCE fails to load.
 */
import { useEffect, useRef, useState } from "react";

type Props = {
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
  height?: number;
  /** Optional: open AI writer (Varient AI trigger) */
  onAiWriter?: () => void;
  /** Called when user picks images via TinyMCE file picker — parent should upload */
  onUploadImage?: (file: File) => Promise<string>;
};

declare global {
  interface Window {
    tinymce?: any;
  }
}

const SCRIPT_ID = "ledgerline-tinymce-script";
const BASE = "/vendor/tinymce";

function loadTinyMceScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.tinymce) return Promise.resolve();
  const existing = document.getElementById(SCRIPT_ID);
  if (existing) {
    return new Promise((resolve) => {
      const t = setInterval(() => {
        if (window.tinymce) {
          clearInterval(t);
          resolve();
        }
      }, 50);
    });
  }
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.id = SCRIPT_ID;
    s.src = `${BASE}/tinymce.min.js`;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load TinyMCE from /vendor/tinymce"));
    document.head.appendChild(s);
  });
}

export function TinyMceEditor({
  value,
  onChange,
  disabled,
  height = 420,
  onAiWriter,
  onUploadImage,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editorRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    let cancelled = false;
    let editor: any = null;

    (async () => {
      try {
        await loadTinyMceScript();
        if (cancelled || !textareaRef.current || !window.tinymce) return;

        editor = await window.tinymce.init({
          target: textareaRef.current,
          base_url: BASE,
          suffix: ".min",
          height,
          menubar: "file edit view insert format tools table help",
          plugins: [
            "advlist",
            "autolink",
            "lists",
            "link",
            "image",
            "charmap",
            "preview",
            "anchor",
            "searchreplace",
            "visualblocks",
            "code",
            "fullscreen",
            "insertdatetime",
            "media",
            "table",
            "help",
            "wordcount",
          ].join(" "),
          toolbar:
            "undo redo | blocks | bold italic underline strikethrough | " +
            "alignleft aligncenter alignright alignjustify | " +
            "bullist numlist outdent indent | link image media | " +
            "removeformat code fullscreen | aiwriter",
          content_style:
            "body { font-family: Georgia, 'Times New Roman', serif; font-size: 16px; line-height: 1.6; }",
          branding: false,
          promotion: false,
          readonly: disabled ? true : false,
          images_upload_handler: onUploadImage
            ? async (blobInfo: any) => {
                const file = blobInfo.blob() as File;
                return onUploadImage(file);
              }
            : undefined,
          setup: (ed: any) => {
            if (onAiWriter) {
              ed.ui.registry.addButton("aiwriter", {
                text: "AI Writer",
                tooltip: "Generate or improve content with AI",
                onAction: () => onAiWriter(),
              });
            }
            ed.on("change keyup", () => {
              onChange(ed.getContent());
            });
          },
        });

        // tinymce.init may return array or single
        const instance = Array.isArray(editor) ? editor[0] : editor;
        editorRef.current = instance;
        if (instance && valueRef.current) {
          instance.setContent(valueRef.current);
        }
        if (!cancelled) setReady(true);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "TinyMCE failed to load");
        }
      }
    })();

    return () => {
      cancelled = true;
      try {
        if (editorRef.current) {
          editorRef.current.destroy();
          editorRef.current = null;
        }
      } catch {
        /* ignore */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const ed = editorRef.current;
    if (!ed || !ready) return;
    const current = ed.getContent();
    if (value !== current) {
      ed.setContent(value || "");
    }
  }, [value, ready]);

  useEffect(() => {
    const ed = editorRef.current;
    if (!ed) return;
    ed.mode?.set?.(disabled ? "readonly" : "design");
  }, [disabled]);

  return (
    <div className="space-y-2">
      {error ? (
        <p className="text-xs text-amber-700">
          TinyMCE: {error}. Using plain editor. Ensure /vendor/tinymce/tinymce.min.js is served.
        </p>
      ) : null}
      <textarea
        ref={textareaRef}
        className="min-h-[280px] w-full border border-line bg-card p-3 font-serif text-lg text-ink"
        defaultValue={value}
        disabled={disabled}
        onChange={(e) => {
          if (!ready) onChange(e.target.value);
        }}
      />
      {!ready && !error ? (
        <p className="text-xs text-mute">Loading TinyMCE editor…</p>
      ) : null}
    </div>
  );
}
