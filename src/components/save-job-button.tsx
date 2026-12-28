/** Save or unsave one job on a card. Shown only to signed-in readers (the parent decides). */
export function SaveJobButton({ jobId, saved, onToggle }: { jobId: string; saved: boolean; onToggle: (jobId: string, saved: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove this job from saved jobs" : "Save this job"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle(jobId, !saved);
      }}
      className={"rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm " + (saved ? "bg-emerald-600 text-white" : "bg-white/95 text-neutral-900 hover:bg-rose-700 hover:text-white")}
    >
      {saved ? "Saved" : "Save"}
    </button>
  );
}
