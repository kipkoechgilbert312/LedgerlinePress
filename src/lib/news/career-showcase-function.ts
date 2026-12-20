import { createServerFn } from "@tanstack/react-start";

export const listCareerShowcaseFn = createServerFn({ method: "GET" }).handler(async () => {
  const { loadCareerShowcase } = await import("./career-showcase.server");
  return loadCareerShowcase();
});
