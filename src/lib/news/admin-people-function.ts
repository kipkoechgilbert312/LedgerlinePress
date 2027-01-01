import { createServerFn } from "@tanstack/react-start";

const server = () => import("./admin-people.server");

type Filter = {
  segment?: string;
  role?: string;
  approval?: string;
  q?: string;
  joinedFrom?: string;
  joinedTo?: string;
};

export const peopleOverviewFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).peopleOverviewFn({}),
);

export const peopleMessagingContextFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).peopleMessagingContextFn({}),
);

export const peopleListFn = createServerFn({ method: "GET" })
  .validator((data: { filter?: Filter; cursor?: string; limit?: number; sort?: string }) => data)
  .handler(async ({ data }) => (await server()).peopleListFn({ data }));

export const peopleSearchFn = createServerFn({ method: "GET" })
  .validator((data: { q: string; role?: string; limit?: number }) => data)
  .handler(async ({ data }) => (await server()).peopleSearchFn({ data }));

export const peopleAudienceCountFn = createServerFn({ method: "POST" })
  .validator((data: { filter: Filter }) => data)
  .handler(async ({ data }) => (await server()).peopleAudienceCountFn({ data }));

export const sendPeopleMessageFn = createServerFn({ method: "POST" })
  .validator((data: {
    mode: "individual" | "audience";
    recipientIds?: string[];
    filter?: Filter;
    subject?: string;
    body: string;
    channel: "message" | "notification" | "both";
    confirmed?: boolean;
  }) => data)
  .handler(async ({ data }) => (await server()).sendPeopleMessageFn({ data }));

export const peopleOutboundListFn = createServerFn({ method: "GET" })
  .validator((data: { cursor?: string; limit?: number } = {}) => data)
  .handler(async ({ data }) => (await server()).peopleOutboundListFn({ data }));

export const peopleMyThreadsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).peopleMyThreadsFn({}),
);

export const peopleThreadFn = createServerFn({ method: "GET" })
  .validator((data: { threadId: string }) => data)
  .handler(async ({ data }) => (await server()).peopleThreadFn({ data }));

export const peopleTopicsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).peopleTopicsFn({}),
);

export const peopleSaveTopicFn = createServerFn({ method: "POST" })
  .validator((data: { label: string; slug?: string; active?: boolean }) => data)
  .handler(async ({ data }) => (await server()).peopleSaveTopicFn({ data }));

export const peopleSetTopicActiveFn = createServerFn({ method: "POST" })
  .validator((data: { slug: string; active: boolean }) => data)
  .handler(async ({ data }) => (await server()).peopleSetTopicActiveFn({ data }));

export const peopleReferralOverviewFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).peopleReferralOverviewFn({}),
);

export const peopleSupportListFn = createServerFn({ method: "GET" })
  .validator((data: { status?: string; priority?: string; assigned?: string; q?: string; limit?: number } = {}) => data)
  .handler(async ({ data }) => (await server()).peopleSupportListFn({ data }));
