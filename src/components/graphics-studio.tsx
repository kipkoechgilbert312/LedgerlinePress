/**
 * News graphics studio — compose alert / quote / breaking cards like TV digital posts.
 * Client-side canvas export (PNG). Branding from site settings.
 */
import { useEffect, useRef, useState } from "react";
import { btnClass, btnLine, Field, inputClass, areaClass } from "@/components/ui";

export type GraphicTemplate = "alert" | "quote" | "breaking" | "photo_caption";

type Brand = {
  siteName: string;
  logoUrl: string;
  primaryColor: string;
  socialLine: string;
  website: string;
  smsLine: string;
};

const DEFAULT_BRAND: Brand = {
  siteName: "Ledgerline",
  logoUrl: "",
  primaryColor: "#c41e3a",
  socialLine: "f  X  in  yt  @ledgerline",
  website: "www.ledgerline.news",
  smsLine: "",
};

export function GraphicsStudio({ brand: brandIn }: { brand?: Partial<Brand> }) {
  const brand = { ...DEFAULT_BRAND, ...brandIn };
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [template, setTemplate] = useState<GraphicTemplate>("alert");
  const [bgUrl, setBgUrl] = useState("");
  const [bgFile, setBgFile] = useState<string>("");
  const [headline, setHeadline] = useState("EBOLA ALERT");
  const [kicker, setKicker] = useState("NEWS ALERT");
  const [body, setBody] = useState(
    "Kenya confirms four new cases, bringing the national tally to seven; Health Ministry says the new infections include three health workers.",
  );
  const [quote, setQuote] = useState(
    "Niliona mwingine anaitwa Mr. Empty alienda kulaunch chama inaitwa The Empty Party…",
  );
  const [attribution, setAttribution] = useState("President Dr.William Ruto");
  const [location, setLocation] = useState("West Pokot");
  const [dateLabel, setDateLabel] = useState(
    new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
  );
  const [icon, setIcon] = useState<"biohazard" | "none" | "warning">("biohazard");
  const [busy, setBusy] = useState(false);

  const bg = bgFile || bgUrl;

  useEffect(() => {
    void draw();
  }, [template, bg, headline, kicker, body, quote, attribution, location, dateLabel, icon, brand.logoUrl, brand.siteName]);

  async function loadImage(src: string): Promise<HTMLImageElement | null> {
    if (!src) return null;
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    maxLines = 12,
  ) {
    const words = text.split(/\s+/);
    let line = "";
    let yy = y;
    let lines = 0;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, yy);
        line = w;
        yy += lineHeight;
        lines += 1;
        if (lines >= maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && lines < maxLines) ctx.fillText(line, x, yy);
    return yy + lineHeight;
  }

  async function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = 1080;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    const img = await loadImage(bg);
    if (img) {
      // cover
      const scale = Math.max(W / img.width, H / img.height);
      const iw = img.width * scale;
      const ih = img.height * scale;
      const ox = (W - iw) / 2;
      const oy = (H - ih) / 2;
      ctx.drawImage(img, ox, oy, iw, ih);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#1a3a5c");
      g.addColorStop(1, "#0a1628");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // Dark overlays by template
    if (template === "alert" || template === "breaking") {
      const g = ctx.createLinearGradient(0, H * 0.35, 0, H);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.45, "rgba(0,0,0,0.55)");
      g.addColorStop(1, "rgba(0,0,0,0.92)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    } else if (template === "quote") {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, 0, W, H);
    } else {
      const g = ctx.createLinearGradient(0, H * 0.5, 0, H);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,0.85)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // Logo + date top-left
    const logo = await loadImage(brand.logoUrl);
    if (logo) {
      const lh = 64;
      const lw = (logo.width / logo.height) * lh;
      ctx.drawImage(logo, 48, 40, lw, lh);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 32px Georgia, serif";
      ctx.fillText(brand.siteName, 48, 72);
    }
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.fillText(dateLabel.toUpperCase(), 48, 120);

    if (template === "alert" || template === "breaking") {
      // Icon
      if (icon === "biohazard" || icon === "warning") {
        ctx.save();
        ctx.translate(W / 2, 280);
        // triangle
        ctx.beginPath();
        ctx.moveTo(0, -110);
        ctx.lineTo(120, 100);
        ctx.lineTo(-120, 100);
        ctx.closePath();
        ctx.fillStyle = "#f5d000";
        ctx.fill();
        ctx.strokeStyle = "#111";
        ctx.lineWidth = 10;
        ctx.stroke();
        ctx.fillStyle = "#111";
        ctx.font = "bold 72px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(icon === "biohazard" ? "☣" : "!", 0, 20);
        ctx.restore();
        ctx.textAlign = "start";
        ctx.textBaseline = "alphabetic";
      }

      // Big headline
      ctx.fillStyle = template === "breaking" ? "#ff2222" : "#e10600";
      ctx.font = "900 92px Impact, Arial Black, sans-serif";
      ctx.textAlign = "center";
      wrapText(ctx, headline.toUpperCase(), W / 2, icon !== "none" ? 460 : 360, W - 100, 96, 3);
      ctx.textAlign = "start";

      // Alert card
      const cardY = 620;
      const cardH = 280;
      ctx.fillStyle = "rgba(12,12,12,0.88)";
      ctx.fillRect(48, cardY, W - 96, cardH);
      // orange bar
      ctx.fillStyle = brand.primaryColor || "#e85d04";
      ctx.fillRect(48, cardY, 16, cardH);
      ctx.fillStyle = brand.primaryColor || "#e85d04";
      ctx.font = "800 28px system-ui, sans-serif";
      ctx.fillText(kicker.toUpperCase(), 88, cardY + 48);
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 34px Georgia, serif";
      wrapText(ctx, body, 88, cardY + 100, W - 180, 42, 5);
    } else if (template === "quote") {
      ctx.fillStyle = brand.primaryColor || "#e85d04";
      ctx.font = "900 120px Georgia, serif";
      ctx.fillText("“", 80, 320);
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 40px Georgia, serif";
      const endY = wrapText(ctx, quote, 100, 380, W - 200, 52, 8);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.font = "italic 28px Georgia, serif";
      ctx.fillText(attribution, 100, endY + 40);
      if (location) {
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.font = "24px system-ui, sans-serif";
        ctx.fillText(`~ ${location} ~`, 100, endY + 80);
      }
    } else {
      // photo_caption
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 48px Georgia, serif";
      wrapText(ctx, headline, 64, H - 280, W - 128, 56, 3);
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = "400 28px system-ui, sans-serif";
      wrapText(ctx, body, 64, H - 140, W - 128, 36, 3);
    }

    // Footer social strip
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, H - 88, W, 88);
    ctx.fillStyle = "#ffffff";
    ctx.font = "500 22px system-ui, sans-serif";
    ctx.fillText(brand.socialLine, 48, H - 36);
    ctx.textAlign = "right";
    const foot = [brand.website, brand.smsLine].filter(Boolean).join("  |  ");
    ctx.fillText(foot, W - 48, H - 36);
    ctx.textAlign = "start";
  }

  function onFile(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setBgFile(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    try {
      const a = document.createElement("a");
      a.download = `ledgerline-${template}-${Date.now()}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-3">
        <h2 className="font-serif text-3xl">Graphics studio</h2>
        <p className="text-sm text-mute">
          Create shareable news cards (alert, quote, breaking). Upload a photo, add text, export PNG with logo and
          social handles — similar to digital TV graphics.
        </p>
        <Field label="Template">
          <select
            className={inputClass}
            value={template}
            onChange={(e) => setTemplate(e.target.value as GraphicTemplate)}
          >
            <option value="alert">News alert (icon + red headline)</option>
            <option value="breaking">Breaking</option>
            <option value="quote">Quote over photo</option>
            <option value="photo_caption">Photo + caption</option>
          </select>
        </Field>
        <Field label="Background image URL">
          <input className={inputClass} value={bgUrl} onChange={(e) => setBgUrl(e.target.value)} placeholder="https://…" />
        </Field>
        <Field label="Or upload image">
          <input
            type="file"
            accept="image/*"
            className="text-sm"
            onChange={(e) => onFile(e.target.files?.[0] || null)}
          />
        </Field>
        {(template === "alert" || template === "breaking" || template === "photo_caption") && (
          <>
            <Field label="Headline">
              <input className={inputClass} value={headline} onChange={(e) => setHeadline(e.target.value)} />
            </Field>
            {(template === "alert" || template === "breaking") && (
              <>
                <Field label="Kicker (e.g. NEWS ALERT)">
                  <input className={inputClass} value={kicker} onChange={(e) => setKicker(e.target.value)} />
                </Field>
                <Field label="Icon">
                  <select className={inputClass} value={icon} onChange={(e) => setIcon(e.target.value as any)}>
                    <option value="biohazard">Biohazard</option>
                    <option value="warning">Warning</option>
                    <option value="none">None</option>
                  </select>
                </Field>
              </>
            )}
            <Field label="Body / caption">
              <textarea className={areaClass} rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
            </Field>
          </>
        )}
        {template === "quote" && (
          <>
            <Field label="Quote">
              <textarea className={areaClass} rows={5} value={quote} onChange={(e) => setQuote(e.target.value)} />
            </Field>
            <Field label="Attribution">
              <input className={inputClass} value={attribution} onChange={(e) => setAttribution(e.target.value)} />
            </Field>
            <Field label="Location / context">
              <input className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)} />
            </Field>
          </>
        )}
        <Field label="Date label">
          <input className={inputClass} value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} />
        </Field>
        <div className="flex flex-wrap gap-2 pt-2">
          <button type="button" className={btnClass} disabled={busy} onClick={() => void draw()}>
            Refresh preview
          </button>
          <button type="button" className={btnLine} disabled={busy} onClick={download}>
            Download PNG
          </button>
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-mute">Preview (1080×1080)</p>
        <canvas
          ref={canvasRef}
          className="w-full max-w-xl border border-line bg-ink shadow-lg"
          style={{ aspectRatio: "1 / 1" }}
        />
      </div>
    </div>
  );
}
