/**
 * Camera scanner for check-in at the gate. Uses the browser's built-in barcode detector
 * (Chrome and Edge on Android and desktop). Where it is not available, the organiser types
 * the code instead, and the screen says so.
 */
import { useEffect, useRef, useState } from "react";

type Detector = { detect: (src: ImageBitmapSource) => Promise<{ rawValue: string }[]> };

export function QrScanner({ onCode }: { onCode: (code: string) => void }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [active, setActive] = useState(false);
  const [note, setNote] = useState("");
  const supported = typeof window !== "undefined" && "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia;

  useEffect(() => {
    if (!active || !supported) return;
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    let stopped = false;
    const BD = (window as any).BarcodeDetector;
    const detector: Detector = new BD({ formats: ["qr_code"] });
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (stopped || !videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        timer = setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return;
          try {
            const hits = await detector.detect(videoRef.current);
            if (hits[0]?.rawValue) {
              onCode(hits[0].rawValue);
              setNote("Code read. Check it in below.");
              setActive(false);
            }
          } catch {
            /* a frame that cannot be read is skipped */
          }
        }, 400);
      } catch {
        setNote("The camera could not be started. Type the code instead.");
        setActive(false);
      }
    })();
    return () => {
      stopped = true;
      if (timer) clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [active, supported, onCode]);

  if (!supported) {
    return <p className="text-xs text-slate-500">Camera scanning is not available in this browser. Type the ticket code instead.</p>;
  }
  return (
    <div className="space-y-2">
      {active ? (
        <video ref={videoRef} muted playsInline className="w-full max-w-xs rounded-lg bg-black" aria-label="Camera for scanning tickets" />
      ) : null}
      <button type="button" className="rounded-lg border px-3 py-1.5 text-sm font-semibold" onClick={() => { setNote(""); setActive((a) => !a); }}>
        {active ? "Stop scanning" : "Scan a ticket QR code"}
      </button>
      {note ? <p role="status" className="text-xs text-slate-600">{note}</p> : null}
    </div>
  );
}
