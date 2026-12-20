import { createFileRoute } from "@tanstack/react-router";
import { HopeNav, HopeFooter } from "@/components/hope-chrome";
import { HopeCreatorStudio } from "@/components/hope-creator-studio";

export const Route = createFileRoute("/hope/studio")({
  component: HopeStudioPage,
});

function HopeStudioPage() {
  return (
    <main className="min-h-screen bg-[#faf6f4] text-ink">
      <HopeNav />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <HopeCreatorStudio />
      </div>
      <HopeFooter />
    </main>
  );
}
