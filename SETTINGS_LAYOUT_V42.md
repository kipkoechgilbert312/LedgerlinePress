# Site settings layout (v42)

## What changed
- Status bar at the top of Desk → Settings: shows the number of unsaved changes, or
  "Everything is saved.", with "Save all settings". It stays visible while scrolling.
- Section navigation on the left (large screens): all 26 sections, each linked to its place
  on the page. On small screens the list sits above the form.
- Each section has a stable anchor (for example #ss-seo).
- The unsaved count compares the form with the last loaded or saved values.

## What did not change
- Every field, its meaning and its save behaviour. The layout change does not touch what gets
  saved, so the fixes in v41 still apply.

## Check
1. Open Desk → Settings. The status bar says "Everything is saved."
2. Change any field. The bar shows "1 unsaved change" and the button enables.
3. Click a section in the navigation. The page scrolls to it.
4. Save. The bar returns to "Everything is saved."
