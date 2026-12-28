import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { mt as listPublicEventsFn } from "./api-functions-CBM3cqiq.js";
import { n as withRule } from "./seo-page-Cn69M3fL.js";
//#region src/routes/events.tsx
var $$splitComponentImporter = () => import("./events-eN_DoQj5.js");
var Route = createFileRoute("/events")({
	head: ({ matches }) => withRule("/events", matches, {
		meta: [
			{ title: "Upcoming Events · LedgerlinePress" },
			{
				name: "description",
				content: "Discover concerts, workshops, networking and community events on LedgerlinePress. Filter by category, date and price."
			},
			{
				name: "robots",
				content: "index,follow,max-image-preview:large"
			}
		],
		links: [{
			rel: "canonical",
			href: "/events"
		}]
	}),
	loader: async () => ({ events: await listPublicEventsFn({ data: { limit: 60 } }).catch(() => []) }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
/**
* `/events` is the parent of `/events/dashboard` (events.dashboard.tsx). Without an
* <Outlet /> the parent page swallowed the child, so signing in to EventsHub landed on
* this public listing instead of the organizer studio. Render the child when one matches.
*/
//#endregion
export { Route as t };

//# sourceMappingURL=events-D6g3nzi1.js.map