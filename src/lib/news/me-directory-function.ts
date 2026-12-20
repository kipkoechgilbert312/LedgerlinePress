import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./me-directory.server");

export const listMeDirectoryFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).listMeDirectory(),
);

export const getMePageDetailFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => (await server()).getMePageDetail(data.slug));

export const adminListMeDirectoryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).adminListMeDirectory());

export const adminSaveMeLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    groupKey: string;
    label: string;
    href: string;
    summary?: string;
    pageSlug?: string;
    sortOrder?: number;
    enabled?: boolean;
  }) => d)
  .handler(async ({ data }) => (await server()).adminSaveMeLink(data));

export const seedMeDirectoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).seedMeDirectory(true));
