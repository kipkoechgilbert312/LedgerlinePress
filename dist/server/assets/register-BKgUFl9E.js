import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { r as previewAuthFetchOptions, t as authClient } from "./client-y9ixMd4p.js";
import { a as toServiceAuthEmail, n as normalizeHumanEmail } from "./service-identity-Ckabe3pH.js";
import { n as SiteFrame } from "./site-frame-D6kHQdLt.js";
//#region src/components/create-account-panel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ACCOUNT_TYPES = [
	{
		id: "subscriber",
		title: "Reader / Subscriber",
		blurb: "Read, comment, save stories and earn when programmes allow.",
		icon: "📖",
		default: true
	},
	{
		id: "author",
		title: "Author / Writer",
		blurb: "File stories and use the writing desk.",
		icon: "✍️"
	},
	{
		id: "community_reporter",
		title: "Community Reporter",
		blurb: "Local tips and field reports.",
		icon: "📡"
	},
	{
		id: "hope_contributor",
		title: "Hope Contributor",
		blurb: "Hope and recovery stories.",
		icon: "💜"
	},
	{
		id: "heartbridge",
		title: "HeartBridge",
		blurb: "Advice Corner and member introductions.",
		icon: "❤️"
	},
	{
		id: "employer",
		title: "Employer",
		blurb: "CareerBridge hiring and applicant tools.",
		icon: "🏢"
	},
	{
		id: "career_seeker",
		title: "Job seeker",
		blurb: "Apply for jobs and manage your CV.",
		icon: "💼"
	},
	{
		id: "soko_seller",
		title: "SokoHub seller",
		blurb: "List goods and manage marketplace orders.",
		icon: "🛒"
	},
	{
		id: "savings",
		title: "Wealth Builder",
		blurb: "Fixed-term wealth products and deposits.",
		icon: "💰"
	},
	{
		id: "business_connect",
		title: "Business Connect",
		blurb: "Business listings and connections.",
		icon: "🤝"
	}
];
function CreateAccountPanel() {
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPw, setShowPw] = (0, import_react.useState)(false);
	const [accountType, setAccountType] = (0, import_react.useState)("subscriber");
	const [pitch, setPitch] = (0, import_react.useState)("");
	const [agreeTos, setAgreeTos] = (0, import_react.useState)(false);
	const [agreePrivacy, setAgreePrivacy] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(false);
	const [inviteCode, setInviteCode] = (0, import_react.useState)("");
	const [referralCode, setReferralCode] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		try {
			const sp = new URLSearchParams(window.location.search);
			const inv = (sp.get("invite") || "").trim();
			const ref = (sp.get("ref") || "").trim();
			if (inv) {
				sessionStorage.setItem("ll-invite", inv);
				setInviteCode(inv);
			} else {
				const s = sessionStorage.getItem("ll-invite") || "";
				if (s) setInviteCode(s);
			}
			if (ref) {
				sessionStorage.setItem("ll-ref", ref);
				setReferralCode(ref);
			} else {
				const s = sessionStorage.getItem("ll-ref") || "";
				if (s) setReferralCode(s);
			}
		} catch {}
	}, []);
	const needsPitch = accountType === "author" || accountType === "community_reporter" || accountType === "hope_contributor" || accountType === "heartbridge";
	async function onSubmit(e) {
		e.preventDefault();
		setError("");
		if (!agreeTos || !agreePrivacy) {
			setError("Please accept the Terms of Service and Privacy Policy.");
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
			const displayName = name.trim() || em.split("@")[0] || "Member";
			const preferredRole = accountType === "subscriber" ? "subscriber" : accountType === "author" ? "author" : accountType;
			let authEmail;
			try {
				authEmail = toServiceAuthEmail(accountType, normalizeHumanEmail(em));
			} catch (err) {
				setError(err instanceof Error ? err.message : "Enter a valid email address.");
				setBusy(false);
				return;
			}
			const result = await authClient.signUp.email({
				email: authEmail,
				password,
				name: displayName,
				fetchOptions
			});
			if (result.error) {
				const msg = String(result.error.message || "").toLowerCase();
				if (/already|exist|registered|taken|unique|in use|USER_ALREADY|duplicate/i.test(msg)) setError("An account with this email already exists for the selected service. Sign in to that service, or choose a different service pathway.");
				else setError(result.error.message || "Could not create account.");
				setBusy(false);
				return;
			}
			try {
				if (typeof sessionStorage !== "undefined" && pitch.trim()) sessionStorage.setItem(`ll-pitch-${accountType}`, pitch.trim().slice(0, 2e3));
				const { ensureProfileFn } = await import("./api-functions-DNmF6Jwo.js").then((n) => n.r);
				const ref = referralCode.trim() || (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("ll-ref") || "" : "");
				const invite = inviteCode.trim() || (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("ll-invite") || "" : "");
				try {
					if (ref) sessionStorage.setItem("ll-ref", ref);
					if (invite) sessionStorage.setItem("ll-invite", invite);
				} catch {}
				await ensureProfileFn({ data: {
					referralCode: ref,
					inviteCode: invite,
					preferredRole: preferredRole || void 0
				} });
			} catch {}
			setDone(true);
			const next = `${{
				subscriber: "/login",
				author: "/login/author",
				community_reporter: "/login/reporter",
				hope_contributor: "/login/hope",
				heartbridge: "/login/heartbridge",
				employer: "/login/employer",
				soko_seller: "/login/soko",
				career_seeker: "/login/seeker",
				savings: "/login/savings",
				business_connect: "/login/business"
			}[accountType]}?registered=1`;
			try {
				await authClient.signOut();
				try {
					sessionStorage.removeItem("ledgerline-auth.bearer-token");
				} catch {}
			} catch {}
			window.setTimeout(() => {
				window.location.href = next;
			}, 1100);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Registration failed.");
		} finally {
			setBusy(false);
		}
	}
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-wider text-slate-500",
				children: "LedgerlinePress"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-2xl text-slate-900",
				children: "Account created"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-slate-600",
				children: "Next: sign in to open your dashboard. Taking you to sign-in…"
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
						className: "mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white",
						children: "L"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl",
						children: "Create your account"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-slate-600",
						children: "Your trusted destination for news, opportunities and community."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-5",
				onSubmit,
				children: [
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800",
						role: "alert",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-sm font-semibold text-slate-900",
						children: "Personal information"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Full name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " h-11 w-full",
									value: name,
									onChange: (e) => setName(e.target.value),
									placeholder: "Enter your full name",
									autoComplete: "name",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 block text-xs font-medium text-slate-600",
									children: "Email address"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " h-11 w-full",
									type: "email",
									value: email,
									onChange: (e) => setEmail(e.target.value),
									placeholder: "name@example.com",
									autoComplete: "email",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mb-1 block text-xs font-medium text-slate-600",
										children: "Password"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: inputClass + " h-11 w-full pr-12",
											type: showPw ? "text" : "password",
											value: password,
											onChange: (e) => setPassword(e.target.value),
											placeholder: "Create a strong password",
											autoComplete: "new-password",
											required: true,
											minLength: 8
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500",
											onClick: () => setShowPw((v) => !v),
											children: showPw ? "Hide" : "Show"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-[11px] text-slate-500",
										children: "Use a unique password of at least 12 characters."
									})
								]
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-1 text-sm font-semibold text-slate-900",
							children: "How would you like to use LedgerlinePress?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-3 text-xs text-slate-500",
							children: "Choose one pathway. Employers hire via a separate registration."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold uppercase tracking-wide text-slate-500",
									children: "Account type"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 shadow-sm",
									value: accountType,
									onChange: (e) => setAccountType(e.target.value),
									children: ACCOUNT_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: t.id,
										children: t.title
									}, t.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500",
									children: ACCOUNT_TYPES.find((x) => x.id === accountType)?.blurb
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xs text-slate-500",
							children: [
								"Hiring a team?",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/register/employer",
									className: "font-semibold text-slate-900 underline",
									children: "Register as an employer"
								}),
								" ",
								"(separate form)."
							]
						})
					] }),
					needsPitch ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-2 text-sm font-semibold text-slate-900",
						children: "Additional information"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-xs font-medium text-slate-600",
							children: "Short application note (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: inputClass + " min-h-[88px] w-full resize-y py-2",
							value: pitch,
							onChange: (e) => setPitch(e.target.value),
							placeholder: "Tell us about your experience or interests…",
							maxLength: 2e3
						})]
					})] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 grid gap-3 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-medium text-slate-700",
									children: ["Invite code (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " mt-1 font-mono",
										value: inviteCode,
										onChange: (e) => setInviteCode(e.target.value.trim()),
										placeholder: "From an invite link",
										autoComplete: "off"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-medium text-slate-700",
									children: ["Referral code (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " mt-1 font-mono",
										value: referralCode,
										onChange: (e) => setReferralCode(e.target.value.trim()),
										placeholder: "Friend referral",
										autoComplete: "off"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-start gap-2 text-sm text-slate-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									className: "mt-1",
									checked: agreeTos,
									onChange: (e) => setAgreeTos(e.target.checked)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"I agree to the",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/page/terms",
										className: "font-semibold underline",
										children: "Terms of Service"
									}),
									"."
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-start gap-2 text-sm text-slate-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									className: "mt-1",
									checked: agreePrivacy,
									onChange: (e) => setAgreePrivacy(e.target.checked)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"I have read and agree to the",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/page/privacy",
										className: "font-semibold underline",
										children: "Privacy Policy"
									}),
									"."
								] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: btnClass + " h-12 w-full rounded-xl bg-slate-900 text-base font-semibold",
						children: busy ? "Creating account…" : "Create my account"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-center text-sm text-slate-600",
						children: [
							"Already registered?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login",
								className: "font-semibold text-slate-900 underline",
								children: "Sign in"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-[11px] leading-relaxed text-slate-400",
						children: "By registering, you agree to receive essential account-related communications from LedgerlinePress. Marketing communications require separate consent."
					})
				]
			})]
		})
	});
}
//#endregion
//#region src/routes/register/index.tsx?tsr-split=component
function RegisterPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl px-4 py-8 text-center sm:py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold uppercase tracking-[0.2em] text-slate-500",
					children: "LedgerlinePress"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-3xl text-slate-900 sm:text-4xl",
					children: "Create your LedgerlinePress account"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-2 max-w-xl text-sm text-slate-600",
					children: "Join LedgerlinePress to access news, opportunities and community services."
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-5xl px-4 py-8 pb-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreateAccountPanel, {})
	})] });
}
//#endregion
export { RegisterPage as component };

//# sourceMappingURL=register-BKgUFl9E.js.map