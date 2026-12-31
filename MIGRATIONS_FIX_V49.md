# Database migrations: "column id does not exist" (v49)

## What was checked
- Every migration was checked against the real column list of each table, including columns
  added later by ALTER TABLE, and the table definitions the application creates at runtime.
- Every insert, update, index, foreign key and statement that reads a bare id was checked.
- Only one real defect was found by these checks: migration 0189 created indexes on columns that
  no earlier migration or application code creates (priority_score, channel, shown_at). It is
  now corrected to use columns the application writes.

## What changed
- 0189_revival_rediscovery_labels.sql: indexes use real columns.
- Migration runner: each migration runs as one transaction, so a failure leaves no
  half-applied change. A failure now reports the exact SQL around the error position
  ("near: ...") and records it in migration_run_errors.

## Not yet confirmed
The statement that raises 'column "id" does not exist' was not located by static checks. The
runner now shows the exact SQL, so the next run will name it.

## To proceed
1. Open System → Setup, press "Run database migrations".
2. If it stops again, the message includes the file name and the SQL near the error. Send that
   message (the whole line) so the exact statement can be fixed.
