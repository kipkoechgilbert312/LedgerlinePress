# Advertising: security fixes from the audit

## Fixed
- C1 Admin functions now check the caller's role on the server:
  campaign list, campaign review, placement save (self-serve), and house-ad save and list.
  Non-admins receive "Admins only." The review action records the verified admin, not a fallback name.
- C2 and C3 An advertiser can no longer mark their own campaign paid. Only an admin can confirm
  payment, and the confirmation is written to the audit log with the admin as actor. The role-presence
  check that treated any role as staff has been removed.
- C4 House-ad save and list functions require an admin.
- C5 Profile lookups that filtered on a non-existent `id` column now use `user_id` only.
  121 statements in 50 files were corrected, plus 7 longer `update profiles` statements. The
  remaining `or id =` clauses belong to tables that do have an id column.

## Shared gate
src/lib/auth/admin-gate.server.ts provides requireAdminUserId and userIdFromContext. New admin-only
functions should call requireAdminUserId first.

## Still open
- Owner payment through a provider callback is not built for self-serve campaigns. Until it is,
  payment is confirmed by an admin after checking the provider reference.
- The duplicate campaign creation path (growth-revenue-seo) and the single campaign model are
  awaiting the decision on which system to keep.
- Support and accountant roles are not yet in the staff exclusion list.
