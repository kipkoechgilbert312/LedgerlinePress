# Franchise publishing flow fix (v37)

## What was wrong (found by tracing the code)
- Homepage: showed franchise tiles only. Approved franchise stories had no place on the homepage.
- Story pages: franchise stories were saved with the column default tenant, while every other
  article uses the request's tenant. Story pages filter by tenant, so a franchise story could
  resolve as "Story not found" even after approval.
- Save result: the franchise save returned only a status, not the story id. Drafts could not
  be updated reliably after the first save.

## What changed
- Franchise saves write the request's tenant, the same as regular articles.
- Franchise saves return the story id and slug.
- The homepage shows the latest approved franchise stories beneath the franchise tiles.
  Stories open the same story page as every other article.
- Homepage story query uses the same tenant rule as story pages.

## Where each person sees a franchise story
- Author: Portfolio / stories list shows the story with status "Under review", "Revision
  requested", "Rejected" or "Published". The Franchise performance tab lists the same stories.
- Editor and admin: Franchises and review → Review queue, filtered to Pending by default.
  The tab shows the pending count.
- Published: the story appears on the homepage, on its franchise page, and at /story/<slug>.

## Not verified here
The database and the running app are not available in this environment, so these were
checked by reading the code, not by running it. Please test:
1. Author submits a franchise story. It appears in the author's stories as "Under review".
2. Editor or admin opens Franchises and review. The story appears in the Review queue.
3. Approve it. The author sees "Published". The homepage shows it. Its link opens the story.

## Files
- src/lib/news/franchise.ts: tenant on save, id and slug returned, homepage story tenant scope
- src/components/franchise-rail.tsx: latest franchise stories on the homepage
