# EventsHub discovery (homepage)

## What the homepage shows
- A hero: the first editor's pick, otherwise the strongest trending event, otherwise the most booked, otherwise the next event.
- Rails, in this order, with each event appearing in at most one rail:
  1. Editor's picks: chosen by administrators only.
  2. Popular near you: events in the county the reader chose. Shown only when a county is chosen.
  3. Trending now: fastest growth in bookings and views over the last 7 days, against the 7 days before.
  4. Almost sold out: remaining places are genuinely low (10 or fewer, or 15% or less of capacity).
  5. Most booked: highest confirmed tickets sold.
  6. Most viewed: highest genuine views in the last 30 days.
  7. Coming up: upcoming events, as the fallback.
- Every card shows every label that is true of its event, each backed by its rule.
- A rail with fewer than two events is dropped. Nothing empty or thin is shown.

## The rules (unit-tested in event-discovery.test.ts)
| Label | Rule | Source |
|---|---|---|
| Most booked | Highest confirmed tickets sold; needs at least 5 | Registrations with status registered or paid |
| Trending | Smoothed growth ratio of engagement over 7 days; needs volume and growth of at least 1.5× | Bookings and genuine views |
| Most viewed | Highest views in 30 days; needs at least 10 | event_page_views (one per viewer per day) |
| Almost sold out | 10 or fewer left, or 15% or less of capacity; never sold out | Event capacity or ticket-type capacity |
| Popular near you | Engagement in the chosen county | Event's location (not attendees' homes, which are not recorded) |
| Editor's pick | Set by an administrator | events.is_editor_pick |

## Views are genuine
- A view is counted only when the page has been visible for 4 seconds and analytics cookies are accepted.
- One view per viewer per day. The viewer is a random device token, hashed with a daily salt. The raw token is never stored.
- Repeated calls the same day change nothing. Calls are rate-limited per token.

## Deploy
1. Run migration 0252 (events_discovery).
2. Optional: set EVENT_VIEW_SALT to a long random value.
3. Until 0252 is run, the homepage events section is hidden (it fails safe rather than showing wrong numbers).

## Not built here (needs a browser and live data)
- Visual check of the homepage on phone and desktop.
- The views counter against real traffic, and the bot rate.
- The editor's picks screen in the Desk (Desk > EventsHub > Editor's picks).
