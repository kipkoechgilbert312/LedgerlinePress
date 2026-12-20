/**
 * Device fingerprint for anti-double-voting.
 * Prefer WebAuthn userVerification when available; always produce a stable hash
 * from browser signals so the same device is recognized across sessions.
 */

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback non-crypto hash
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (Math.imul(31, h) + input.charCodeAt(i)) | 0;
  return "x" + Math.abs(h).toString(16);
}

function canvasFingerprint(): string {
  try {
    const c = document.createElement("canvas");
    c.width = 240;
    c.height = 60;
    const ctx = c.getContext("2d");
    if (!ctx) return "nocanvas";
    ctx.textBaseline = "top";
    ctx.font = "14px 'Arial'";
    ctx.fillStyle = "#f60";
    ctx.fillRect(0, 0, 120, 30);
    ctx.fillStyle = "#069";
    ctx.fillText("Ledgerline poll fp", 2, 15);
    ctx.strokeStyle = "#ff0";
    ctx.strokeRect(10, 5, 100, 40);
    return c.toDataURL().slice(-64);
  } catch {
    return "canvas-err";
  }
}

/** Prompt platform authenticator (fingerprint / face / PIN) when available. */
export async function requestBiometricPresence(pollId: string): Promise<{
  ok: boolean;
  mode: "webauthn" | "fallback";
  message?: string;
}> {
  if (typeof window === "undefined" || !window.PublicKeyCredential) {
    return { ok: true, mode: "fallback", message: "Biometric API unavailable; using device fingerprint." };
  }
  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    // discovery / user verification without storing a permanent credential
    await navigator.credentials.get({
      publicKey: {
        challenge,
        timeout: 60000,
        userVerification: "required",
        rpId: window.location.hostname,
        allowCredentials: [],
      },
    } as CredentialRequestOptions);
    return { ok: true, mode: "webauthn" };
  } catch (e: any) {
    // NotAllowedError / empty allowCredentials often fails — fall back to soft prompt
    const name = e?.name || "";
    if (name === "NotAllowedError") {
      return { ok: false, mode: "webauthn", message: "Fingerprint / biometric cancelled. Try again to vote." };
    }
    // Many browsers reject empty allowCredentials — treat as soft fallback
    return {
      ok: true,
      mode: "fallback",
      message: "Using device fingerprint (platform authenticator not available for this site).",
    };
  }
}

export async function getDeviceFingerprint(pollId: string): Promise<{
  hash: string;
  hint: string;
}> {
  if (typeof window === "undefined") {
    return { hash: "", hint: "ssr" };
  }
  const parts = [
    pollId,
    navigator.userAgent || "",
    navigator.language || "",
    String(screen.width) + "x" + String(screen.height),
    String(screen.colorDepth || ""),
    Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    canvasFingerprint(),
    String((navigator as any).deviceMemory || ""),
    String(navigator.hardwareConcurrency || ""),
  ];
  // Persist per-browser salt so reinstall-ish still sticky within localStorage lifetime
  let salt = localStorage.getItem("ll-poll-fp-salt");
  if (!salt) {
    salt = crypto.randomUUID();
    localStorage.setItem("ll-poll-fp-salt", salt);
  }
  parts.push(salt);
  const hash = await sha256Hex(parts.join("|"));
  const hint = `${navigator.platform || "web"} · ${screen.width}x${screen.height}`;
  return { hash, hint };
}
