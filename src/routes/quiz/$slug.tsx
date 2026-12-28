import { pageHead } from "@/lib/news/seo-page";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { QuizPlayer } from "@/components/quiz-player";
import { getQuizFn } from "@/lib/news/varient-parity";
import { getHome } from "@/lib/news/api-functions";

export const Route = createFileRoute("/quiz/$slug")({
  head: ({ params, matches }) => {
    const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
    return pageHead(`/quiz/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
  },
  loader: async ({ params }) => {
    const [quiz, home] = await Promise.all([getQuizFn({ data: params.slug }), getHome()]);
    return { quiz, chrome: home.chrome };
  },
  component: QuizPage,
});

function QuizPage() {
  const { quiz, chrome } = Route.useLoaderData();
  if (!quiz || quiz.status !== "published") {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="font-serif text-2xl">Quiz not found</h1>
          <a href="/" className="mt-4 inline-block text-claret underline">
            Home
          </a>
        </div>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl px-4 py-8">
        <QuizPlayer quiz={quiz} />
      </div>
    </SiteFrame>
  );
}
