import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as useRouterState } from "./useRouterState-BBC3q7GY.js";
import { i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { i as signIn, r as previewAuthFetchOptions, t as authClient } from "./client-y9ixMd4p.js";
import { t as AUTH_PROVIDERS } from "./providers-GDuJlNpr.js";
import { n as normalizeHumanEmail, o as toServiceAuthEmail, r as serviceKeyFor } from "./service-identity-DhQDKQJF.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as navigateToResolvedDashboard } from "./resolve-dashboard-D-nlS_Ln.js";
//#region src/components/role-register-panel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var COPY = {
	author: {
		title: "Author account",
		kicker: "Newsroom desk",
		blurb: "Create an author account to file stories, manage drafts, and use the writing desk. Approval may still be required before public bylines.",
		dashboard: "Author dashboard",
		dashboardHref: "/author/dashboard",
		loginHref: "/login/author",
		earnNote: "Earnings depend on published work and house rates enabled by LedgerlinePress admin."
	},
	community_reporter: {
		title: "Community reporter",
		kicker: "Local coverage",
		blurb: "Register as a community reporter to submit local tips, county stories, and field reports through your reporter dashboard.",
		dashboard: "Reporter dashboard",
		dashboardHref: "/reporters/dashboard",
		loginHref: "/login/reporter",
		earnNote: "Rewards follow community reporter rules when the desk enables payouts."
	},
	hope_contributor: {
		title: "Hope stories contributor",
		kicker: "Hope channel",
		blurb: "Register to share verified hope and recovery stories. Your Hope dashboard tracks submissions and guidelines.",
		dashboard: "Hope dashboard",
		dashboardHref: "/hope/dashboard",
		loginHref: "/login/hope",
		earnNote: "Hope monetization is optional and controlled in Hope settings."
	},
	heartbridge: {
		title: "Heartbridge account",
		kicker: "Care & support",
		blurb: "Create a Heartbridge account for care stories, partner tools, and the Heartbridge dashboard.",
		dashboard: "Heartbridge dashboard",
		dashboardHref: "/heartbridge/dashboard",
		loginHref: "/login/heartbridge",
		earnNote: "Partner and campaign earnings follow Heartbridge programme rules."
	},
	soko_seller: {
		title: "SokoHub seller account",
		kicker: "SokoHub marketplace",
		blurb: "Register as a SokoHub seller to list goods, manage orders, boost visibility, and track sales from your seller dashboard.",
		dashboard: "SokoHub dashboard",
		dashboardHref: "/classifieds/dashboard",
		loginHref: "/login/soko",
		earnNote: "Listing fees, boosts, and renewals use the payment methods enabled by admin."
	},
	employer: {
		title: "Employer account",
		kicker: "CareerBridge hiring",
		blurb: "Register as an employer to post jobs, manage applicants, use branding packs, and access the employer dashboard.",
		dashboard: "Employer dashboard",
		dashboardHref: "/employer/dashboard",
		loginHref: "/login/employer",
		earnNote: "Premium job slots and branding packs are billed via enabled gateways (including STK Push)."
	},
	open_feed: {
		title: "Open Feed account",
		kicker: "Open Feed social",
		blurb: "Create an Open Feed account to post updates, manage your creator profile, and use community feed tools.",
		dashboard: "Open Feed creator dashboard",
		dashboardHref: "/open-feed/creator",
		loginHref: "/login/open-feed",
		earnNote: "Creator earnings follow eligible engagement and admin-configured programmes — never for visiting alone."
	},
	savings: {
		title: "Money Lockers / Savings account",
		kicker: "Savings",
		blurb: "Register for Money Lockers to set savings goals, lock funds, and manage your savings workspace securely.",
		dashboard: "Savings dashboard",
		dashboardHref: "/savings",
		loginHref: "/login/savings",
		earnNote: "Deposits and related fees use the payment methods configured by admin."
	},
	career_seeker: {
		title: "Career seeker account",
		kicker: "CareerBridge",
		blurb: "Register as a job seeker to build your CV, apply for roles, track applications, and use seeker tools.",
		dashboard: "Seeker dashboard",
		dashboardHref: "/seeker/dashboard",
		loginHref: "/login/seeker",
		earnNote: "Optional premium CV tools and boosts use admin-enabled payment methods."
	},
	business_connect: {
		title: "BizConnect account",
		kicker: "Business directory",
		blurb: "Register to list your business, manage directory presence, and access BizConnect tools.",
		dashboard: "BizConnect workspace",
		dashboardHref: "/directory/dashboard",
		loginHref: "/login/business",
		earnNote: "Featured listings and directory boosts follow admin pricing."
	},
	subscriber: {
		title: "Reader account",
		kicker: "Readers",
		blurb: "Create a free reader account to comment, save stories, follow topics, invite friends to read, and earn rewards when admin enables reader programmes.",
		dashboard: "Reader dashboard",
		dashboardHref: "/earn",
		loginHref: "/login",
		earnNote: "Invite and activity rewards follow rates set by LedgerlinePress admin under Reader earn."
	},
	entertainment: {
		title: "Entertainment creator",
		kicker: "Memes & comedy",
		blurb: "Create a Ledgerline Entertainment account to upload memes, comedy videos and compete in challenges. Separate from author and other services.",
		dashboard: "Entertainment dashboard",
		dashboardHref: "/entertainment/dashboard",
		loginHref: "/login/entertainment",
		earnNote: "Creator earnings follow Entertainment monetisation rules set by admin."
	},
	admin: {
		title: "Staff access",
		kicker: "Desk",
		blurb: "Staff and admin accounts are invited by an existing administrator.",
		dashboard: "Desk",
		dashboardHref: "/desk",
		loginHref: "/login/admin",
		earnNote: ""
	},
	event_organizer: {
		title: "EventsHub organizer",
		kicker: "Events & tickets",
		blurb: "Create and manage events, sell tickets, check in attendees, and receive payouts through the EventsHub organizer studio.",
		dashboard: "EventsHub studio",
		dashboardHref: "/events/dashboard",
		loginHref: "/login/events",
		earnNote: "Ticket revenue and withdrawals follow EventsHub payout settings."
	}
};
/** Map UI pathway → profile role stored in ensureProfile */
function preferredRoleFor(kind) {
	return {
		author: "author",
		community_reporter: "community_reporter",
		hope_contributor: "hope_contributor",
		heartbridge: "heartbridge",
		soko_seller: "soko_seller",
		employer: "employer",
		open_feed: "open_feed",
		savings: "savings",
		career_seeker: "seeker",
		business_connect: "business",
		subscriber: "subscriber",
		admin: "admin",
		entertainment: "entertainment",
		event_organizer: "event_organizer"
	}[kind] || "author";
}
var AUTHOR_SPECIALIZATIONS = [
	"News & Current Affairs",
	"Business & Economy",
	"Sports",
	"Technology",
	"Politics",
	"Lifestyle & Culture",
	"Health & Science",
	"Opinion & Columns",
	"Investigative",
	"Community / Local",
	"Features & Longform",
	"Other"
];
function passwordStrength(pw) {
	let score = 0;
	if (pw.length >= 8) score += 1;
	if (pw.length >= 12) score += 1;
	if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
	if (/\d/.test(pw)) score += 1;
	if (/[^A-Za-z0-9]/.test(pw)) score += 1;
	if (score <= 1) return {
		score,
		label: "Weak",
		color: "bg-red-500"
	};
	if (score === 2) return {
		score,
		label: "Fair",
		color: "bg-amber-500"
	};
	if (score === 3) return {
		score,
		label: "Good",
		color: "bg-lime-500"
	};
	return {
		score,
		label: "Strong",
		color: "bg-emerald-500"
	};
}
function RoleRegisterPanelInner({ kind, variant = "page", onRequestLogin }) {
	const copy = COPY[kind];
	const isAuthor = kind === "author";
	const [legalName, setLegalName] = (0, import_react.useState)("");
	const [authorName, setAuthorName] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [specialization, setSpecialization] = (0, import_react.useState)("");
	const [pitch, setPitch] = (0, import_react.useState)("");
	const [countryCode, setCountryCode] = (0, import_react.useState)("KE");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [inviteCode, setInviteCode] = (0, import_react.useState)("");
	const [referralCode, setReferralCode] = (0, import_react.useState)("");
	const [agreeGuidelines, setAgreeGuidelines] = (0, import_react.useState)(false);
	const [enable2fa, setEnable2fa] = (0, import_react.useState)(false);
	const [showPw, setShowPw] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(false);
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
				const stored = sessionStorage.getItem("ll-invite") || "";
				if (stored) setInviteCode(stored);
			}
			if (ref) {
				sessionStorage.setItem("ll-ref", ref);
				setReferralCode(ref);
			} else {
				const stored = sessionStorage.getItem("ll-ref") || "";
				if (stored) setReferralCode(stored);
			}
		} catch {}
	}, []);
	const strength = (0, import_react.useMemo)(() => passwordStrength(password), [password]);
	async function onSubmit(e) {
		e.preventDefault();
		setBusy(true);
		setError("");
		if (password !== confirmPassword) {
			setError("Passwords do not match.");
			setBusy(false);
			return;
		}
		if (password.length < 8) {
			setError("Use a password of at least 8 characters (12+ recommended).");
			setBusy(false);
			return;
		}
		if (isAuthor && !agreeGuidelines) {
			setError("Please agree to the author guidelines and publishing terms.");
			setBusy(false);
			return;
		}
		try {
			const fetchOptions = previewAuthFetchOptions();
			const em = normalizeHumanEmail(email);
			let authEmail;
			try {
				authEmail = toServiceAuthEmail(kind, em);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Enter a valid email address.");
				setBusy(false);
				return;
			}
			const displayName = isAuthor ? authorName.trim() || legalName.trim() || em.split("@")[0] || "Author" : name.trim() || em.split("@")[0] || "Member";
			const result = await authClient.signUp.email({
				email: authEmail,
				password,
				name: displayName,
				fetchOptions
			});
			if (result.error) {
				const msg = String(result.error.message || "").toLowerCase();
				if (/already|exist|registered|taken|unique|in use|USER_ALREADY|duplicate/i.test(msg) || /email/i.test(msg) && /exist|taken|use/i.test(msg)) {
					setError(`An account with this email already exists for this service. Sign in to your ${copy.title.toLowerCase()} instead, or use a different email for a second ${copy.title.toLowerCase()}.`);
					setBusy(false);
					return;
				} else {
					setError(result.error.message || "Could not create account.");
					setBusy(false);
					return;
				}
			}
			try {
				if (typeof sessionStorage !== "undefined") {
					sessionStorage.setItem("ll-human-email", em);
					sessionStorage.setItem("ll-service-key", kind);
				}
			} catch {}
			try {
				if (typeof sessionStorage !== "undefined") {
					if (pitch.trim()) sessionStorage.setItem(`ll-pitch-${kind}`, pitch.trim().slice(0, 2e3));
					if (isAuthor && specialization) sessionStorage.setItem("ll-author-specialization", specialization);
					if (isAuthor && legalName.trim()) sessionStorage.setItem("ll-legal-name", legalName.trim().slice(0, 120));
					if (enable2fa) sessionStorage.setItem("ll-prefer-2fa", "1");
				}
				const { ensureProfileFn } = await import("./api-functions-DE0Frazk.js").then((n) => n.r);
				const ref = referralCode.trim() || (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("ll-ref") || "" : "");
				const invite = inviteCode.trim() || (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("ll-invite") || "" : "");
				try {
					if (ref) sessionStorage.setItem("ll-ref", ref);
					if (invite) sessionStorage.setItem("ll-invite", invite);
				} catch {}
				await ensureProfileFn({ data: {
					referralCode: ref,
					inviteCode: invite,
					preferredRole: preferredRoleFor(kind),
					countryCode,
					phone
				} });
			} catch {}
			setDone(true);
			let requireVerify = false;
			try {
				const { getHome } = await import("./home-function-DQi2QW-y.js").then((n) => n.n);
				const home = await getHome();
				requireVerify = Boolean(home?.chrome?.requireEmailVerify);
			} catch {}
			const next = kind === "employer" ? `${copy.loginHref}?registered=1` : requireVerify && true ? `/verify-email?email=${encodeURIComponent(em)}` : `${copy.loginHref}?registered=1`;
			try {
				await authClient.signOut();
				try {
					sessionStorage.removeItem("ledgerline-auth.bearer-token");
					if (kind === "employer") {
						sessionStorage.setItem("ll-preferred-role", "employer");
						sessionStorage.setItem("ll-employer-just-registered", "1");
					}
				} catch {}
			} catch {}
			window.setTimeout(() => {
				window.location.assign(next);
			}, kind === "employer" ? 600 : 800);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Registration failed.");
		} finally {
			setBusy(false);
		}
	}
	if (done) {
		const isEmployer = kind === "employer";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-md rounded-3xl border border-line bg-card p-8 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600",
					children: "✓"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-wider text-claret",
					children: copy.kicker
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-2xl text-ink",
					children: "Account created successfully"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: isEmployer ? "Your employer account is ready. Sign in on the employer login form to open your hiring dashboard." : `Your ${copy.title.toLowerCase()} is ready. Next: verify your email if required, then sign in to open your ${copy.dashboard}.`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-xs font-medium text-ink/70",
					children: "Redirecting you to sign-in…"
				}),
				isEmployer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: copy.loginHref + "?registered=1",
					className: "mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white",
					children: "Continue to Employer sign in"
				}) : null
			]
		});
	}
	if (isAuthor) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl px-4 py-8 sm:py-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-8 overflow-hidden rounded-2xl bg-[#0f172a] text-white shadow-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500 text-lg font-bold text-[#0f172a]",
						children: "L"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold tracking-wide",
						children: "LEDGERLINEPRESS"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] uppercase tracking-[0.14em] text-white/60",
						children: "Press · Community · Progress"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300",
					children: "Author portal"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-6 py-8 sm:px-10 sm:py-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-3xl font-semibold tracking-tight sm:text-4xl",
						children: "Join our newsroom."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base",
						children: "Create your professional author account and become part of a growing publishing community."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/55",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-emerald-400",
									children: "✓"
								}), " Secure registration"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-white/30",
								children: "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Editorial standards" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-white/30",
								children: "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Professional publishing" })
						]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl font-semibold text-ink",
						children: "Create your author account"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-mute",
						children: "Complete your details to register as an author. Approval may still be required before public bylines appear."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-3 text-sm text-ink/90",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 text-claret",
									children: "✓"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Dedicated dashboard after sign-in for drafts, stories and earnings" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 text-claret",
									children: "✓"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copy.earnNote })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 text-claret",
									children: "✓"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Separate register & login forms per product pathway" })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-mute",
						children: [
							"Already registered for this pathway?",
							" ",
							onRequestLogin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "font-semibold text-claret hover:underline",
								onClick: onRequestLogin,
								children: "Sign in"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: copy.loginHref,
								className: "font-semibold text-claret hover:underline",
								children: "Sign in"
							}),
							" · ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register",
								className: "font-semibold text-claret hover:underline",
								children: "All pathways"
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit,
				className: "space-y-5 rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8",
				children: [
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Full legal name",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " h-11 rounded-lg",
							value: legalName,
							onChange: (e) => setLegalName(e.target.value),
							autoComplete: "name",
							placeholder: "Enter your full name",
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Professional author name",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " h-11 rounded-lg",
							value: authorName,
							onChange: (e) => setAuthorName(e.target.value),
							autoComplete: "nickname",
							placeholder: "Name displayed on published articles",
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Email address",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " h-11 rounded-lg",
							type: "email",
							value: email,
							onChange: (e) => setEmail(e.target.value),
							autoComplete: "email",
							placeholder: "you@example.com",
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Professional specialization",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass + " h-11 rounded-lg",
							value: specialization,
							onChange: (e) => setSpecialization(e.target.value),
							required: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select your writing category"
							}), AUTHOR_SPECIALIZATIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s,
								children: s
							}, s))]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line/80 bg-muted/20 p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-3 text-xs font-semibold uppercase tracking-wider text-mute",
								children: "Account security"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Password",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: inputClass + " h-11 rounded-lg pr-16",
											type: showPw ? "text" : "password",
											value: password,
											onChange: (e) => setPassword(e.target.value),
											autoComplete: "new-password",
											placeholder: "Create password",
											minLength: 8,
											required: true
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-mute hover:text-ink",
											onClick: () => setShowPw((v) => !v),
											children: showPw ? "Hide" : "Show"
										})]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Confirm password",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " h-11 rounded-lg",
										type: showPw ? "text" : "password",
										value: confirmPassword,
										onChange: (e) => setConfirmPassword(e.target.value),
										autoComplete: "new-password",
										placeholder: "Repeat password",
										minLength: 8,
										required: true
									})
								})]
							}),
							password ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-1 flex items-center justify-between text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-mute",
											children: "Password strength"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-ink",
											children: strength.label
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex h-1.5 gap-1",
										children: [
											1,
											2,
											3,
											4,
											5
										].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `flex-1 rounded-full transition-colors ${i <= strength.score ? strength.color : "bg-line"}` }, i))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1.5 text-[11px] text-mute",
										children: "Use 12+ characters with mixed case, numbers and a symbol for best protection."
									})
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 space-y-2 border-t border-line/60 pt-3 text-xs text-mute",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-0.5 text-emerald-600",
										children: "✓"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-ink",
										children: "Email verification"
									}), " — after registration you may be asked to confirm your email before full desk access."] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex cursor-pointer items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "mt-0.5 h-4 w-4 rounded border-line",
										checked: enable2fa,
										onChange: (e) => setEnable2fa(e.target.checked)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-ink",
										children: "Optional two-factor authentication"
									}), " — prefer stronger sign-in (you can enable authenticator or email OTP later in Settings)."] })]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
							label: "Author invite code (optional)",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " h-11 rounded-lg font-mono",
								value: inviteCode,
								onChange: (e) => setInviteCode(e.target.value.trim()),
								placeholder: "From an author invite link",
								autoComplete: "off"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-[11px] text-mute",
								children: "Auto-filled when you open an invite link. Valid codes register you as an author."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Referral code (optional)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " h-11 rounded-lg font-mono",
								value: referralCode,
								onChange: (e) => setReferralCode(e.target.value.trim()),
								placeholder: "Friend referral code",
								autoComplete: "off"
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Country",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass + " h-11 rounded-lg",
							value: countryCode,
							onChange: (e) => setCountryCode(e.target.value),
							required: true,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "KE",
									children: "Kenya (+254)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "UG",
									children: "Uganda (+256)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "TZ",
									children: "Tanzania (+255)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "RW",
									children: "Rwanda (+250)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "NG",
									children: "Nigeria (+234)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "GH",
									children: "Ghana (+233)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "ZA",
									children: "South Africa (+27)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "US",
									children: "United States (+1)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "GB",
									children: "United Kingdom (+44)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "CA",
									children: "Canada (+1)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "IN",
									children: "India (+91)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "AE",
									children: "UAE (+971)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "OTHER",
									children: "Other"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Phone number",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " h-11 rounded-lg",
							type: "tel",
							value: phone,
							onChange: (e) => setPhone(e.target.value),
							autoComplete: "tel",
							placeholder: "e.g. 712345678",
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Short introduction (optional)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass + " rounded-lg",
							rows: 3,
							value: pitch,
							onChange: (e) => setPitch(e.target.value),
							placeholder: "What you want to cover or the beats you specialise in…"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex cursor-pointer items-start gap-2.5 text-sm text-ink/90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							className: "mt-1 h-4 w-4 rounded border-line",
							checked: agreeGuidelines,
							onChange: (e) => setAgreeGuidelines(e.target.checked),
							required: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"I agree to the",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/hope/guidelines",
								className: "font-medium text-claret hover:underline",
								children: "author guidelines"
							}),
							" ",
							"and publishing terms."
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass + " h-12 w-full rounded-xl bg-[#0f172a] text-base font-semibold text-white hover:bg-[#1e293b]",
						disabled: busy,
						children: busy ? "Creating account…" : "Create Author Account →"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-center text-sm text-mute",
						children: [
							"Already registered?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: copy.loginHref,
								className: "font-semibold text-claret hover:underline",
								children: "Sign in"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-[11px] text-mute",
						children: "Protected registration · LedgerlinePress"
					})
				]
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.16em] text-claret",
					children: copy.kicker
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl",
					children: copy.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "max-w-xl text-sm leading-relaxed text-mute",
					children: copy.blurb
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "space-y-2 text-sm text-ink/90",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-claret",
								children: "✓"
							}), "Dedicated dashboard after sign-in"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-claret",
								children: "✓"
							}), copy.earnNote]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-claret",
								children: "✓"
							}), "Separate register & login forms per product pathway"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-mute",
					children: [
						"Already registered for this pathway?",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: copy.loginHref,
							className: "font-semibold text-claret hover:underline",
							children: "Sign in"
						}),
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/register",
							className: "font-semibold text-claret hover:underline",
							children: "All pathways"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit,
			className: "space-y-4 rounded-3xl border border-line bg-card p-6 shadow-sm sm:p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-ink",
					children: "Create your account"
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Full name",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " h-11",
						value: name,
						onChange: (e) => setName(e.target.value),
						autoComplete: "name",
						required: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Email",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " h-11",
						type: "email",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						autoComplete: "email",
						required: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-line/80 bg-muted/15 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-3 text-xs font-semibold uppercase tracking-wider text-mute",
							children: "Account security"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Password",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " h-11",
									type: showPw ? "text" : "password",
									value: password,
									onChange: (e) => setPassword(e.target.value),
									autoComplete: "new-password",
									minLength: 8,
									required: true
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Confirm password",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " h-11",
									type: showPw ? "text" : "password",
									value: confirmPassword,
									onChange: (e) => setConfirmPassword(e.target.value),
									autoComplete: "new-password",
									minLength: 8,
									required: true
								})
							})]
						}),
						password ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-1 flex justify-between text-[11px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-mute",
									children: "Strength"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: strength.label
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-1.5 gap-1",
								children: [
									1,
									2,
									3,
									4,
									5
								].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `flex-1 rounded-full ${i <= strength.score ? strength.color : "bg-line"}` }, i))
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-[11px] text-mute",
							children: "Email verification may be required after registration. Optional 2FA can be enabled in Settings after sign-in."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-2 flex cursor-pointer items-center gap-2 text-xs text-mute",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "h-3.5 w-3.5 rounded border-line",
								checked: enable2fa,
								onChange: (e) => setEnable2fa(e.target.checked)
							}), "Prefer stronger sign-in (two-factor) when available"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Invite code (optional)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " h-11 font-mono",
							value: inviteCode,
							onChange: (e) => setInviteCode(e.target.value.trim()),
							placeholder: "From an invite link",
							autoComplete: "off"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Referral code (optional)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " h-11 font-mono",
							value: referralCode,
							onChange: (e) => setReferralCode(e.target.value.trim()),
							placeholder: "Friend referral",
							autoComplete: "off"
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Country",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: inputClass + " h-11",
						value: countryCode,
						onChange: (e) => setCountryCode(e.target.value),
						required: true,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "KE",
								children: "Kenya (+254)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "UG",
								children: "Uganda (+256)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "TZ",
								children: "Tanzania (+255)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "RW",
								children: "Rwanda (+250)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "NG",
								children: "Nigeria (+234)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "GH",
								children: "Ghana (+233)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "ZA",
								children: "South Africa (+27)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "US",
								children: "United States (+1)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "GB",
								children: "United Kingdom (+44)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "CA",
								children: "Canada (+1)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "IN",
								children: "India (+91)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "AE",
								children: "UAE (+971)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "OTHER",
								children: "Other"
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Phone number",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " h-11",
						type: "tel",
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						autoComplete: "tel",
						placeholder: "e.g. 712345678",
						required: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Short introduction (optional)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass,
						rows: 3,
						value: pitch,
						onChange: (e) => setPitch(e.target.value),
						placeholder: "What you want to cover, sell, hire for, or contribute…"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: btnClass + " h-11 w-full rounded-xl",
					disabled: busy,
					children: busy ? "Creating account…" : "Create account"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[11px] leading-relaxed text-mute",
					children: [
						"By continuing you agree to the site Terms and Privacy Policy. This form is only for the",
						" ",
						copy.kicker,
						" pathway—other products have their own register and login forms."
					]
				})
			]
		})]
	});
}
var ROLE_REGISTER_PATHS = {
	author: "/register/author",
	community_reporter: "/register/reporter",
	hope_contributor: "/register/hope",
	heartbridge: "/register/heartbridge",
	soko_seller: "/register/soko",
	employer: "/register/employer",
	open_feed: "/register/open-feed",
	savings: "/register/savings",
	career_seeker: "/register/seeker",
	business_connect: "/register/business",
	subscriber: "/register/reader",
	admin: "/login/admin",
	entertainment: "/register/entertainment",
	event_organizer: "/register/events"
};
/**
* Public entry point. Shows a closed notice when the admin has disabled registration
* for this account type; otherwise renders the normal registration form.
*/
function RoleRegisterPanel(props) {
	const [checked, setChecked] = (0, import_react.useState)(false);
	const [closed, setClosed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		import("./registration-gates-function-Dy6oVhwk.js").then((m) => m.registrationGatesFn()).then((r) => {
			if (cancelled) return;
			const key = serviceKeyFor(props.kind);
			setClosed(r?.gates?.[key] === false);
		}).catch(() => null).finally(() => {
			if (!cancelled) setChecked(true);
		});
		return () => {
			cancelled = true;
		};
	}, [props.kind]);
	if (checked && closed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md rounded-3xl border border-line bg-card p-8 text-center shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-wider text-claret",
				children: "Registration closed"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-2xl text-ink",
				children: "New sign-ups are paused"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Registration for this account type is closed right now. Please check back later."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/",
				className: "mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white no-underline",
				children: "Back to homepage"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleRegisterPanelInner, { ...props });
}
//#endregion
//#region src/components/role-auth-panel.tsx
/**
* Professional role-specific sign-in — matches product login mockup:
* white card, navy primary button "Sign in securely", field icons,
* Remember me / Forgot password, social row, success banners.
* No claret/red form chrome. Pathway only changes kicker + post-login dest.
*/
var LOGIN_COPY = {
	author: {
		kicker: "Author · newsroom desk",
		subtitle: "Sign in to your author account and writing tools.",
		afterLogin: "/author/dashboard"
	},
	community_reporter: {
		kicker: "Community reporter",
		subtitle: "Sign in to submit tips and manage reporter work.",
		afterLogin: "/reporters/dashboard"
	},
	hope_contributor: {
		kicker: "Hope stories",
		subtitle: "Sign in to manage Hope submissions.",
		afterLogin: "/hope/dashboard"
	},
	heartbridge: {
		kicker: "Heartbridge",
		subtitle: "Sign in to your Heartbridge workspace.",
		afterLogin: "/heartbridge/dashboard"
	},
	soko_seller: {
		kicker: "SokoHub marketplace",
		subtitle: "Sign in to manage listings, orders, and seller tools.",
		afterLogin: "/classifieds/dashboard"
	},
	employer: {
		kicker: "CareerBridge · employers only",
		subtitle: "Sign in with your company employer account. Not the author or subscriber login.",
		afterLogin: "/employer/dashboard"
	},
	open_feed: {
		kicker: "Open Feed",
		subtitle: "Sign in to your creator dashboard, posts, and earnings tools.",
		afterLogin: "/open-feed/creator"
	},
	savings: {
		kicker: "Money Lockers",
		subtitle: "Sign in to your savings workspace.",
		afterLogin: "/savings"
	},
	career_seeker: {
		kicker: "Career seeker",
		subtitle: "Sign in to manage applications and CV tools.",
		afterLogin: "/seeker/dashboard"
	},
	business_connect: {
		kicker: "BizConnect",
		subtitle: "Sign in to manage your business listing.",
		afterLogin: "/directory/dashboard"
	},
	subscriber: {
		kicker: "LedgerlinePress",
		subtitle: "Access your personalised LedgerlinePress experience.",
		afterLogin: "/my-dashboard"
	},
	entertainment: {
		kicker: "Ledgerline Entertainment",
		subtitle: "Sign in to upload memes, videos and manage your creator dashboard.",
		afterLogin: "/entertainment/dashboard"
	},
	admin: {
		kicker: "Staff · newsroom desk",
		subtitle: "Sign in to the LedgerlinePress control desk. Staff and administrators only.",
		afterLogin: "/desk"
	},
	event_organizer: {
		kicker: "EventsHub · organizers",
		subtitle: "Sign in to manage events, tickets, attendees and payouts.",
		afterLogin: "/events/dashboard"
	}
};
function keepPreviewToken(response) {
	const token = response.headers.get("set-auth-token");
	if (token) try {
		sessionStorage.setItem("ledgerline-auth.bearer-token", token);
	} catch {}
}
function useEnabledSocialProviders() {
	return (0, import_react.useMemo)(() => {
		const flag = (id, fallback = true) => {
			try {
				const v = localStorage.getItem(`ll-social-${id}`);
				if (v === "0" || v === "false") return false;
				if (v === "1" || v === "true") return true;
			} catch {}
			return fallback;
		};
		const list = [...AUTH_PROVIDERS.map((p) => ({
			...p,
			enabled: flag(p.providerId, true)
		}))];
		if (!list.some((p) => p.providerId === "facebook") && flag("facebook", false)) list.push({
			providerId: "facebook",
			idp: "facebook",
			label: "Facebook",
			enabled: true
		});
		return list.filter((p) => p.enabled !== false);
	}, []);
}
function destFor(kind, postLogin) {
	if (kind === "employer") return "/employer/dashboard";
	if (kind === "admin") return "/desk";
	if (kind === "author") return "/author/dashboard";
	if (kind === "open_feed") return "/open-feed/creator";
	if (kind === "community_reporter") return "/reporters/dashboard";
	if (kind === "career_seeker") return "/seeker/dashboard";
	if (kind === "entertainment") return "/entertainment/dashboard";
	if (kind === "event_organizer") return "/events/dashboard";
	if (kind === "business_connect") return "/directory/dashboard";
	if (postLogin && postLogin.startsWith("/") && !postLogin.startsWith("//")) return postLogin;
	return "/my-dashboard";
}
function RoleAuthPanel({ kind, variant = "page", onRequestRegister }) {
	const copy = LOGIN_COPY[kind];
	const { user, isPending } = useCurrentUserState();
	const loc = useRouterState({ select: (s) => s.location });
	const social = useEnabledSocialProviders();
	const [mode, setMode] = (0, import_react.useState)("login");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPw, setShowPw] = (0, import_react.useState)(false);
	const [remember, setRemember] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [info, setInfo] = (0, import_react.useState)("");
	const [success, setSuccess] = (0, import_react.useState)("");
	const search = loc.search || {};
	const justRegistered = search.registered === "1" || search.registered === 1 || search.registered === true;
	const linked = search.linked === "1" || search.linked === true;
	const redirectParam = typeof search.redirect === "string" ? String(search.redirect) : "";
	const postLogin = redirectParam.startsWith("/") && !redirectParam.startsWith("//") ? redirectParam : copy.afterLogin;
	const fallbackDest = destFor(kind, postLogin);
	const showSignedIn = !isPending && !!user && mode !== "forgot";
	(0, import_react.useEffect)(() => {
		if (!showSignedIn || typeof window === "undefined") return;
		try {
			sessionStorage.setItem("ll-dash-warm", "1");
			sessionStorage.setItem("ll-preferred-role", preferredRoleFor(kind));
		} catch {}
		navigateToResolvedDashboard({
			preferredRole: preferredRoleFor(kind),
			fallbackPath: fallbackDest
		});
	}, [
		showSignedIn,
		kind,
		fallbackDest
	]);
	if (showSignedIn) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[70vh] items-center justify-center bg-[#f4f6f8] px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-widest text-slate-500",
					children: copy.kicker
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-xl font-semibold text-slate-900",
					children: "You’re signed in"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-slate-500",
					children: "Taking you to your workspace."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-full w-1/3 animate-pulse rounded-full bg-slate-900" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: fallbackDest,
					className: "mt-4 inline-block text-sm font-semibold text-blue-700 underline",
					children: "Continue to dashboard"
				})
			]
		})
	});
	async function onSubmit(e) {
		e.preventDefault();
		setError("");
		setInfo("");
		setSuccess("");
		setBusy(true);
		const fetchOptions = { onSuccess: (ctx) => {
			keepPreviewToken(ctx.response);
		} };
		if (mode === "forgot") {
			try {
				const human = normalizeHumanEmail(email);
				let scoped = human;
				try {
					scoped = toServiceAuthEmail(kind, human);
				} catch {}
				let r = await authClient.forgetPassword({
					email: scoped,
					redirectTo: "/reset-password",
					fetchOptions
				});
				if (r?.error) r = await authClient.forgetPassword({
					email: human,
					redirectTo: "/reset-password",
					fetchOptions
				});
				if (r?.error) setError(r.error.message || "Could not send reset.");
				else setInfo("If that email exists, a reset link was sent.");
			} catch (err) {
				setError(err instanceof Error ? err.message : "Reset failed.");
			} finally {
				setBusy(false);
			}
			return;
		}
		try {
			let authEmail;
			const humanEmail = normalizeHumanEmail(email);
			try {
				authEmail = toServiceAuthEmail(kind, humanEmail);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Enter a valid email address.");
				setBusy(false);
				return;
			}
			let r = null;
			if (kind === "subscriber") {
				const staffTry = await authClient.signIn.email({
					email: toServiceAuthEmail("admin", humanEmail),
					password,
					fetchOptions
				}).catch(() => null);
				if (staffTry && !staffTry.error) r = staffTry;
			}
			if (!r) r = await authClient.signIn.email({
				email: authEmail,
				password,
				fetchOptions
			});
			if (r?.error) {
				const legacy = await authClient.signIn.email({
					email: humanEmail,
					password,
					fetchOptions
				}).catch(() => null);
				if (legacy && !legacy.error) {
					r = legacy;
					try {
						sessionStorage.setItem("ll-legacy-auth-email", "1");
					} catch {}
				}
			}
			if (r?.error) {
				setError(r.error.message || "Sign in failed.");
				setBusy(false);
				return;
			}
			setSuccess(`Login successful.`);
			try {
				sessionStorage.setItem("ll-dash-warm", "1");
				sessionStorage.setItem("ll-preferred-role", preferredRoleFor(kind));
			} catch {}
			if (kind === "admin") try {
				sessionStorage.setItem("ll-preferred-role", "admin");
				sessionStorage.setItem("ll-post-login-redirect", "/desk");
			} catch {}
			await navigateToResolvedDashboard({
				preferredRole: preferredRoleFor(kind),
				fallbackPath: destFor(kind, postLogin)
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Sign in failed.");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: variant === "modal" ? "bg-transparent" : "min-h-[85vh] bg-[#eef1f4]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: variant === "modal" ? "hidden" : "bg-gradient-to-b from-slate-800 to-slate-700 px-4 pb-16 pt-10 text-center text-white",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xl font-semibold tracking-tight sm:text-3xl",
				children: "Welcome back."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-white/75",
				children: "Sign in to continue to your LedgerlinePress account."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: variant === "modal" ? "relative mx-auto w-full max-w-md px-3 pb-4" : "relative mx-auto -mt-10 w-full max-w-md px-4 pb-12",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-lg shadow-slate-200/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-6 pt-8 text-center sm:px-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500",
								children: copy.kicker
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-2 text-2xl font-semibold tracking-tight text-slate-900",
								children: mode === "forgot" ? "Reset password" : "Sign in to your account"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-slate-500",
								children: mode === "forgot" ? "Enter your account email to receive a reset link." : copy.subtitle
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "space-y-4 px-6 py-6 sm:px-8",
						onSubmit,
						children: [
							justRegistered ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900",
								children: linked ? "Pathway linked to your existing account. Sign in below to continue to your workspace." : kind === "employer" ? "Employer account created. Sign in below to open your CareerBridge hiring dashboard." : "Account created successfully. Sign in below to open your dashboard."
							}) : null,
							success ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900",
								children: success
							}) : null,
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800",
								role: "alert",
								children: error
							}) : null,
							info ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900",
								children: info
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1.5 block text-sm font-medium text-slate-700",
									children: "Email address"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400",
										"aria-hidden": true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
											width: "18",
											height: "18",
											viewBox: "0 0 24 24",
											fill: "none",
											stroke: "currentColor",
											strokeWidth: "1.8",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
												x: "3",
												y: "5",
												width: "18",
												height: "14",
												rx: "2"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 7l9 6 9-6" })]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/10",
										type: "email",
										value: email,
										onChange: (e) => setEmail(e.target.value),
										placeholder: "Enter your email address",
										autoComplete: "email",
										required: true
									})]
								})]
							}),
							mode === "login" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1.5 block text-sm font-medium text-slate-700",
									children: "Password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400",
											"aria-hidden": true,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
												width: "18",
												height: "18",
												viewBox: "0 0 24 24",
												fill: "none",
												stroke: "currentColor",
												strokeWidth: "1.8",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
													x: "5",
													y: "11",
													width: "14",
													height: "10",
													rx: "2"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 11V8a4 4 0 018 0v3" })]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/10",
											type: showPw ? "text" : "password",
											value: password,
											onChange: (e) => setPassword(e.target.value),
											placeholder: "Enter your password",
											autoComplete: "current-password",
											required: true
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600",
											onClick: () => setShowPw((v) => !v),
											"aria-label": showPw ? "Hide password" : "Show password",
											children: showPw ? "Hide" : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
												width: "18",
												height: "18",
												viewBox: "0 0 24 24",
												fill: "none",
												stroke: "currentColor",
												strokeWidth: "1.8",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													cx: "12",
													cy: "12",
													r: "3"
												})]
											})
										})
									]
								})]
							}) : null,
							mode === "login" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-slate-600",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: remember,
										onChange: (e) => setRemember(e.target.checked),
										className: "h-4 w-4 rounded border-slate-300"
									}), "Remember me"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "font-medium text-blue-600 hover:underline",
									onClick: () => {
										setMode("forgot");
										setError("");
										setInfo("");
									},
									children: "Forgot password?"
								})]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: busy,
								className: "flex h-12 w-full items-center justify-center rounded-xl bg-[#0f172a] text-[15px] font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60",
								children: busy ? mode === "forgot" ? "Sending…" : "Signing in…" : mode === "forgot" ? "Send reset link" : "Sign in securely"
							}),
							mode === "forgot" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "w-full text-center text-sm font-medium text-slate-600 hover:underline",
								onClick: () => {
									setMode("login");
									setError("");
									setInfo("");
								},
								children: "Back to sign in"
							}) : null
						]
					}),
					mode === "login" && social.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-6 pb-1 sm:px-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative mb-4 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute inset-x-0 top-1/2 h-px bg-slate-200",
								"aria-hidden": true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "relative bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400",
								children: "Or continue with"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2.5",
							children: social.slice(0, 4).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50",
								onClick: () => {
									signIn(p.providerId, { callbackURL: destFor(kind, postLogin) }).catch((err) => setError(err instanceof Error ? err.message : "Social sign-in failed."));
								},
								children: p.label === "X" || p.providerId === "x" ? "X" : p.label
							}, p.providerId))
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-6 py-6 text-center sm:px-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-slate-600",
								children: [
									"Don't have an account?",
									" ",
									onRequestRegister ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "font-semibold text-blue-600 hover:underline",
										onClick: onRequestRegister,
										children: "Create account"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: ROLE_REGISTER_PATHS[kind] || "/register",
										className: "font-semibold text-blue-600 hover:underline",
										children: "Create account"
									})
								]
							}),
							kind === "employer" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-slate-400",
								children: [
									"Not hiring?",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/login",
										className: "underline",
										children: "Member sign in"
									})
								]
							}) : kind === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-slate-400",
								children: [
									"Not staff?",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/login",
										className: "underline",
										children: "Member sign in"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-slate-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/login/employer",
										className: "underline",
										children: "Employer sign in"
									}),
									" · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/login/admin",
										className: "underline",
										children: "Staff sign in"
									}),
									" · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/login/author",
										className: "underline",
										children: "Author sign in"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 border-t border-slate-100 pt-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex items-center justify-center gap-1.5 text-[12px] text-slate-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-emerald-600",
										"aria-hidden": true,
										children: "✓"
									}), "Your account security and privacy matter to us."]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-[11px] text-slate-400",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/page/terms",
											className: "hover:underline",
											children: "Terms of Service"
										}),
										" · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/page/privacy",
											className: "hover:underline",
											children: "Privacy Policy"
										}),
										" · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/support",
											className: "hover:underline",
											children: "Help Centre"
										})
									]
								})]
							})
						]
					})
				]
			})
		})]
	});
}
//#endregion
export { RoleRegisterPanel as n, RoleAuthPanel as t };

//# sourceMappingURL=role-auth-panel-BaK6OPIe.js.map