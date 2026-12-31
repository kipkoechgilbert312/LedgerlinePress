# Franchise access switches (v36)

Admins control two author-facing options. Anything switched off is removed from author
screens and blocked on the server.

## Switches (Franchise rates card, admin view → "Author access")
- Show franchise earning rates to authors.
- Authors can create franchise stories.

Both default to on. Changes apply immediately on author pages.

## What authors see
Rates switched off:
- The "Franchise stories earn more" rates card is removed from the author Franchise
  performance tab and from the desk Reward rates tab.
- The rates are not sent to the author's browser.

Creation switched off:
- "◆ Franchise story" button removed from the studio and the dashboard.
- "◆ Write a franchise story" button removed from the dashboard and the performance tab.
- Franchise option removed from the compose page. /author/compose?format=franchise shows a
  "closed" message.
- "Write a story" removed from the desk franchise panel and the desk navigation for authors.

Both switches off:
- The "Franchise performance" sidebar tab and dashboard button are removed.

Staff (editors and admins) always keep their franchise tools.

## Server enforcement
- Creating or saving a franchise story is refused for authors while creation is off, even if
  a request is made directly.
- Franchise options are empty for authors while creation is off.
- Rates are not returned to authors while rates are off.
- Only admins can change the switches.

## Files
- src/lib/news/franchise.ts: switch storage (franchise_rates columns, default on),
  enforcement, franchisePolicyFn, franchisePolicySaveFn
- src/components/franchise-policy.tsx (new): shared hook, hides features until known
- src/components/franchise-rates.tsx: admin switches; hidden from authors when off
- src/components/author-studio-shell.tsx, src/routes/author/dashboard.tsx,
  src/routes/author/compose.tsx, src/components/author-franchise-panel.tsx: author screens
- src/components/franchise-desk-panel.tsx, src/components/desk-app.tsx: desk screens
