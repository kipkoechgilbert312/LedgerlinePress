# System, Setup, Settings, Security, Profile: fixes from a code review (v46)

Honest status: the database and the running app are not available in this environment, so these
sections have NOT been run. This release fixes the specific problems found by reading the code
and checking data shapes. Earlier notes that called these sections "finished" were premature.

## Fixed in this release
- Security: the abuse-limits panel was rendered twice, and the Security tab also showed the Profile
  card. Each panel now appears once, and Profile lives only on the Profile tab.
- Setup: migration status errors were shown as "Up to date". They now show "Could not check" and the
  error. A migration that fails now reports which file stopped it.

## Checked and found consistent
- Every project import in the desk and admin components resolves and exports the name used.
- Every component the desk renders is defined or imported.
- Response fields read by System (health), Setup (status, run results), Security (events, audit,
  moderation) match what the server returns.

## Still needs a real run to confirm
- Each tab's actions against the live database (save, publish, maintenance, migrations, comment hide).
- Layout on phone and desktop widths.

## Please send, for any section that still fails
- The exact message shown, or "blank screen".
- The browser console error (open developer tools, Console tab, copy the red text).
- The action you took (for example "clicked Save all settings").
