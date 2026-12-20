import { authClient } from "./client";
import { withTimeout } from "./with-timeout";

/** Email sign-in that cannot hang. After 20 seconds it fails with a message and the form keeps the typed details. */
export function signInEmailTimed(opts: Parameters<typeof authClient.signIn.email>[0]) {
  return withTimeout(
    authClient.signIn.email(opts) as Promise<any>,
    20000,
    "Sign-in is taking too long. Check your connection, then try again. Your email is still filled in.",
  );
}
