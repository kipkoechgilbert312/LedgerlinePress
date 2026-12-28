/**
 * Image picker with two clear choices: pick a file already on the device (gallery,
 * files, downloads), or take a new photo with the camera. Choosing a file never opens
 * the camera. The camera is only used when the organiser asks for it.
 */
export function ImageSourceInput({
  label,
  disabled,
  onFile,
  allowMultiple = false,
}: {
  label: string;
  disabled?: boolean;
  onFile: (files: File[]) => void;
  allowMultiple?: boolean;
}) {
  const base = "inline-flex cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50";
  const off = disabled ? " pointer-events-none opacity-50" : "";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className={base + off}>
        Choose image from device
        <input
          type="file"
          accept="image/*"
          multiple={allowMultiple}
          className="sr-only"
          aria-label={`${label}: choose image from device`}
          disabled={disabled}
          onChange={(e) => {
            const files = Array.from(e.target.files || []) as File[];
            e.target.value = "";
            if (files.length) onFile(files);
          }}
        />
      </label>
      <label className={base + off}>
        Take a photo
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          aria-label={`${label}: take a photo with the camera`}
          disabled={disabled}
          onChange={(e) => {
            const files = Array.from(e.target.files || []) as File[];
            e.target.value = "";
            if (files.length) onFile(files);
          }}
        />
      </label>
    </div>
  );
}
