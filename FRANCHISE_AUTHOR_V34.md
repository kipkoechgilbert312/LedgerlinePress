# Franchise stories for authors and admins (v34)

## Where to create a franchise story
- Author dashboard: "Write a franchise story" button.
- Author studio: "Franchise story" button beside "Open compose".
- Author compose (/author/compose): the Franchise field at the top. Leave it on
  "Regular article" for an ordinary article, or choose a franchise to save a franchise story.
- Admin composer (/desk/compose): the same Franchise field.
- Franchise desk, "Write a story" tab: the same article form for admins and authors.

## What the form does
- Same layout as the article form: headline, summary, body editor, photo picker, topic.
- When a franchise is chosen: the franchise guidelines are shown, a Summary field appears,
  and the button reads "Submit franchise story" (authors) or "Publish franchise story" (admins).
- Authors submit for review; admins publish directly or save a draft. The franchise rules
  (story length, accepting submissions, photo for review) are applied by the server.

## Fixes
- Re-editing your own story (Re-edit in the studio) now opens the story. Staff can open any
  story in the admin composer. Previously the link opened a blank form.
- Saving a draft and saving again updates the same draft instead of creating a copy.

## Files
- src/components/franchise-picker.tsx (new): franchise selector and options hook
- src/components/author-simple-compose.tsx, src/components/admin-article-compose.tsx: franchise field
- src/components/franchise-desk-panel.tsx: write tab uses the article forms
- src/components/author-studio-shell.tsx, src/routes/author/dashboard.tsx: franchise buttons
- src/routes/author/compose.tsx, src/routes/desk/compose.tsx: franchise options and story loading
- src/lib/news/franchise.ts: shared saveFranchiseStory, franchiseOptionsFn
- src/lib/news/author-compose-function.ts: franchise routing, owner-only and staff story loaders
