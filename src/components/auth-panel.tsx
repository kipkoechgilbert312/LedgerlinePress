/**
 * Legacy AuthPanel — re-exports the professional RoleAuthPanel so no route
 * can accidentally render the old red/claret sign-in chrome.
 * Prefer importing RoleAuthPanel directly for pathway-specific logins.
 */
import { RoleAuthPanel } from "@/components/role-auth-panel";

export function AuthPanel({ mode: _mode }: { mode: "login" | "join" }) {
  // Join is handled by /register; login always uses the professional form.
  return <RoleAuthPanel kind="subscriber" />;
}
