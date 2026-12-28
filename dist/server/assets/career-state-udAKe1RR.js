//#region src/lib/news/career-state.ts
var ACTIVE_CV_ORDER = [
	"pending",
	"paid",
	"in_progress"
];
function careerState(f) {
	if (!f.signedIn) return "anonymous";
	if (f.role === "employer") return "employer";
	if (f.cvOrderStatuses.some((s) => ACTIVE_CV_ORDER.includes(s))) return "cv_order_pending";
	if (f.cvCount === 0) return "no_cv";
	if (f.cvOrderStatuses.includes("delivered")) return "cv_completed";
	if (f.careerInterests.length === 0) return "no_career_prefs";
	if (f.matchCount > 0) return "matches";
	return "cv_improve";
}
/** The single prompt for each state. Kept short: one sentence and one link. */
var CAREER_PROMPTS = {
	anonymous: {
		text: "Build a CV that gets read, and find jobs that fit your skills.",
		href: "/services",
		cta: "Explore CV and career help"
	},
	employer: {
		text: "Post a role and reach job seekers in Kenya.",
		href: "/employer/dashboard",
		cta: "Open your employer dashboard"
	},
	cv_order_pending: {
		text: "Your CV order is in progress.",
		href: "/my-space",
		cta: "Check your CV order"
	},
	no_cv: {
		text: "Create your first CV.",
		href: "/services",
		cta: "Create your CV"
	},
	cv_completed: {
		text: "Your CV is ready. Explore jobs that match your profile.",
		href: "/jobs",
		cta: "See matching jobs"
	},
	no_career_prefs: {
		text: "Choose career interests to improve your job matches.",
		href: "/explore-services",
		cta: "Choose career interests"
	},
	matches: {
		text: "",
		href: "/jobs",
		cta: "See all matches"
	},
	cv_improve: {
		text: "Improve your CV or check its status.",
		href: "/services",
		cta: "Improve your CV"
	}
};
/** Text for the match state, with the count. Never shows more than one number. */
function matchPrompt(count) {
	return count === 1 ? "1 job matches your interests." : `${count} jobs match your interests.`;
}
//#endregion
export { careerState as n, matchPrompt as r, CAREER_PROMPTS as t };

//# sourceMappingURL=career-state-udAKe1RR.js.map