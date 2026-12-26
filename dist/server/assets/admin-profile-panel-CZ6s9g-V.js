import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as authClient } from "./client-y9ixMd4p.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
//#region src/components/admin-profile-panel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AdminProfilePanel({ displayName: initialName, handle: initialHandle }) {
	const { user, isPending } = useCurrentUserState();
	const [name, setName] = (0, import_react.useState)(initialName || "");
	const [email, setEmail] = (0, import_react.useState)("");
	const [newEmail, setNewEmail] = (0, import_react.useState)("");
	const [currentPassword, setCurrentPassword] = (0, import_react.useState)("");
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [emailPassword, setEmailPassword] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const e = user?.email || "";
		setEmail(e);
		setNewEmail(e);
		if (!name && (user?.name || user?.displayName)) setName(user?.name || user?.displayName || "");
	}, [user, name]);
	async function saveName(e) {
		e.preventDefault();
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const anyClient = authClient;
			if (typeof anyClient.updateUser === "function") {
				const r = await anyClient.updateUser({ name: name.trim().slice(0, 80) });
				if (r?.error) throw new Error(r.error.message || "Could not update name");
			} else {
				const { ensureProfileFn } = await import("./api-functions-1dd7BmeV.js").then((n) => n.r);
				try {
					const { updateMyProfileFn } = await import("./api-functions-1dd7BmeV.js").then((n) => n.r);
					if (typeof updateMyProfileFn === "function") await updateMyProfileFn({ data: { displayName: name.trim().slice(0, 80) } });
				} catch {
					await ensureProfileFn({ data: {} });
				}
			}
			try {
				const { updateAdminProfileFn } = await import("./admin-profile-function-CldzlR9M.js");
				await updateAdminProfileFn({ data: { displayName: name.trim().slice(0, 80) } });
			} catch {}
			setMsg("Display name updated.");
		} catch (ex) {
			setErr(ex?.message || "Could not update name");
		} finally {
			setBusy(false);
		}
	}
	async function changeEmail(e) {
		e.preventDefault();
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const next = newEmail.trim().toLowerCase();
			if (!next || !next.includes("@")) throw new Error("Enter a valid email address.");
			if (next === email.toLowerCase()) throw new Error("That is already your email.");
			if (!emailPassword) throw new Error("Enter your current password to change email.");
			const anyClient = authClient;
			if (typeof anyClient.changeEmail === "function") {
				const r = await anyClient.changeEmail({
					newEmail: next,
					callbackURL: typeof window !== "undefined" ? window.location.origin + "/desk" : "/desk"
				});
				if (r?.error) throw new Error(r.error.message || "Could not change email");
				setMsg("Email change requested. Check your inbox if verification is required.");
			} else {
				const { updateAdminProfileFn } = await import("./admin-profile-function-CldzlR9M.js");
				await updateAdminProfileFn({ data: {
					newEmail: next,
					currentPassword: emailPassword
				} });
				setEmail(next);
				setMsg("Email updated.");
			}
		} catch (ex) {
			setErr(ex?.message || "Could not change email");
		} finally {
			setBusy(false);
		}
	}
	async function changePassword(e) {
		e.preventDefault();
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			if (!currentPassword) throw new Error("Enter your current password.");
			if (newPassword.length < 8) throw new Error("New password must be at least 8 characters.");
			if (newPassword !== confirmPassword) throw new Error("New passwords do not match.");
			const anyClient = authClient;
			if (typeof anyClient.changePassword === "function") {
				const r = await anyClient.changePassword({
					currentPassword,
					newPassword,
					revokeOtherSessions: true
				});
				if (r?.error) throw new Error(r.error.message || "Could not change password");
				setMsg("Password updated. Other sessions were signed out.");
			} else {
				const { updateAdminProfileFn } = await import("./admin-profile-function-CldzlR9M.js");
				await updateAdminProfileFn({ data: {
					currentPassword,
					newPassword
				} });
				setMsg("Password updated.");
			}
			setCurrentPassword("");
			setNewPassword("");
			setConfirmPassword("");
		} catch (ex) {
			setErr(ex?.message || "Could not change password");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-2xl text-ink sm:text-3xl",
				children: "Your profile"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Update how your name appears on the desk, change the sign-in email, or set a new password."
			})] }),
			isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "Loading session…"
			}) : null,
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900",
				children: msg
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800",
				children: err
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: saveName,
						className: "rounded-2xl border border-line bg-card p-5 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-ink",
								children: "Display name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-mute",
								children: "Shown on the desk header and audit trail."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mt-4 block text-xs font-semibold text-mute",
								children: "Name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1",
								value: name,
								onChange: (e) => setName(e.target.value),
								maxLength: 80,
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-mute",
								children: ["Handle: @", initialHandle || "admin"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: busy,
								className: btnClass + " mt-4 bg-slate-900 text-white disabled:opacity-60",
								children: "Save name"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: changeEmail,
						className: "rounded-2xl border border-line bg-card p-5 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-ink",
								children: "Change email"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-mute",
								children: ["Current sign-in email: ", email || "—"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mt-4 block text-xs font-semibold text-mute",
								children: "New email"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1",
								type: "email",
								value: newEmail,
								onChange: (e) => setNewEmail(e.target.value),
								required: true,
								autoComplete: "email"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mt-3 block text-xs font-semibold text-mute",
								children: "Current password"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1",
								type: "password",
								value: emailPassword,
								onChange: (e) => setEmailPassword(e.target.value),
								required: true,
								autoComplete: "current-password"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: busy,
								className: btnClass + " mt-4 bg-slate-900 text-white disabled:opacity-60",
								children: "Update email"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: changePassword,
						className: "rounded-2xl border border-line bg-card p-5 shadow-sm lg:col-span-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-ink",
								children: "Change password"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-mute",
								children: "Use a strong password (at least 8 characters). Other sessions may be signed out."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 grid gap-3 sm:grid-cols-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold text-mute",
										children: "Current password"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " mt-1",
										type: "password",
										value: currentPassword,
										onChange: (e) => setCurrentPassword(e.target.value),
										required: true,
										autoComplete: "current-password"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold text-mute",
										children: "New password"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " mt-1",
										type: "password",
										value: newPassword,
										onChange: (e) => setNewPassword(e.target.value),
										required: true,
										minLength: 8,
										autoComplete: "new-password"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold text-mute",
										children: "Confirm new password"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " mt-1",
										type: "password",
										value: confirmPassword,
										onChange: (e) => setConfirmPassword(e.target.value),
										required: true,
										minLength: 8,
										autoComplete: "new-password"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: busy,
								className: btnClass + " mt-4 bg-claret text-white disabled:opacity-60",
								children: "Update password"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-mute",
				children: [
					"Forgot the current password? Use",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/login",
						className: "font-semibold text-claret underline",
						children: "Sign in → Forgot password"
					}),
					" ",
					"on the login form."
				]
			})
		]
	});
}
//#endregion
export { AdminProfilePanel as t };

//# sourceMappingURL=admin-profile-panel-CZ6s9g-V.js.map