import { createServerFn } from "@tanstack/react-start";

export const compareServicesFn = createServerFn({ method: "GET" })
  .validator((data: { ids: string }) => data)
  .handler(async ({ data }) => {
    const { compareServicesFn: compare } =
      await import("./platform-scale.server");

    return compare({ data });
  });
