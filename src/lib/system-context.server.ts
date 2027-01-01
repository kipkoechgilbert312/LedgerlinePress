/**
 * Trusted server-side work that runs without a signed-in user.
 *
 * Only the M-Pesa callback enters this context, and only after it has checked the
 * shared callback secret. Code started inside `runAsSystem` sees the flag; requests
 * from users never do, so the guard in `local-fn.server.ts` still applies to them.
 */
import { AsyncLocalStorage } from "node:async_hooks";

const als = new AsyncLocalStorage<{ system: true }>();

export function runAsSystem<T>(fn: () => Promise<T>): Promise<T> {
  return als.run({ system: true }, fn);
}

export function inSystemContext(): boolean {
  return als.getStore()?.system === true;
}
