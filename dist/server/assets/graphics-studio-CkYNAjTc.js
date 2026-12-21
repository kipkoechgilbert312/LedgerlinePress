import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
//#region src/components/graphics-studio.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var DEFAULT_BRAND = {
	siteName: "Ledgerline",
	logoUrl: "",
	primaryColor: "#c41e3a",
	socialLine: "f  X  in  yt  @ledgerline",
	website: "www.ledgerline.news",
	smsLine: ""
};
function GraphicsStudio({ brand: brandIn }) {
	const brand = {
		...DEFAULT_BRAND,
		...brandIn
	};
	const canvasRef = (0, import_react.useRef)(null);
	const [template, setTemplate] = (0, import_react.useState)("alert");
	const [bgUrl, setBgUrl] = (0, import_react.useState)("");
	const [bgFile, setBgFile] = (0, import_react.useState)("");
	const [headline, setHeadline] = (0, import_react.useState)("EBOLA ALERT");
	const [kicker, setKicker] = (0, import_react.useState)("NEWS ALERT");
	const [body, setBody] = (0, import_react.useState)("Kenya confirms four new cases, bringing the national tally to seven; Health Ministry says the new infections include three health workers.");
	const [quote, setQuote] = (0, import_react.useState)("Niliona mwingine anaitwa Mr. Empty alienda kulaunch chama inaitwa The Empty Party…");
	const [attribution, setAttribution] = (0, import_react.useState)("President Dr.William Ruto");
	const [location, setLocation] = (0, import_react.useState)("West Pokot");
	const [dateLabel, setDateLabel] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric"
	}));
	const [icon, setIcon] = (0, import_react.useState)("biohazard");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const bg = bgFile || bgUrl;
	(0, import_react.useEffect)(() => {
		draw();
	}, [
		template,
		bg,
		headline,
		kicker,
		body,
		quote,
		attribution,
		location,
		dateLabel,
		icon,
		brand.logoUrl,
		brand.siteName
	]);
	async function loadImage(src) {
		if (!src) return null;
		return new Promise((resolve) => {
			const img = new Image();
			img.crossOrigin = "anonymous";
			img.onload = () => resolve(img);
			img.onerror = () => resolve(null);
			img.src = src;
		});
	}
	function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 12) {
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
			} else line = test;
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
		const img = await loadImage(bg);
		if (img) {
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
		if (template === "alert" || template === "breaking") {
			const g = ctx.createLinearGradient(0, H * .35, 0, H);
			g.addColorStop(0, "rgba(0,0,0,0)");
			g.addColorStop(.45, "rgba(0,0,0,0.55)");
			g.addColorStop(1, "rgba(0,0,0,0.92)");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, W, H);
		} else if (template === "quote") {
			ctx.fillStyle = "rgba(0,0,0,0.45)";
			ctx.fillRect(0, 0, W, H);
		} else {
			const g = ctx.createLinearGradient(0, H * .5, 0, H);
			g.addColorStop(0, "rgba(0,0,0,0)");
			g.addColorStop(1, "rgba(0,0,0,0.85)");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, W, H);
		}
		const logo = await loadImage(brand.logoUrl);
		if (logo) {
			const lh = 64;
			const lw = logo.width / logo.height * lh;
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
			if (icon === "biohazard" || icon === "warning") {
				ctx.save();
				ctx.translate(W / 2, 280);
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
			ctx.fillStyle = template === "breaking" ? "#ff2222" : "#e10600";
			ctx.font = "900 92px Impact, Arial Black, sans-serif";
			ctx.textAlign = "center";
			wrapText(ctx, headline.toUpperCase(), W / 2, icon !== "none" ? 460 : 360, 980, 96, 3);
			ctx.textAlign = "start";
			const cardY = 620;
			const cardH = 280;
			ctx.fillStyle = "rgba(12,12,12,0.88)";
			ctx.fillRect(48, cardY, 984, cardH);
			ctx.fillStyle = brand.primaryColor || "#e85d04";
			ctx.fillRect(48, cardY, 16, cardH);
			ctx.fillStyle = brand.primaryColor || "#e85d04";
			ctx.font = "800 28px system-ui, sans-serif";
			ctx.fillText(kicker.toUpperCase(), 88, 668);
			ctx.fillStyle = "#ffffff";
			ctx.font = "600 34px Georgia, serif";
			wrapText(ctx, body, 88, 720, 900, 42, 5);
		} else if (template === "quote") {
			ctx.fillStyle = brand.primaryColor || "#e85d04";
			ctx.font = "900 120px Georgia, serif";
			ctx.fillText("“", 80, 320);
			ctx.fillStyle = "#ffffff";
			ctx.font = "600 40px Georgia, serif";
			const endY = wrapText(ctx, quote, 100, 380, 880, 52, 8);
			ctx.fillStyle = "rgba(255,255,255,0.95)";
			ctx.font = "italic 28px Georgia, serif";
			ctx.fillText(attribution, 100, endY + 40);
			if (location) {
				ctx.fillStyle = "rgba(255,255,255,0.7)";
				ctx.font = "24px system-ui, sans-serif";
				ctx.fillText(`~ ${location} ~`, 100, endY + 80);
			}
		} else {
			ctx.fillStyle = "#ffffff";
			ctx.font = "800 48px Georgia, serif";
			wrapText(ctx, headline, 64, 800, 952, 56, 3);
			ctx.fillStyle = "rgba(255,255,255,0.9)";
			ctx.font = "400 28px system-ui, sans-serif";
			wrapText(ctx, body, 64, 940, 952, 36, 3);
		}
		ctx.fillStyle = "rgba(0,0,0,0.55)";
		ctx.fillRect(0, 992, W, 88);
		ctx.fillStyle = "#ffffff";
		ctx.font = "500 22px system-ui, sans-serif";
		ctx.fillText(brand.socialLine, 48, 1044);
		ctx.textAlign = "right";
		const foot = [brand.website, brand.smsLine].filter(Boolean).join("  |  ");
		ctx.fillText(foot, 1032, 1044);
		ctx.textAlign = "start";
	}
	function onFile(file) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-8 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-3xl",
					children: "Graphics studio"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "Create shareable news cards (alert, quote, breaking). Upload a photo, add text, export PNG with logo and social handles — similar to digital TV graphics."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Template",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: inputClass,
						value: template,
						onChange: (e) => setTemplate(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "alert",
								children: "News alert (icon + red headline)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "breaking",
								children: "Breaking"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "quote",
								children: "Quote over photo"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "photo_caption",
								children: "Photo + caption"
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Background image URL",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						value: bgUrl,
						onChange: (e) => setBgUrl(e.target.value),
						placeholder: "https://…"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Or upload image",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: "image/*",
						className: "text-sm",
						onChange: (e) => onFile(e.target.files?.[0] || null)
					})
				}),
				(template === "alert" || template === "breaking" || template === "photo_caption") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Headline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
							value: headline,
							onChange: (e) => setHeadline(e.target.value)
						})
					}),
					(template === "alert" || template === "breaking") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Kicker (e.g. NEWS ALERT)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
							value: kicker,
							onChange: (e) => setKicker(e.target.value)
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Icon",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
							value: icon,
							onChange: (e) => setIcon(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "biohazard",
									children: "Biohazard"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "warning",
									children: "Warning"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "none",
									children: "None"
								})
							]
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Body / caption",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none",
							rows: 4,
							value: body,
							onChange: (e) => setBody(e.target.value)
						})
					})
				] }),
				template === "quote" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Quote",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none",
							rows: 5,
							value: quote,
							onChange: (e) => setQuote(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Attribution",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
							value: attribution,
							onChange: (e) => setAttribution(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Location / context",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
							value: location,
							onChange: (e) => setLocation(e.target.value)
						})
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Date label",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						value: dateLabel,
						onChange: (e) => setDateLabel(e.target.value)
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void draw(),
						children: "Refresh preview"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled: busy,
						onClick: download,
						children: "Download PNG"
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-2 text-xs font-semibold uppercase tracking-wider text-mute",
			children: "Preview (1080×1080)"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
			ref: canvasRef,
			className: "w-full max-w-xl border border-line bg-ink shadow-lg",
			style: { aspectRatio: "1 / 1" }
		})] })]
	});
}
//#endregion
export { GraphicsStudio };

//# sourceMappingURL=graphics-studio-CkYNAjTc.js.map