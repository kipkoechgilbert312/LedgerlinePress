# EventsHub v32: Events page redesign and EventsHub admin panels

## Public Events page (/events)
- Search band with title, search, sort and a mobile Filters toggle.
- Featured event tile, rotated automatically from the soonest upcoming event (featured first).
- Date chips: Any date, Today, Tomorrow, This weekend, Next 7 days, This month.
- Location chips from the towns of published events, plus Online.
- Browse by category tiles with real event counts.
- Admin-managed sections (Settings → website copy, "events_sections") keep their rules.
  Each section now has a layout: feature, carousel, grid or list.
- Full directory: two columns on mobile, three on tablet and desktop, with active-filter chips.
- Filters are hidden behind a toggle on mobile and sit beside the results on desktop.
- Cards show only real facts: date, place, price and registrations.

## EventsHub admin (Desk → EventsHub finance)
- The five links (Payouts and refunds, Reconciliation, Audit and notes, Events management,
  Editor's picks) open inside the admin shell. The sidebar stays and there are no page reloads.
- Actions use confirmation dialogs with proper fields instead of browser prompts.
- Old /desk/eventshub-* addresses still work: they open the matching tab.
- Server functions, payloads, permissions and audit logging are unchanged.

## Files
- src/routes/events.tsx (rewritten presentation; data, SEO and routing unchanged)
- src/components/event-card.tsx, src/components/event-showcase.tsx
- src/components/eventshub-desk-panels.tsx (new)
- src/components/desk-app.tsx (five tabs wired into the shell)
- src/routes/desk.eventshub-*.tsx (now redirects)
