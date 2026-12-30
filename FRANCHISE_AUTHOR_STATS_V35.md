# Author franchise earnings and performance (v35)

## Where authors see it
- Author studio: "Franchise performance" tab (sidebar, marked ◆).
- Author dashboard: "Franchise performance" button in the overview.

## What authors see
- Current franchise reward rates beside the normal rates (read-only for authors).
- Headline figures: published franchise stories, in review, reads, likes, comments and shares,
  and total franchise earnings.
- Performance by franchise: stories, published count, reads, likes and earnings.
- Each franchise story: status, reads, likes, comments, shares, earnings and publish date.
  Published stories link to the public story page.

## Data
- Only the signed-in author's own franchise stories are returned.
- Earnings come from the earnings ledger for each story, so they match the Earnings tab.
- Reads, likes, comments and shares come from the same counters used by the author studio.

## Files
- src/lib/news/franchise.ts: authorFranchiseStatsFn
- src/components/author-franchise-panel.tsx (new)
- src/components/author-studio-shell.tsx: new sidebar tab
- src/routes/author/dashboard.tsx: tab and overview button
