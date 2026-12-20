/**
 * Runs a schema setup function once at a time per process, so requests that arrive together do not race
 * each other with "create table if not exists" statements.
 *
 * It never blocks a request indefinitely. If a setup run is still pending after WAIT_MS, the caller carries on
 * (the tables almost always exist already), and a later caller shares or retries the run. A failed run is cleared
 * so the next call retries. Setup errors are logged, never silently hung on.
 */
const WAIT_MS = 8000;

export function onceSchema<T>(fn: () => Promise<T>): () => Promise<T | undefined> {
  let done = false;
  let inflight: Promise<T> | null = null;
  return async () => {
    if (done) return undefined;
    if (!inflight) {
      const run = fn().then(
        (v) => {
          done = true;
          inflight = null;
          return v;
        },
        (e) => {
          inflight = null;
          console.error("[schema-once] setup failed; will retry on next call", e);
          throw e;
        },
      );
      run.catch(() => undefined); // a late failure must not surface as an unhandled rejection
      inflight = run;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = new Promise<undefined>((resolve) => {
      timer = setTimeout(() => {
        console.warn("[schema-once] setup still running after", WAIT_MS, "ms; continuing");
        resolve(undefined);
      }, WAIT_MS);
    });
    try {
      return await Promise.race([inflight, wait]);
    } finally {
      clearTimeout(timer);
    }
  };
}
