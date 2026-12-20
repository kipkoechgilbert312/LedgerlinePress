import { createServerFn } from "@tanstack/react-start";

const server = () => import("./companies-public.server");

export const listVerifiedCompaniesFn = createServerFn({ method: "GET" })
  .validator((d: { q?: string; industry?: string; limit?: number } = {}) => d)
  .handler(async ({ data }) =>
    (await server()).listVerifiedCompaniesFn({ data }),
  );

export const getVerifiedCompanyFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) =>
    (await server()).getVerifiedCompanyFn({ data }),
  );
