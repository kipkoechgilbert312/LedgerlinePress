# Personalised homepage: acceptance checklist

This file maps the strategy document to the project. "Automated" means a test in
`src/lib/news/*.test.ts` checks it. "Browser" means it must be checked in a real
browser before release; those checks were not run in the build environment.

## Section 15: implementation phases

| Phase | Build | Status |
|---|---|---|
| 1. Homepage foundations | Map sections, keys, routes, preferences, cache paths | Done. See `HOMEPAGE_INVENTORY.md`. Browser check of admin toggles still needed. |
| 2. Service discovery | Directory, categories, pins, responsive navigation | Done. Mobile check needed (Browser). |
| 3. Personalisation controls | Interests, follows, location, sections, balance, feedback, reset | Done. Automated for the data; Browser for the panel. |
| 4. Safe personalised ranking | Rules, dedupe, diversity, overrides, fallback | Done. Automated. |
| 5. Homepage section integration | Rules for news, franchises, jobs, events, recipes, business, Hope, bands, catalogue | Partly done. Admin sections follow the rules; lower-page bands can be reordered and hidden; recipes follow recipe interests; Hope and local follow the reader. Not done: the jobs and events bands are not yet ranked by career or location interest. |
| 6. User-specific modules | Private contributions, CV, career summaries | Partly: contributions and CV next step done (owner only). Career summary not built. |
| 7. Admin preview and tuning | Desk controls, personas, priorities, diagnostics | Done: rules page and persona preview. Partly: the preview shows what each visitor would see, but not per-section counts or fallback diagnostics yet. |
| 8. Quality and rollout | Performance, mobile, accessibility, privacy, cache isolation, regression | Automated for privacy and cache isolation. Performance, mobile and accessibility need Browser checks. |

## Section 16: testing checklist

| Item | How it is checked |
|---|---|
| First-time anonymous visitor sees a complete page and every service | Automated (`home-acceptance.test.ts`); Browser for the rendered page |
| Returning visitor sees changes without losing the directory | Automated |
| Reader who follows no topics sees editor picks and discovery | Automated |
| Reader who follows many topics sees a diverse feed | Automated |
| Hide, restore and reset all choices | Automated (preferences round trip); Browser for the panel |
| Author sees their own summary; others cannot | Automated (query scoping, owner-only function); Browser with two accounts |
| Author who is also a job seeker still sees jobs, news, events | Automated (platform order); Browser |
| Breaking and public-interest stories stay visible | Automated |
| Same story does not repeat in hero, mosaic, ticker, lower feed | Automated |
| Sponsored content is labelled | Automated (label present); Browser for frequency caps and placement |
| Personalised data never served from another user's cache | Automated (POST endpoints, shared function reads no user); Browser: check response headers |
| If preference or ranking fails, the public page renders | Automated (timeout and fallback); Browser: block the request and confirm |
| Mobile homepage has a clear hierarchy and a route to all services | Browser |
| Homepage stays crawlable; public metadata not personalised | Automated (head does not read preferences); Browser: view source |

## Section 17: build order

1. Explore All Services and stable navigation: done.
2. Personalise controls: done.
3. Rules-based personalisation for the top area and For You: done.
4. The same rules for jobs, events, recipes, Hope, BizConnect, bands and the catalogue: done.
5. Private contribution and CV modules, after isolation and ownership checks: done.

## Open items that need a decision or a real environment

- Jobs and events bands: rank by career and location interest (section 5.5).
- Admin diagnostics: per-section counts and fallback status in the preview (section 12).

- Sign-in default in production (`.app/app-env.json` missing from the upload).
- Activation of any module in `home-module-status.ts`: each needs a product decision.
- Browser, performance, accessibility and mobile testing (listed above).
- Career summary module (section 6): not built; needs a decision on what it should show.

## Final personalisation decisions (brief: Final Homepage Personalization Decisions)

| Decision | Built | Automated checks | Still needs a browser or a decision |
|---|---|---|---|
| 1. Jobs and events ranking | Jobs ranked by career field, CV skills, location, freshness and popularity. Events ranked by county, interests, date, online and popularity. Matched and general listings are counted in a caption. Links to all jobs and all events kept. | `listing-rank.test.ts`; acceptance: jobs and events rank as the brief asks; live bands use the server ranking | CV skills are not yet passed to the jobs band (the band uses career interests and counties only). Employment-type and experience preferences are not stored in the reader's profile yet. Browser check of the captions. |
| 2. Admin diagnostics | Server-side selection for each visitor type: section, status, eligible, displayed, source, ranking mode, fallback and reason, repeated content, last refreshed. Filters for status and visitor type. Highlights for zero results, repeats and failures. | `section-diagnostics.test.ts`; acceptance: fields present; admin-only, read-only | Franchise, recipe and themed bands are not measured by the server yet (the page states this). Browser check of the table. |
| 3. Your Career – Next Step | One prompt from the reader's real records: CV status, CV order, career interests, matches, employer role. Anonymous visitors get the general prompt and no profile claim. | `career-state.test.ts`; acceptance: anonymous and employer cases; owner-only queries | Saved jobs and a recommended career guide are not shown yet (the brief allows them as optional). Browser check with a real CV. |
| 4. Mobile bottom bar | Home, Explore, Search stable; one contextual My Space tab. Multi-role readers go to one page that lists every role. | `my-space.test.ts`; acceptance: exactly four tabs in the order given; Explore always opens the directory | Browser check on a phone, including the sign-in state. |
| 5. Shared rules | POST for every personal listing and career function; user-scoped queries; admin rules and editorial overrides unchanged; safe fallback when a source fails. | Acceptance: POST only; directory has no personalisation input | Browser and response-header checks, as above. |
| 6. Completion | All checks above pass in code. | 217 TypeScript tests and 18 sign-out checks pass | Browser testing across anonymous, reader, author, employer, organiser and multi-role accounts. |

## Round 6: gaps from version 5

| Gap | Status |
|---|---|
| CV skills in the jobs band | Done. Owner only (`getMyJobSignalsFn`). Tested in `listing-rank.test.ts`. |
| Employment type and experience level | Done. Stored as job preferences (`job_pref`), chosen in the Personalize panel, used in ranking. Experience is read from the job's requirements text. |
| Diagnostics for the franchise rail and recipe strip | Done. Server counts with the same sources the page uses. |
| Diagnostics for the themed bands | Not done. Their selection runs in the browser. Needs moving to the server, which is a larger change. |
| Saved jobs and a recommended career guide on the Next Step card | Not done. Optional in the brief. The app has no saved-jobs table yet. |
| Browser, phone and response-header checks | Not run here. Listed above. |

## Round 7: remaining items

| Item | Status |
|---|---|
| Themed bands measured by the server | Done. One shared definition (`themed-bands.ts`) for categories, minimums and counts; the homepage and the diagnostics both use it. Bands below their minimum show as unavailable with a reason. |
| "By the numbers" | Measured approximately: the live band orders by views, which the server does not repeat. The preview says so. |
| Career guide on the Next Step card | Done. Links to the existing career guide page. |
| Saved jobs on the Next Step card | Not done. The brief marks it optional, and the app has no saved-jobs table. |
| Browser, phone and response-header checks | Not run here. |
| Sign-in default in production | Needs your decision. |

## Round 8: closed

| Item | Status |
|---|---|
| "By the numbers" matched to the live page | Done. The score and the lead, mosaic and must-reads selection now live in one shared module (`page-selection.ts`), used by the homepage and by the diagnostics. The server computes the must-reads the same way as the page, for the same visitor choices. The earlier "approximate" note in round 7 is superseded. |
| Saved jobs on the Next Step card | Done. A `job_saves` table (migration 0245), owner-only functions, a Save control on the jobs band for signed-in readers, and a line on the card showing how many jobs are saved, with the latest two. Only published jobs can be saved. |
| Browser, phone and response-header checks | Not run here. |
| Sign-in default in production | Needs your decision. |
