import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { Oi as jobCvSettingsFn, S as jobBySlugFn, p as getHome } from "./api-functions-CuxPHAhH.js";
//#region src/routes/jobs/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-g8DDT2_A.js");
var Route = createFileRoute("/jobs/$slug")({
	loader: async ({ params }) => {
		const home = await getHome();
		const job = await jobBySlugFn({ data: params.slug });
		let cvSettings = null;
		try {
			cvSettings = await jobCvSettingsFn();
		} catch {
			cvSettings = null;
		}
		return {
			chrome: home.chrome,
			today: home.today,
			job,
			cvSettings
		};
	},
	head: ({ loaderData }) => {
		const job = loaderData?.job;
		const schema = job ? {
			"@context": "https://schema.org",
			"@type": "JobPosting",
			title: job.title,
			description: (job.description || "").slice(0, 5e3),
			datePosted: job.publishedAt || void 0,
			validThrough: job.applicationDeadline || job.deadline || job.expiresAt || void 0,
			employmentType: (job.employmentType || "FULL_TIME").toUpperCase(),
			hiringOrganization: {
				"@type": "Organization",
				name: job.companyName || "Employer",
				sameAs: job.companyWebsite || void 0,
				logo: job.companyLogo || void 0
			},
			jobLocation: job.city ? {
				"@type": "Place",
				address: {
					"@type": "PostalAddress",
					addressLocality: job.city,
					addressCountry: "KE"
				}
			} : void 0,
			baseSalary: job.salaryMin || job.salaryMax ? {
				"@type": "MonetaryAmount",
				currency: job.currency || "KES",
				value: {
					"@type": "QuantitativeValue",
					minValue: job.salaryMin || void 0,
					maxValue: job.salaryMax || job.salaryMin || void 0,
					unitText: "MONTH"
				}
			} : void 0,
			url: `https://www.ledgerlinepress.com/jobs/${job.slug}`
		} : null;
		return {
			meta: [
				{ title: job ? `${job.seoTitle || job.title} · Jobs` : "Job" },
				{
					name: "description",
					content: job?.seoDescription || job?.description?.slice(0, 160) || ""
				},
				{
					property: "og:title",
					content: job ? job.title : "Job"
				},
				{
					property: "og:description",
					content: job?.seoDescription || job?.description?.slice(0, 160) || ""
				},
				{
					property: "og:image",
					content: job?.companyLogo || job?.coverUrl || "/og.jpg"
				},
				{
					name: "twitter:card",
					content: "summary_large_image"
				},
				{
					name: "twitter:title",
					content: job ? job.title : "Job"
				},
				{
					name: "twitter:description",
					content: job?.seoDescription || job?.description?.slice(0, 160) || ""
				},
				{
					name: "twitter:image",
					content: job?.companyLogo || job?.coverUrl || "/og.jpg"
				}
			],
			scripts: schema ? [{
				type: "application/ld+json",
				children: JSON.stringify(schema)
			}] : []
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-DwZJlbwe.js.map