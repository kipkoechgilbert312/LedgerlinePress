# EventsHub status

## Built
- Paid bookings: a paid event starts an M-Pesa STK push. Booked only when the verified callback confirms it
  and the amount matches; a repeated callback changes nothing; a failed payment or amount mismatch issues no ticket.
- Refunds: an attendee (own booking) or the organiser (own event) requests one; an admin approves with the
  provider's refund reference (reverses the organiser's share, releases places, marks tickets refunded) or rejects.
- Refund due: a paid booking that found the event full is held, not credited. An admin records the refund sent
  outside the system, with its reference and a note, from Desk > EventsHub payouts and refunds.
- Payouts: Desk > EventsHub payouts and refunds — approve, reject (funds return to the organiser), mark paid with
  the provider's reference. Each change is one-way and checked before it applies.
- Reconciliation: Desk > EventsHub reconciliation — per organiser, balance and pending must equal sales less
  refunds less payouts paid; CSV export; and an M-Pesa statement check that matches uploaded statement credits to
  paid bookings by receipt and amount, listing amount differences, bookings missing from the statement, and
  credits with no booking.
- Attendee ticket history: /events/tickets — signed-in readers see their tickets and can request refunds. Guests
  find a booking with email plus ticket code or M-Pesa receipt. Guest lookups are rate-limited per email.
- Audit and notes: Desk > EventsHub audit — moderation, payment, refund, payout and refund-due actions are
  recorded with the acting admin; admins can add notes to an event.
- Organiser dashboard, Attendees tab: bookings to the organiser's events with refund requests where allowed.

## Still needs a live test before release
- Real M-Pesa payments and the callback end to end (sandbox or live shortcode), including the statement check
  against a real statement export.
- EventsHub records refund and payout references; the money itself moves through the provider channel.
- The screens have not been run in a browser against live data.

## Limits
- The database driver has no multi-statement transactions. Each money change is a guarded update
  (compare-and-set). A failure part-way is possible; the reconciliation report and statement check find it.
- The statement check reads a CSV export. It does not call the M-Pesa API.

## Deploy
Run migration 0251 (`eventshub_completion`) before using these features.
