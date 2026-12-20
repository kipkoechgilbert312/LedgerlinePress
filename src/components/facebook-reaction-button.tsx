/**
 * Facebook-style Like button: click = like; long-press / hover = emoji reaction tray.
 */
import { useCallback, useEffect, useRef, useState } from "react";

export const FB_REACTIONS = [
  { id: "like", emoji: "👍", label: "Like", color: "#2078f4" },
  { id: "love", emoji: "❤️", label: "Love", color: "#f33e58" },
  { id: "haha", emoji: "😂", label: "Haha", color: "#f7b125" },
  { id: "wow", emoji: "😮", label: "Wow", color: "#f7b125" },
  { id: "sad", emoji: "😢", label: "Sad", color: "#f7b125" },
  { id: "angry", emoji: "😡", label: "Angry", color: "#e9710f" },
] as const;

export type FbReactionId = (typeof FB_REACTIONS)[number]["id"];

export function FacebookReactionButton({
  current,
  count = 0,
  onReact,
  disabled,
  size = "md",
}: {
  current?: string | null;
  count?: number;
  onReact: (reaction: FbReactionId | "like") => void;
  disabled?: boolean;
  size?: "sm" | "md";
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  const active = FB_REACTIONS.find((r) => r.id === current) || null;

  const clearTimer = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const startLong = useCallback(() => {
    clearTimer();
    timer.current = setTimeout(() => setOpen(true), 420);
  }, []);

  const endLong = useCallback(() => {
    clearTimer();
  }, []);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const pad = size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm";

  return (
    <div ref={wrap} className="relative inline-flex">
      {open ? (
        <div
          className="absolute bottom-full left-0 z-30 mb-2 flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1.5 shadow-xl"
          role="listbox"
          aria-label="Choose reaction"
        >
          {FB_REACTIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              role="option"
              title={r.label}
              className="flex h-10 w-10 items-center justify-center rounded-full text-2xl transition hover:scale-125 hover:bg-slate-100"
              onClick={() => {
                onReact(r.id);
                setOpen(false);
              }}
            >
              {r.emoji}
            </button>
          ))}
        </div>
      ) : null}

      <button
        type="button"
        disabled={disabled}
        className={
          "inline-flex items-center gap-1.5 rounded-lg font-semibold transition select-none " +
          pad +
          " " +
          (active
            ? "bg-blue-50"
            : "text-slate-500 hover:bg-slate-100")
        }
        style={active ? { color: active.color } : undefined}
        onClick={() => {
          if (open) return;
          onReact((active?.id as FbReactionId) || "like");
        }}
        onMouseDown={startLong}
        onMouseUp={endLong}
        onMouseLeave={endLong}
        onTouchStart={startLong}
        onTouchEnd={endLong}
        onContextMenu={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
        aria-pressed={!!active}
      >
        <span aria-hidden>{active ? active.emoji : "👍"}</span>
        <span>{active ? active.label : "Like"}</span>
        {count > 0 ? <span className="text-slate-500 font-normal">{count}</span> : null}
      </button>
    </div>
  );
}
