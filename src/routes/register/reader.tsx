/**
 * Reader registration — separate from author / contributor forms.
 * Invite links: /register/reader?ref=CODE or /register/reader?invite=CODE
 * Autofills invite + referral fields on the form.
 */
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { RoleRegisterPanel } from "@/components/role-register-panel";

export const Route = createFileRoute("/register/reader")({
  head: () => ({
    meta: [
      { title: "Register · reader · LedgerlinePress" },
      {
        name: "description",
        content: "Create a free reader account — comment, save stories, invite friends, and earn when programmes are enabled.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SiteFrame>
      <RoleRegisterPanel kind="subscriber" />
    </SiteFrame>
  );
}
