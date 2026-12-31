# Website settings (v38)

Opens inside the admin layout: Desk → Website → Website settings. The old /desk/site-copy
address redirects to it.

## Tabs
- Website text: texts grouped by page (Events, Jobs, Hope, Entertainment, Homepage, CV builder).
  Search, "Changed" markers, Reset to default per text, and a save bar that counts unsaved
  changes with Discard and Save changes. Saves are blocked while a text is empty, over
  6,000 characters, or has a section line without a title and rule.
- CV builder price: current price shown, validated in whole shillings (KES 1 to 1,000,000),
  saved to the CV builder service the public page reads.
- Top bar & navigation: restore core links, and the existing top bar editor.
- Service pages: the existing service page editor.

## Other changes
- Seven text entries that no page reads were removed from the editor.
- "View the homepage" opens the public site in a new tab for checking changes.

## Files
- src/components/website-settings-panel.tsx (new)
- src/lib/site-copy.ts: unused keys removed; getCvPriceFn and saveCvPriceFn added
- src/components/desk-app.tsx: in-shell tab and navigation label
- src/routes/desk/site-copy.tsx: redirect

## Not verified here
The database and the running app are not available in this environment. The checks were made
by reading the code. Please test: edit a homepage-facing text, save, reload the homepage and
confirm the new text; change the CV price and confirm the CV builder shows it; turn a top bar
link off and confirm it disappears from the top bar.
