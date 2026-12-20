import type { AudioData } from "@/lib/news/varient-parity";

export function AudioPlayer({ audio }: { audio: AudioData }) {
  if (!audio?.url) return null;
  const mins = audio.durationSec ? Math.floor(audio.durationSec / 60) : 0;
  const secs = audio.durationSec ? audio.durationSec % 60 : 0;
  return (
    <div className="my-6 overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex items-center gap-4 border-b border-line bg-claret/10 px-4 py-3">
        {audio.coverImage ? (
          <img src={audio.coverImage} alt="" className="h-14 w-14 rounded object-cover" />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded bg-claret/20 text-2xl">♪</div>
        )}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-claret">Audio</p>
          <p className="font-serif text-lg font-semibold">{audio.title || "Listen"}</p>
          {audio.durationSec > 0 ? (
            <p className="text-xs text-mute">
              {mins}:{String(secs).padStart(2, "0")}
            </p>
          ) : null}
        </div>
      </div>
      <div className="p-4">
        <audio controls preload="metadata" className="w-full" src={audio.url}>
          Your browser does not support the audio element.
        </audio>
      </div>
      {audio.transcript ? (
        <details className="border-t border-line px-4 py-3 text-sm">
          <summary className="cursor-pointer font-medium">Transcript</summary>
          <div className="mt-2 whitespace-pre-wrap text-mute">{audio.transcript}</div>
        </details>
      ) : null}
    </div>
  );
}
