/**
 * Run a setup task until it succeeds once in this server instance.
 *
 * Cloudflare Workers does not let one request wait on a promise created by another, so a
 * pending promise is never stored here: only the fact that the task finished. Requests that
 * arrive before then each run the task themselves, so the task must be safe to repeat.
 */
export function oncePerInstance(task: () => Promise<unknown>): () => Promise<void> {
  let done = false;
  return async () => {
    if (done) return;
    const { withSession } = await import("@/lib/db");
    // A second attempt covers two requests creating the same table at the same moment.
    await withSession(task).catch(() => withSession(task));
    done = true;
  };
}
