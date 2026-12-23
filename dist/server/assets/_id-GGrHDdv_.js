import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { c as getElectionPollFn, d as listPollCommentsFn, f as postPollCommentFn, h as voteElectionPollFn, m as unlockPollResultsFn, p as startPollUnlockPaymentFn } from "./election-polls-function-CUC2I8Sh.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as HouseAdSlot } from "./house-ad-PGBgVKfP.js";
import { t as Route } from "./_id-Dec5rGAw.js";
import { n as SiteFrame } from "./site-frame-DGsKzucc.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-BhXduP_q.js";
import { t as PageAd } from "./page-ad-ZNNy98KN.js";
//#region src/lib/client/device-fingerprint.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Device fingerprint for anti-double-voting.
* Prefer WebAuthn userVerification when available; always produce a stable hash
* from browser signals so the same device is recognized across sessions.
*/
async function sha256Hex(input) {
	if (typeof crypto !== "undefined" && crypto.subtle) {
		const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
		return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
	}
	let h = 0;
	for (let i = 0; i < input.length; i++) h = Math.imul(31, h) + input.charCodeAt(i) | 0;
	return "x" + Math.abs(h).toString(16);
}
function canvasFingerprint() {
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
async function requestBiometricPresence(pollId) {
	if (typeof window === "undefined" || !window.PublicKeyCredential) return {
		ok: true,
		mode: "fallback",
		message: "Biometric API unavailable; using device fingerprint."
	};
	try {
		const challenge = /* @__PURE__ */ new Uint8Array(32);
		crypto.getRandomValues(challenge);
		await navigator.credentials.get({ publicKey: {
			challenge,
			timeout: 6e4,
			userVerification: "required",
			rpId: window.location.hostname,
			allowCredentials: []
		} });
		return {
			ok: true,
			mode: "webauthn"
		};
	} catch (e) {
		if ((e?.name || "") === "NotAllowedError") return {
			ok: false,
			mode: "webauthn",
			message: "Fingerprint / biometric cancelled. Try again to vote."
		};
		return {
			ok: true,
			mode: "fallback",
			message: "Using device fingerprint (platform authenticator not available for this site)."
		};
	}
}
async function getDeviceFingerprint(pollId) {
	if (typeof window === "undefined") return {
		hash: "",
		hint: "ssr"
	};
	const parts = [
		pollId,
		navigator.userAgent || "",
		navigator.language || "",
		String(screen.width) + "x" + String(screen.height),
		String(screen.colorDepth || ""),
		Intl.DateTimeFormat().resolvedOptions().timeZone || "",
		canvasFingerprint(),
		String(navigator.deviceMemory || ""),
		String(navigator.hardwareConcurrency || "")
	];
	let salt = localStorage.getItem("ll-poll-fp-salt");
	if (!salt) {
		salt = crypto.randomUUID();
		localStorage.setItem("ll-poll-fp-salt", salt);
	}
	parts.push(salt);
	return {
		hash: await sha256Hex(parts.join("|")),
		hint: `${navigator.platform || "web"} · ${screen.width}x${screen.height}`
	};
}
//#endregion
//#region src/components/poll-comments.tsx
var import_jsx_runtime = require_jsx_runtime();
function PollComments({ pollId, enabled }) {
	const { user } = useCurrentUserState();
	const [comments, setComments] = (0, import_react.useState)([]);
	const [on, setOn] = (0, import_react.useState)(enabled);
	const [body, setBody] = (0, import_react.useState)("");
	const [replyTo, setReplyTo] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [err, setErr] = (0, import_react.useState)("");
	const load = (0, import_react.useCallback)(async () => {
		try {
			const res = await listPollCommentsFn({ data: { pollId } });
			setComments(res.comments || []);
			setOn(res.enabled !== false);
		} catch {
			setComments([]);
		}
	}, [pollId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	if (!on) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-8 text-sm text-mute",
		children: "Comments are turned off for this poll."
	});
	async function submit(e) {
		e.preventDefault();
		if (!user) {
			setErr("Sign in to comment.");
			return;
		}
		setBusy(true);
		setErr("");
		try {
			await postPollCommentFn({ data: {
				pollId,
				body,
				parentId: replyTo || void 0
			} });
			setBody("");
			setReplyTo(null);
			await load();
		} catch (ex) {
			setErr(ex?.message || "Could not post");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10 border-t border-line pt-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl text-ink",
				children: "Discussion"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-mute",
				children: "Comments and replies · moderated by LedgerlinePress"
			}),
			!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "text-teal-800 underline",
						children: "Sign in"
					}),
					" ",
					"to join the conversation."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "mt-4 space-y-2",
				children: [
					replyTo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-mute",
						children: [
							"Replying…",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "underline",
								onClick: () => setReplyTo(null),
								children: "cancel"
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						rows: 3,
						value: body,
						onChange: (e) => setBody(e.target.value),
						placeholder: replyTo ? "Write a reply…" : "Share your thoughts…",
						required: true,
						maxLength: 2e3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						disabled: busy,
						children: busy ? "Posting…" : replyTo ? "Post reply" : "Post comment"
					}),
					err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-red-700",
						children: err
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-6 space-y-4",
				children: [comments.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-lg border border-line bg-card p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-mute",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-ink",
									children: c.authorName || "Member"
								}),
								c.authorHandle ? ` · @${c.authorHandle}` : "",
								c.createdAt ? ` · ${new Date(c.createdAt).toLocaleString()}` : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 whitespace-pre-wrap text-sm text-slate-800",
							children: c.body
						}),
						user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-1 text-xs text-teal-800 underline",
							onClick: () => setReplyTo(c.id),
							children: "Reply"
						}) : null,
						(c.replies || []).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-2 border-l-2 border-line pl-3",
							children: c.replies.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-mute",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-ink",
									children: r.authorName || "Member"
								}), r.createdAt ? ` · ${new Date(r.createdAt).toLocaleString()}` : ""]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 whitespace-pre-wrap text-sm text-slate-700",
								children: r.body
							})] }, r.id))
						}) : null
					]
				}, c.id)), !comments.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-mute",
					children: "No comments yet — be the first."
				}) : null]
			})
		]
	});
}
//#endregion
//#region src/routes/polls/$id.tsx?tsr-split=component
function CelebrationBanner({ winner }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative overflow-hidden rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-rose-50 to-emerald-50 p-6 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute inset-0 text-4xl opacity-40 select-none",
				"aria-hidden": true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute left-2 top-2",
						children: "🌸"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute right-4 top-3",
						children: "🌺"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute left-8 bottom-2",
						children: "🌼"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute right-6 bottom-4",
						children: "🌻"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute left-1/3 top-1",
						children: "🌷"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute right-1/3 bottom-1",
						children: "💐"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute left-1/2 top-4",
						children: "🌹"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "relative text-xs font-bold uppercase tracking-widest text-amber-800",
				children: "Winner announced"
			}),
			winner?.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: winner.imageUrl,
				alt: winner.label,
				className: "relative mx-auto mt-3 h-28 w-28 rounded-full border-4 border-white object-cover shadow-lg"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative mx-auto mt-3 flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-white text-4xl shadow-lg",
				children: "🏆"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "relative mt-3 font-serif text-2xl text-ink",
				children: winner?.label || "Winner"
			}),
			winner?.party ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "relative mt-1 text-sm text-mute",
				children: winner.party
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "relative mt-2 text-sm text-emerald-800",
				children: "🎉 Celebrations are on — flowers all around!"
			})
		]
	});
}
function PollDetailPage() {
	const { chrome, pollId, counties } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [poll, setPoll] = (0, import_react.useState)(null);
	const [county, setCounty] = (0, import_react.useState)("");
	const [voterPhone, setVoterPhone] = (0, import_react.useState)("");
	const [constituency, setConstituency] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [unlockId, setUnlockId] = (0, import_react.useState)("");
	const [unlockAmount, setUnlockAmount] = (0, import_react.useState)(0);
	const load = (0, import_react.useCallback)(async () => {
		try {
			const res = await getElectionPollFn({ data: {
				id: pollId,
				userId: user?.id
			} });
			if (!res?.poll) {
				setErr("Poll not found or the poll server returned an empty response.");
				return;
			}
			setErr("");
			setPoll(res.poll);
		} catch (e) {
			setErr(e?.message || "Could not load poll");
		}
	}, [pollId, user?.id]);
	(0, import_react.useEffect)(() => {
		load();
		const t = window.setInterval(() => void load(), 12e3);
		return () => clearInterval(t);
	}, [load]);
	async function onVote(optionId) {
		setErr("");
		setMsg("");
		if (!user) {
			setErr("Register or sign in to vote.");
			return;
		}
		if (!county) {
			setErr("Select your county.");
			return;
		}
		if (!constituency.trim()) {
			setErr("Enter your constituency.");
			return;
		}
		if (!voterPhone.replace(/\D/g, "").length || voterPhone.replace(/\D/g, "").length < 9) {
			setErr("Enter a valid phone number (prevents double voting).");
			return;
		}
		setBusy(true);
		try {
			const bio = await requestBiometricPresence(pollId);
			if (!bio.ok) {
				setErr(bio.message || "Biometric verification failed.");
				setBusy(false);
				return;
			}
			const { hash, hint } = await getDeviceFingerprint(pollId);
			if (poll?.requireFingerprint && !hash) {
				setErr("Could not verify device. Try another browser.");
				setBusy(false);
				return;
			}
			const res = await voteElectionPollFn({ data: {
				pollId,
				optionId,
				county,
				constituency: constituency.trim(),
				fingerprintHash: hash,
				voterPhone,
				deviceHint: hint + (bio.mode === "webauthn" ? " · biometric" : "")
			} });
			setMsg(res.message);
			await load();
		} catch (e) {
			setErr(e?.message || "Vote failed");
		} finally {
			setBusy(false);
		}
	}
	async function startUnlock() {
		if (!user) {
			setErr("Sign in to unlock results.");
			return;
		}
		setBusy(true);
		setErr("");
		try {
			const res = await startPollUnlockPaymentFn({ data: { pollId } });
			if (res.alreadyPaid) {
				await unlockPollResultsFn({ data: {
					pollId,
					method: "already"
				} });
				setMsg("Results already unlocked.");
				await load();
			} else {
				setUnlockId(res.unlockId);
				setUnlockAmount(res.amountCents);
			}
		} catch (e) {
			setErr(e?.message || "Could not start unlock");
		} finally {
			setBusy(false);
		}
	}
	async function confirmUnlockPaid() {
		try {
			await unlockPollResultsFn({ data: {
				pollId,
				method: "mpesa",
				paymentRef: unlockId
			} });
			setMsg("Results unlocked!");
			setUnlockId("");
			await load();
		} catch (e) {
			setErr(e?.message || "Unlock failed");
		}
	}
	if (!poll && !err) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-3xl px-3 py-16 text-center text-mute",
			children: "Loading poll…"
		})
	});
	if (!poll) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-3xl px-3 py-16 text-center text-red-700",
			children: err
		})
	});
	const voted = !!poll.hasVoted;
	const locked = !!poll.locked;
	const open = poll.status === "active";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/polls",
					className: "text-sm text-teal-800 underline",
					children: "← All polls"
				}),
				poll.celebrating && poll.winner ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CelebrationBanner, { winner: poll.winner }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-center text-xs text-mute",
						children: ["Celebrations are also running across the whole website.", poll.publicResultsReady ? " Full tallies are now public." : poll.publicResultsAt ? ` Detailed results stay locked until ${new Date(poll.publicResultsAt).toLocaleString()} — unlock early on this page.` : " Detailed results stay locked until the public release window."]
					})]
				}) : null,
				poll.adsEnabled !== false ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, { pageKey: "poll_detail" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseAdSlot, {
						placement: "poll_detail",
						className: "mt-2"
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 text-xs font-semibold uppercase tracking-wide text-claret",
					children: poll.status === "active" ? "Open for voting" : "Closed"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 font-serif text-3xl text-ink",
					children: poll.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-lg text-slate-800",
					children: poll.question
				}),
				poll.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: poll.description
				}) : null,
				poll.endsAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-mute",
					children: [
						"Deadline: ",
						new Date(poll.endsAt).toLocaleString(),
						poll.totalVotes ? ` · ${poll.totalVotes.toLocaleString()} votes cast` : ""
					]
				}) : null,
				open && !voted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 space-y-3 rounded-xl border border-line bg-card p-4",
					children: !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/join",
								className: "font-medium text-teal-800 underline",
								children: "Register or sign in"
							}),
							" ",
							"to vote. One account · one device fingerprint · one vote."
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-ink",
							children: "Your location (required)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs text-mute",
										children: "Phone number (required)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " mt-1 w-full",
										type: "tel",
										inputMode: "tel",
										autoComplete: "tel",
										value: voterPhone,
										onChange: (e) => setVoterPhone(e.target.value),
										placeholder: "07XX XXX XXX",
										required: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-[11px] text-mute",
										children: "Used to prevent double voting."
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs text-mute",
									children: "County"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: inputClass + " mt-1 w-full",
									value: county,
									onChange: (e) => setCounty(e.target.value),
									required: true,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Select county"
									}), counties.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c.name,
										children: c.name
									}, c.code))]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs text-mute",
										children: "Constituency"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " mt-1 w-full",
										value: constituency,
										onChange: (e) => setConstituency(e.target.value),
										placeholder: "e.g. Westlands",
										required: true
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute",
							children: "When you press Vote you will be asked for fingerprint / device verification to prevent double voting across devices."
						})
					] })
				}) : null,
				voted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-900",
					children: [
						"You voted",
						poll.myCounty ? ` from ${poll.myCounty}` : "",
						poll.myConstituency ? ` · ${poll.myConstituency}` : "",
						". Voting is locked for this poll."
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-6 space-y-4",
					children: (poll.options || []).map((o) => {
						const isMine = poll.myOptionId === o.id;
						const disabled = busy || !open || voted || !user;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: `rounded-xl border p-4 ${isMine ? "border-claret bg-claret/5" : "border-line bg-card"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-4",
								children: [o.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: o.imageUrl,
									alt: "",
									className: "h-20 w-20 shrink-0 rounded-xl object-cover border border-line"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-2xl",
									children: "👤"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold text-ink",
												children: o.label
											}), o.party ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-0.5 text-xs font-semibold uppercase tracking-wide",
												style: { color: o.partyColor || void 0 },
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "mr-1 inline-block h-2 w-2 rounded-full align-middle",
													style: { background: o.partyColor || "#888" }
												}), o.party]
											}) : null] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: btnClass + " text-sm",
												disabled,
												onClick: () => void onVote(o.id),
												children: voted ? isMine ? "Your choice" : "Locked" : open ? "Vote for candidate" : "Closed"
											})]
										}),
										o.bio ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-xs text-mute",
											children: o.bio
										}) : null,
										!locked && o.pct != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-xs text-mute",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [o.pct, "%"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Number(o.votes || 0).toLocaleString(), " votes"] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-1 h-2 overflow-hidden rounded-full bg-line",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-full rounded-full bg-claret transition-all duration-700",
													style: { width: `${Math.min(100, o.pct)}%` }
												})
											})]
										}) : null
									]
								})]
							})
						}, o.id);
					})
				}),
				locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-xl text-ink",
							children: "Unlock live results"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-slate-700",
							children: [
								"See percentages, ticking tallies, and votes by county & constituency. Token set by admin:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: "text-claret",
									children: ["KSh ", ((poll.resultsPriceCents || 0) / 100).toLocaleString()]
								})
							]
						}),
						!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/join",
									className: "font-medium text-teal-800 underline",
									children: "Register"
								}),
								" ",
								"to see the real results after payment."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " mt-4",
							disabled: busy,
							onClick: () => void startUnlock(),
							children: "Unlock with M-Pesa"
						}), unlockId && unlockAmount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentOptionsPanel, {
								featureKey: "polls",
								amountCents: unlockAmount,
								refId: unlockId,
								description: `Poll results · ${poll.title}`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mt-3 text-sm text-teal-800 underline",
								onClick: () => void confirmUnlockPaid(),
								children: "I have paid — show results"
							})]
						}) : null] })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-xl text-ink",
							children: "Live dashboard"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute",
							children: "Tallies refresh automatically every few seconds."
						}),
						(poll.byCounty || []).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-ink",
							children: "Votes by county"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 space-y-1",
							children: poll.byCounty.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex justify-between rounded border border-line px-3 py-1.5 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.county }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: Number(r.votes).toLocaleString() })]
							}, r.county))
						})] }) : null,
						(poll.byConstituency || []).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-ink",
							children: "Votes by constituency"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 max-h-64 space-y-1 overflow-y-auto",
							children: poll.byConstituency.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex justify-between rounded border border-line px-3 py-1.5 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [r.constituency, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-mute",
									children: [" · ", r.county]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: Number(r.votes).toLocaleString() })]
							}, `${r.county}-${r.constituency}`))
						})] }) : null
					]
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-green-800",
					children: msg
				}) : null,
				err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-red-700",
					children: err
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PollComments, {
					pollId,
					enabled: poll.commentsEnabled !== false
				})
			]
		})
	});
}
//#endregion
export { PollDetailPage as component };

//# sourceMappingURL=_id-GGrHDdv_.js.map