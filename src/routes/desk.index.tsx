import { createFileRoute } from "@tanstack/react-router";
import { DeskApp } from "@/components/desk-app";

export const Route = createFileRoute("/desk/")({
  head: () => ({
    meta: [
      { title: "The desk · Ledgerline" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: DeskApp,
});
