import { useRef, useState } from "react";
import { compressImage } from "@/lib/client/compress-image";
import { inputClass, btnLine } from "@/components/ui";

/**
 * Paste a URL or upload from phone/computer.
 * Always stores via server (local public/uploads or optional S3) — never temporary data URLs.
 */
export function ImageUploadField({
  value,
  onChange,
  label = "Image",
  disabled = false,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  disabled?: boolean;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(picked: File | null) {
    if (!picked || disabled) return;
    let file: File = picked;
    if (!file.type.startsWith("image/")) {
      setNote("Only image files are allowed (JPG, PNG, WebP, GIF or AVIF). SVG files are not accepted.");
      return;
    }
    setBusy(true);
    file = await compressImage(file);
    setBusy(false);
    if (file.size > 8 * 1024 * 1024) {
      setNote("Maximum size is 8 MB.");
      return;
    }
    setBusy(true);
    setNote("");
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read file"));
        reader.readAsDataURL(file);
      });
      const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      const { uploadImageFn } = await import("@/lib/news/api-functions");
      const result = await uploadImageFn({
        data: {
          fileName: file.name || "photo.jpg",
          contentType: file.type || "image/jpeg",
          base64Data: base64,
        },
      });
      if (!result?.url) throw new Error("Upload did not return a URL.");
      onChange(result.url);
      setNote("Image attached.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Upload failed.";
      setNote(
        /sign in|unauthorized/i.test(msg)
          ? "Could not store image. Sign in and try again."
          : msg,
      );
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2.5 rounded-xl border border-line bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-semibold text-ink">{label}</label>
        {value ? (
          <button
            type="button"
            className="text-xs font-medium text-mute hover:text-claret"
            disabled={disabled}
            onClick={() => onChange("")}
          >
            Remove
          </button>
        ) : null}
      </div>
      {value ? (
        <div className="overflow-hidden rounded-lg border border-line bg-paper p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" decoding="async" src={value} alt="" className="mx-auto h-16 max-w-full object-contain" />
        </div>
      ) : null}
      <input
        className={inputClass + " h-10 w-full"}
        placeholder="https://… image URL (optional)"
        disabled={disabled || busy}
        value={value.startsWith("data:") ? "" : value}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif"
          className="hidden"
          disabled={disabled || busy}
          onChange={(e) => void onFile(e.target.files?.[0] || null)}
        />
        <button
          type="button"
          className={btnLine + " h-9 rounded-lg text-xs"}
          disabled={disabled || busy}
          onClick={() => fileRef.current?.click()}
        >
          {busy ? "Uploading…" : "Upload JPG / PNG from phone or computer"}
        </button>
      </div>
      {note ? <p className="text-xs text-mute">{note}</p> : null}
    </div>
  );
}
