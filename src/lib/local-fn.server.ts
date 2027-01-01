/**
 * Server-only functions that a wrapper in a "*-function.ts" file calls.
 * They must NOT be TanStack server functions: a server function reached only
 * from inside another one is missing from the production manifest and fails with
 * "Server function info not found". This keeps the same chain, as a plain call.
 */
async function requireCaller() {
  const { inSystemContext } = await import("@/lib/system-context.server");
  // Trusted server work (the token-checked M-Pesa callback) has no signed-in user.
  if (inSystemContext()) return "";
  const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
  const { requireUserId } = await import("@/lib/auth/verify.server");
  assertSameSiteRequest();
  return requireUserId(undefined);
}

export function createLocalFn(_options?: { method?: "GET" | "POST" }) {
  let guarded = false;
  let check: any;
  const chain = {
    middleware(list: unknown[]) {
      guarded = list.length > 0; // the only middleware used here is authMiddleware
      return chain;
    },
    validator(v: any) {
      check = v;
      return chain;
    },
    inputValidator(v: any) {
      return chain.validator(v);
    },
    handler<R>(run: (args: any) => R) {
      return async (args?: { data?: any }): Promise<Awaited<R>> => {
        const context = { userId: guarded ? await requireCaller() : "" };
        const data = !check ? args?.data : typeof check === "function" ? check(args?.data) : check.parse(args?.data);
        return await run({ data, context });
      };
    },
  };
  return chain;
}
