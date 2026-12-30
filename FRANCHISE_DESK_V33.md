# Editorial franchises v33: in-shell desk and fixes

## What changed
- One "Franchises and review" entry in the desk navigation, inside the admin layout. It opens
  `src/components/franchise-desk-panel.tsx`, which replaces the two stand-alone pages.
- The panel shows the sections each role may use: franchise management and homepage debate
  (admins), review queue (editors and admins), writing, my stories, and reward rates.
- Legacy addresses `/franchise-desk` and `/desk/franchises` open the same panel.

## Fixes
- Reward rates ("Franchise stories earn more") no longer crash with
  "Cannot read properties of undefined (reading 'rows')". The card checks every response and
  shows a clear message on failure.
- Editing one of your own stories now updates that story instead of creating a copy.
- Review feedback is typed in the panel, not in a browser prompt.
- Approving a story no longer reports failure if the reward step fails; the failure is logged.
- The review queue keeps stories whose author profile is missing (left join).

## Files
- src/components/franchise-desk-panel.tsx (new)
- src/components/franchise-rates.tsx (rewritten)
- src/components/desk-redirect.tsx (new, shared by all legacy desk routes)
- src/components/desk-app.tsx (navigation and panel wiring)
- src/lib/news/franchise.ts (queue join, isolated reward step)
- src/routes/franchise-desk.tsx, src/routes/desk/franchises.tsx (redirects)
- src/routes/desk.eventshub-*.tsx (now import the shared redirect)
