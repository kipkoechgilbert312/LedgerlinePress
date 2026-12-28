# Homepage inventory (strategy phase 1, section 1 of the checklist)

Generated from the code in this project. Each entry names the file that renders it.

## Blocks that can be hidden or reordered by the reader

| Key | Label | Reader can hide |
|---|---|---|
| `breaking` | Breaking news and lead story | no (locked) |
| `sponsored` | Sponsored and featured placements | no (locked) |
| `franchises` | Explore our franchises | yes |
| `platform-modules` | Careers, Jobs, BizConnect and Tech | yes |
| `themed-bands` | Themed bands (live, numbers, local, entertainment, business, politics, opinion, hope) | yes |
| `contributions` | Your contributions (only you can see this) | yes |
| `live-jobs` | Live jobs | yes |
| `live-events` | Live events | yes |
| `recipes` | Recipes | yes |
| `for-you` | For You across LedgerlinePress | yes |
| `editorial-sections` | Editorial sections | yes |
| `icymi` | In Case You Missed It | yes |

## Lower-page blocks the reader can move

- `platform-modules`
- `live-jobs`
- `live-events`
- `themed-bands`
- `recipes`
- `for-you`
- `editorial-sections`
- `icymi`

## Visibility keys used by the homepage

- `contributions`
- `editorial-sections`
- `for-you`
- `franchises`
- `icymi`
- `live-events`
- `live-jobs`
- `platform-modules`
- `recipes`
- `themed-bands`

## Story pools (each band reads one pool; the rule for repeats is the same for all)

`behind`, `business`, `community`, `culture`, `developing`, `discussed`, `entertainment`, `exclusive`, `goodNews`, `human`, `innovation`, `inspire`, `investigations`, `missed`, `mostRead`, `mostShared`, `mustReads`, `rest`, `sport`, `talking`, `topGrid`, `trending`, `weekend`, `worth`

## Admin-managed editorial sections

- Catalogue: 170 section types; 38 enabled by default.
- Admin rules: `homepage_section_rules` (migration 0244), edited at Desk → Homepage → Section rules.
- Layouts rotate so consecutive sections differ; they never change which stories a section holds.

## Unrendered modules (kept, each with a recorded recommendation)

See `src/lib/news/home-module-status.ts`. Twelve files. None is imported by a rendered page.

## Services and navigation

- Admin-enabled navigation: top and footer navs (`listPublicNavFn`).
- Permanent entry point: 'All services' in the navbar, the mobile bottom bar and the homepage.
- Directory: `/explore-services` (grouped by `service-directory.ts`).

## Personal layer (signed-in or on-device)

- Welcome line, followed topics, 'Why am I seeing this?', 'Personalize homepage': `personal-home-bar.tsx`.
- Choices: `personalize-panel.tsx`, stored by `home-prefs*.ts` (account) or `anon-prefs.ts` (device).
- Private: contributions (`contributions-module.tsx`), CV next step (`CvPoints`), role for card order.
