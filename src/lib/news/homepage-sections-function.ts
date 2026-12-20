import { createServerFn } from "@tanstack/react-start";

export const listTrendingTopicsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { listTrendingTopics } = await import("./homepage-sections.server");
  return listTrendingTopics(10);
});
