import { imageSettingsFn } from "@/lib/security/security-admin";

/** Resize and re-encode to WebP in the browser. Returns the original if that is not smaller. */
export async function compressImage(file: File): Promise<File> {
  // GIFs may be animated, so leave them alone.
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const { imageMaxWidth, imageQuality } = await imageSettingsFn();
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, imageMaxWidth / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/webp", imageQuality / 100),
    );
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}
