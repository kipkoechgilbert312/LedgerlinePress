import { createServerFn } from "@tanstack/react-start";

const server = () => import("./career-resources.server");

export const listCareerResourcesFn = createServerFn({ method: "GET" })
  .validator((d: { all?: boolean } = {}) => d)
  .handler(async ({ data }) =>
    (await server()).listCareerResourcesFn({ data }),
  );

export const adminSaveCareerResourceFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    title: string;
    summary?: string;
    href: string;
    category?: string;
    sortOrder?: number;
    active?: boolean;
  }) => d)
  .handler(async ({ data }) =>
    (await server()).adminSaveCareerResourceFn({ data }),
  );

export const adminDeleteCareerResourceFn = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) =>
    (await server()).adminDeleteCareerResourceFn({ data }),
  );
