/**
 * Profile photo — full or half (upper body crop style).
 * Only the member's profile picture is shown on stories; post body images are separate and admin-gated.
 */
type Props = {
  src?: string | null;
  name?: string;
  style?: "full" | "half";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  verified?: boolean;
};

const sizes = {
  sm: "h-9 w-9 text-xs",
  md: "h-14 w-14 text-lg",
  lg: "h-16 w-16 text-xl",
  xl: "h-24 w-24 text-2xl",
};

export function ProfileAvatar({
  src,
  name = "?",
  style = "half",
  size = "md",
  className = "",
  verified = false,
}: Props) {
  const box = sizes[size] || sizes.md;
  const rounded = style === "full" ? "rounded-2xl" : "rounded-full";
  const objectPos = style === "half" ? "object-[center_20%]" : "object-cover";

  return (
    <div className={`relative shrink-0 ${box} ${className}`}>
      <div className={`h-full w-full overflow-hidden bg-sand ${rounded}`}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={name}
            className={`h-full w-full object-cover ${objectPos}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-semibold text-mute">
            {(name || "?")[0]?.toUpperCase()}
          </div>
        )}
      </div>
      {verified ? (
        <span
          className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-claret text-[9px] text-white"
          title="Verified by LedgerlinePress"
        >
          ✓
        </span>
      ) : null}
    </div>
  );
}
