import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { r as previewAuthFetchOptions, t as authClient } from "./client-y9ixMd4p.js";
import { n as SiteFrame } from "./site-frame-B55LzZUp.js";
//#region src/components/employer-register-panel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var COUNTRIES = [
	"Kenya",
	"Uganda",
	"Tanzania",
	"Rwanda",
	"Ethiopia",
	"Nigeria",
	"Ghana",
	"South Africa",
	"United States",
	"United Kingdom",
	"Other"
];
var INDUSTRIES = [
	"Technology",
	"Media & Publishing",
	"Finance",
	"Healthcare",
	"Education",
	"Retail",
	"Manufacturing",
	"Agriculture",
	"Government / NGO",
	"Other"
];
function EmployerRegisterPanel() {
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPw, setShowPw] = (0, import_react.useState)(false);
	const [companyName, setCompanyName] = (0, import_react.useState)("");
	const [website, setWebsite] = (0, import_react.useState)("");
	const [country, setCountry] = (0, import_react.useState)("Kenya");
	const [industry, setIndustry] = (0, import_react.useState)("");
	const [regNumber, setRegNumber] = (0, import_react.useState)("");
	const [authorized, setAuthorized] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(false);
	async function onSubmit(e) {
		e.preventDefault();
		setError("");
		if (!authorized) {
			setError("Confirm that you are authorized to represent this organization.");
			return;
		}
		if (!companyName.trim()) {
			setError("Company or organization name is required.");
			return;
		}
		if (password.length < 8) {
			setError("Use a password of at least 8 characters (12+ recommended).");
			return;
		}
		setBusy(true);
		try {
			const fetchOptions = previewAuthFetchOptions();
			const em = email.trim();
			const displayName = name.trim() || companyName.trim() || em.split("@")[0] || "Employer";
			const result = await authClient.signUp.email({
				email: em,
				password,
				name: displayName,
				fetchOptions
			});
			let linkedExisting = false;
			if (result.error) {
				const msg = String(result.error.message || "").toLowerCase();
				if (/already|exist|registered|taken|unique|in use|USER_ALREADY|duplicate/i.test(msg)) {
					const login = await authClient.signIn.email({
						email: em,
						password,
						fetchOptions
					}).catch(() => null);
					if (login && !login.error) linkedExisting = true;
					else {
						setError("This email already has a LedgerlinePress account. Enter the same password to enable the employer pathway, or reset your password.");
						setBusy(false);
						return;
					}
				} else {
					setError(result.error.message || "Could not create account.");
					setBusy(false);
					return;
				}
			}
			try {
				const { ensureProfileFn } = await import("./api-functions-Bm_HFQTF.js").then((n) => n.r);
				await ensureProfileFn({ data: {
					preferredRole: "employer",
					countryCode: country === "Kenya" ? "KE" : country.slice(0, 2).toUpperCase()
				} });
			} catch {}
			try {
				const { saveEmployerProfileFn } = await import("./employer-dashboard-function-BAtA3Egu.js").then((n) => n.p);
				await saveEmployerProfileFn({ data: {
					companyName: companyName.trim(),
					website: website.trim(),
					country,
					about: industry ? `Industry: ${industry}` : "",
					socialJson: JSON.stringify({
						industry,
						registrationNumber: regNumber.trim()
					})
				} });
			} catch {
				try {
					if (typeof sessionStorage !== "undefined") sessionStorage.setItem("ll-employer-company", JSON.stringify({
						companyName: companyName.trim(),
						website: website.trim(),
						country,
						industry,
						regNumber: regNumber.trim()
					}));
				} catch {}
			}
			setDone(true);
			const next = `/login/employer?registered=1${linkedExisting ? "&linked=1" : ""}`;
			try {
				await authClient.signOut({ fetchOptions: { onSuccess: () => {} } });
			} catch {}
			try {
				if (typeof sessionStorage !== "undefined") {
					sessionStorage.removeItem("ledgerline-auth.bearer-token");
					sessionStorage.removeItem("ll-dash-warm");
					sessionStorage.setItem("ll-preferred-role", "employer");
					sessionStorage.setItem("ll-employer-just-registered", "1");
				}
				if (typeof localStorage !== "undefined") {
					const keys = Object.keys(localStorage);
					for (const k of keys) if (/auth|session|token|better-auth|ledgerline/i.test(k)) try {
						localStorage.removeItem(k);
					} catch {}
				}
			} catch {}
			window.setTimeout(() => {
				window.location.replace(next);
			}, 900);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Registration failed.");
		} finally {
			setBusy(false);
		}
	}
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600",
				children: "✓"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-wider text-teal-700",
				children: "CareerBridge"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-2xl text-slate-900",
				children: "Employer application submitted"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-slate-600",
				children: "Your employer account is ready. You must sign in on the employer login form to open your hiring dashboard. Redirecting you now…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: `/login/employer?registered=1`,
				className: btnClass + " mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-teal-700 text-base font-semibold",
				children: "Continue to Employer sign in"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-slate-500",
				children: "If you are not redirected automatically, use the button above."
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto w-full max-w-lg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl border border-slate-200 bg-white px-6 py-8 shadow-sm sm:px-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-700 text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							width: "22",
							height: "22",
							viewBox: "0 0 24 24",
							fill: "none",
							"aria-hidden": true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6",
								stroke: "currentColor",
								strokeWidth: "1.8",
								strokeLinecap: "round",
								strokeLinejoin: "round"
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl",
						children: "Hire with LedgerlinePress"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-slate-600",
						children: "Create your employer account and connect with talent."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs font-medium text-emerald-700",
						children: "Separate employer experience"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-6",
				onSubmit,
				children: [
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800",
						role: "alert",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-sm font-semibold text-slate-900",
						children: "Your account"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Contact person's full name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " h-11 w-full",
									value: name,
									onChange: (e) => setName(e.target.value),
									placeholder: "Your full name",
									autoComplete: "name",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Business email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " h-11 w-full",
									type: "email",
									value: email,
									onChange: (e) => setEmail(e.target.value),
									placeholder: "you@company.com",
									autoComplete: "email",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " h-11 w-full pr-12",
										type: showPw ? "text" : "password",
										value: password,
										onChange: (e) => setPassword(e.target.value),
										placeholder: "Create a secure password",
										autoComplete: "new-password",
										required: true,
										minLength: 8
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500",
										onClick: () => setShowPw((v) => !v),
										children: showPw ? "Hide" : "Show"
									})]
								})]
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-sm font-semibold text-slate-900",
						children: "Company information"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Company or organization name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " h-11 w-full",
									value: companyName,
									onChange: (e) => setCompanyName(e.target.value),
									placeholder: "Enter organization name",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Company website"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " h-11 w-full",
									type: "url",
									value: website,
									onChange: (e) => setWebsite(e.target.value),
									placeholder: "https://www.example.com"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Country"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: inputClass + " h-11 w-full",
									value: country,
									onChange: (e) => setCountry(e.target.value),
									children: COUNTRIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c,
										children: c
									}, c))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Industry"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: inputClass + " h-11 w-full",
									value: industry,
									onChange: (e) => setIndustry(e.target.value),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Select industry"
									}), INDUSTRIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c,
										children: c
									}, c))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Company registration number (where applicable)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " h-11 w-full",
									value: regNumber,
									onChange: (e) => setRegNumber(e.target.value),
									placeholder: "Enter registration number"
								})]
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-start gap-2 text-sm text-slate-700",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							className: "mt-1",
							checked: authorized,
							onChange: (e) => setAuthorized(e.target.checked)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "I confirm that I am authorized to represent this organization." })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: btnClass + " h-12 w-full rounded-xl bg-slate-900 text-base font-semibold",
						children: busy ? "Submitting…" : "Submit employer application"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-xs text-slate-500",
						children: "Employer accounts are subject to verification and approval."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-center text-sm text-slate-600",
						children: [
							"Already registered?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login/employer",
								className: "font-semibold text-teal-800 underline",
								children: "Employer sign in"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-center text-xs text-slate-400",
						children: [
							"Not hiring?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register",
								className: "underline",
								children: "Create a reader or contributor account"
							})
						]
					})
				]
			})]
		})
	});
}
//#endregion
//#region src/routes/register/employer.tsx?tsr-split=component
function Page() {
	const [enabled, setEnabled] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const { adminListFeatureRegistryFn } = await import("./phase2-completion-function-AyIU1Aii.js").then((n) => n.d).catch(() => ({ adminListFeatureRegistryFn: null }));
				if (adminListFeatureRegistryFn) {}
			} catch {}
			try {
				const mod = await import("./api-functions-Bm_HFQTF.js").then((n) => n.r);
				const home = await mod.getHomeFn?.() || await mod.getHome?.();
				const features = home?.chrome?.features || home?.features || [];
				const row = Array.isArray(features) ? features.find((f) => f.key === "employer_registration" || f.key === "employer_reg") : null;
				if (row && row.enabled === false) {
					setEnabled(false);
					return;
				}
				if (home?.chrome?.employerRegistrationEnabled === false) {
					setEnabled(false);
					return;
				}
			} catch {}
			setEnabled(true);
		})();
	}, []);
	if (enabled === null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-sm text-slate-500",
		children: "Checking registration…"
	}) });
	if (!enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-bold uppercase tracking-widest text-teal-700",
				children: "CareerBridge"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-2xl text-slate-900",
				children: "Employer registration closed"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-slate-600",
				children: "Public employer registration is currently disabled by LedgerlinePress. Contact support or sign in if you already have an employer account."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap justify-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login/employer",
					className: "inline-flex h-11 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white",
					children: "Employer sign in"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "inline-flex h-11 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold",
					children: "Back to home"
				})]
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "border-b border-teal-100 bg-gradient-to-b from-teal-50/80 to-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold uppercase tracking-[0.2em] text-teal-700",
					children: "CareerBridge"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-3xl text-slate-900 sm:text-4xl",
					children: "Employer registration"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-2xl text-sm text-slate-600",
					children: "This form is only for hiring companies. Authors, reporters, and subscribers must use their own registration pages. After you register you will be taken to the employer sign-in form so you can open your hiring dashboard."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm text-slate-500",
					children: [
						"Already registered?",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login/employer",
							className: "font-semibold text-teal-800 underline",
							children: "Employer sign in"
						})
					]
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-5xl px-4 py-8 pb-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmployerRegisterPanel, {})
	})] });
}
//#endregion
export { Page as component };

//# sourceMappingURL=employer-B_KwWHHS.js.map