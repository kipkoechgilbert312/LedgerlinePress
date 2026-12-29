# EventsHub booking procedure: how the project meets it

Status key: DONE = built and tested in code. PARTIAL = built, with a stated gap. NOT BUILT = not in this version.

## 1. Homepage discovery
- Collections: Featured (editor's picks), Trending now, Most booked, Coming up, Happening this weekend (Nairobi time), Popular near you (chosen county only). DONE.
- Card: image and title, date and time, venue or Online, price ("From KES …" or Free), availability ("Tickets available", "Only N left", "Sold out"), View details and Book tickets. DONE.

## 2. Event details page
- Description, date, start and end time, venue, organiser, categories, prices, fees, ticket limits, booking deadline, availability, refund terms, directions link. DONE.
- Programme and photographs: the existing page content is unchanged. Not re-verified in this version. PARTIAL.
- Organiser contact details: shown where the existing page already showed them. PARTIAL.

## 3. Select tickets
- Categories with price and per-category availability, quantity, subtotal. Limits and availability are checked on the server before payment. Sold-out categories are disabled with the reason shown. DONE.

## 4. Attendee and booking information
- Name, email, phone, M-Pesa number (defaults to the phone number). Signed-in readers are pre-filled and can change it. Guest checkout is allowed. DONE.
- Event-specific required questions: not built. NOT BUILT.

## 5. Review total and pay
- Subtotal, service fee (with its percentage) and total in KES are shown before the visitor confirms. Refund policy must be accepted. DONE.
- Paid: M-Pesa STK push; the visitor is told to enter the PIN; the booking stays pending; the status is followed to confirmed, failed, or expired. DONE.
- Retry: offered for failed or expired bookings while sales are open. A second payment within two minutes is refused, so no double charge. DONE.
- Free: no payment step; registration after capacity is checked. DONE.

## 6. Confirm and issue tickets
- Paid bookings confirm only after the verified callback, with the amount, including the service fee, matched to the booking. DONE.
- One ticket per attendee unit, with a human-readable booking reference (8 characters, no look-alike letters). DONE.
- Confirmation email with the reference and ticket codes: sent through the site's mail settings. DONE, provided SMTP is configured (see deploy notes). A failed send is recorded in the audit trail.
- Tickets under the account (/events/tickets) or by guest lookup (email plus ticket code or M-Pesa receipt). DONE.
- Inventory and organiser records are updated. DONE.
- Secure QR code: NOT BUILT. The project has no QR library, and one could not be installed in the build environment. Tickets carry a code that can be shown at the door and entered at check-in. Add a QR library before relying on scanning at the gate.

## 7. Entry and check-in
- Check-in validates that the ticket belongs to the event, is confirmed, and has not been used; the check-in time is recorded; reuse is refused. DONE (existing check-in tool).
- QR scanning at the door: NOT BUILT (depends on the QR code above).

## 8. Booking status
- Pending payment, Confirmed, Failed, Expired, Cancelled, Refund requested, Refunded, shown with the procedure's names. DONE.

## 9. Reliability and security rules
1. Payment verification: a paid booking is confirmed only from the verified callback. DONE.
2. Idempotent callbacks: a repeated callback changes nothing. DONE.
3. Amount matching: the amount including the fee is checked. Currency is KES only; a multi-currency check is not needed while the platform is KES-only. DONE, with that scope.
4. Inventory: seats are held for 15 minutes while a payment is pending, then released. DONE.
5. Retry safety: no duplicate booking, no second charge within the guard window. DONE.
6. QR protection: NOT BUILT (no QR). Ticket codes are checked for event, status and reuse. The code generator was not re-audited in this version. PARTIAL.
7. Refunds: requested, decided, recorded with references, policy shown before checkout. DONE.
8. Audit trail: booking, payment, refund, payout, check-in, cancellation and terms changes are recorded with the actor. DONE.
9. Privacy: only necessary attendee fields are collected. DONE.
10. Notifications: confirmation, refund sent or rejected, and event cancellation emails. DONE, provided SMTP is configured.

## 10. Recommended card
- Title, date, time, venue, "From KES …", availability, View details and Book tickets. DONE.

## 11. Journey
- Homepage, event details, select tickets, enter details, pay, confirmation, My tickets, check-in. DONE, except the QR scan at the door.

## Admin events management (improved in this version)
- All events with filters (status, search) and counts: tickets sold, revenue, pending payments, check-ins, refunds open. DONE.
- One event in detail: ticket categories, bookings with status and check-ins, refund requests. DONE.
- Approve, reject, feature and unfeature. DONE.
- Edit booking terms: refund policy, directions (https only), booking deadline. DONE.
- Cancel an event: unpaid holds cancelled, every paid booking gets a refund request, all attendees are emailed the reason. DONE.
- Export the attendee list as CSV (audited, because it contains personal data). DONE.

## Deploy
1. Run migration 0253 (event_booking_flow) before using these features.
2. Configure the site's SMTP settings so confirmation and refund emails are sent. Without it, emails are not sent and each failure is recorded in the audit trail.
3. Set the attendee service fee in EventsHub settings (it is 0% until set).
4. Add a QR library, then generate the ticket QR at confirmation and add a scanner to the check-in tool.
5. Test one real or sandbox M-Pesa payment end to end, including the amount with the fee.
