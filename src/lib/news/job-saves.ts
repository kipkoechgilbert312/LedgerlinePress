/** Validation for saved jobs. Pure. */
const JOB_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_\-]{0,79}$/;
export function isJobId(v: unknown): v is string {
  return typeof v === "string" && JOB_ID_RE.test(v);
}
export const MAX_SAVED_JOBS = 300;
