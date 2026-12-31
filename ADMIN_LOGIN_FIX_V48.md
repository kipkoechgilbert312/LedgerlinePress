# Admin sign-in: subscriber → author → admin bounce (v48)

## Cause
- One person can have several sign-in identities for the same email: the main account, one per
  page type (author, reporter, subscriber…) and an admin identity.
- The sign-in picked an identity from the page used. Signing in as an admin from a non-admin
  page could select a new identity with no profile yet. That identity was created as a
  subscriber, so the dashboard sent the browser to the subscriber home.
- Dashboards redirect on load, and each redirect rewrote the stored role. The browser moved
  subscriber → author → admin as the roles updated.

## What changed
- Sign-in: when any identity for the email is staff (admin, super admin or editor), that identity
  is used on every sign-in page. An admin no longer lands on a new identity.
- Redirect guard: more than three automatic redirects within 15 seconds stop, so the browser can
  no longer bounce between pages. The page stays put.

## Check
1. Sign in at the admin page with the admin email. You should go straight to the desk.
2. Sign in at the author page with the same email. You should also reach the desk (staff always do).
3. Sign out, sign in again. There should be no intermediate pages.
4. If you still see a bounce, open the browser console and send the lines that start with
   "[ensureProfile]" or any error, plus the page addresses you pass through.

## Not verified here
The database and the running app are not available in this environment. These changes were made
from the code paths; please test the four checks above.
