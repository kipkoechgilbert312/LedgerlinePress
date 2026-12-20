import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";

export const Route = createFileRoute("/do-not-sell")({
  loader: async () => ({ chrome: (await getHome()).chrome }),
  component: function DoNotSellPage() {
    const { chrome } = Route.useLoaderData();
    return (
      <SiteFrame chrome={chrome}>
        <article className="mx-auto max-w-2xl space-y-4 px-4 py-10">
          <h1 className="font-serif text-3xl text-claret">Do not sell or share my personal information</h1>
          <p className="text-sm text-mute">
            LedgerlinePress respects applicable privacy rights. Use cookie settings on any page to limit analytics and
            advertising cookies. Contact us to request access or deletion of account data.
          </p>
          <ul className="list-disc pl-5 text-sm space-y-2">
            <li>
              <button
                type="button"
                className="text-claret underline"
                onClick={() => {
                  try {
                    localStorage.setItem("ll-cookie-consent", "essential");
                    window.location.reload();
                  } catch {
                    /* */
                  }
                }}
              >
                Essential cookies only
              </button>
            </li>
            <li>
              <Link to="/privacy" className="text-claret underline">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-claret underline">
                Contact
              </Link>
            </li>
          </ul>
        </article>
      </SiteFrame>
    );
  },
});
