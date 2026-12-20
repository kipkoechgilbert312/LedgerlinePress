/**
 * Wraps a promise so it cannot hang forever. A stalled network call or a server that never answers
 * becomes a clear error after `ms`, and the form stays usable with the typed details kept.
 */
export function withTimeout<T>(promise: Promise<T>, ms = 20000, message = "The service is not responding. Check your connection and try again."): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}
