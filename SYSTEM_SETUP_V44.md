# System and Setup (v44)

## System
- Maintenance mode: "Enable maintenance" asks for confirmation before taking the site offline.
  The visitor message must be 10 to 300 characters; it is checked before the button works.
- Go live, the update note, and the health checks keep their behaviour and report errors.
- Health checks show a coloured status and a text label for screen readers.
- Layout: cards for maintenance, update, health checks and the code editor.

## Setup
- Maximum articles is limited to 12 to 180 when you type, and the fallback is no longer 60.
- Loading demo content asks for confirmation, because it adds content to the live site.
- The load button is disabled when neither articles nor marketplace listings are selected.
- Database migrations keep their behaviour; the status shows "Up to date" or "N pending".
- Results appear in a "Last result" card with any warnings.
- Layout: cards in two columns, with counts for articles, spaces and services at the top.

## Check
1. System: click Enable maintenance. A confirmation appears, and nothing changes until you confirm.
2. System: shorten the visitor message to under 10 characters. Enable stays disabled.
3. Setup: type 500 for maximum articles. It shows 180.
4. Setup: untick both content options. Load stays disabled with a reminder.
5. Setup: run migrations and check the result card.
