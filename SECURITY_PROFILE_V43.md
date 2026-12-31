# Security and Profile (v43)

## Security
- Abuse limits: each field is checked before saving against the same range the server enforces
  (for example sign-in attempts 5 to 1,000, image quality 40 to 100). Blank or out-of-range
  values are explained next to the field. Before, a blank field was silently changed to 5.
- The M-Pesa callback secret is checked for its format before saving.
- A "Saved" or "Unsaved changes" status shows on the card; Save is enabled only when something changed.
- Security events: if they fail to load, the error is shown. Before, the list showed
  "No events logged yet", which was misleading.
- Comment hide and restore: failures are shown on the card. Before, they were silent.
- The "How the desk stays shut" list and the audit log are in matching cards.

## Profile
- Already in cards with a clear layout. The display-name fix from v41 still applies. No change here.

## Still to restyle
- System and Setup (their behaviour was checked in v41; their layouts are unchanged).
- The Settings field cards (the navigation and status bar were added in v42).

## Check
1. Security: clear a number field. It should be marked "Enter a number." and Save stays disabled.
2. Security: enter 2000 for image quality. It should be refused with the allowed range.
3. Security: change a valid value, save, and see "Security limits saved."
4. Security: hide and restore a comment. Both actions should work, and a failure should show a message.
