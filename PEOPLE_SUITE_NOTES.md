# Admin People suite

Covers the People section of the desk: Referrals, Notifications, Messages, My topics, People, Contributors, Staff and Support.

## What changed
- **Paged, server-filtered lists.** People, Contributors, Staff and Referred members load 50 at a time with a cursor. Filters (segment, role, approval, joined dates, search by email, phone, handle or name) run in SQL. Headline counters are cached for 30 seconds.
- **Messages.** Staff (super admin, admin, editor) can send to one or more people (search by email, phone, handle or name), or to an audience chosen from a drop-down: authors, employers, readers, contributors, staff, pending approval, new members, or all members. Each recipient gets a private thread. Audiences above 5,000 people are refused; narrow them with a filter. Authors can only message the admin desk, and can only post in threads they belong to.
- **Notifications.** Members see their own notifications, with unread filtering. Staff can also send notifications to an audience.
- **My topics.** Writers pick their sections as before. Admins can add, rename, hide and show custom topics. Visible custom topics are added to the author picker.
- **Staff and contributors.** Role, title, department, duties, review mode, sections covered, editors allowed, front-page placement and earnings are edited in place, using the existing save actions.
- **Support.** Filterable queue with status counts. Detail pane with reply, internal note, assign, escalate and resolve, using the existing support actions.
- **Identity fix.** Server functions read the signed-in user from `context.userId`. Previously about 65 places read `context.user.id`, which is never set, so admins were rejected.

## Database
Migration `0272_admin_people_suite.sql` adds the `admin_topics` table, indexes for paged and searched lists, and `recipient_count` on outbound messages. It is idempotent.

## Known limits
- Search matches the start of email, handle and name (indexed). Matching text in the middle of a word is not supported at this scale.
- Broadcasts to more than 5,000 members need a background job. That is not built yet.
- The revenue module still has role checks that read `context.user`; they were not changed in this pass.
