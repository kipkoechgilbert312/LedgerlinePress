import { createServerFn } from "@tanstack/react-start";

const server = () => import("./classifieds-complete.server");

// Seller dashboard
export const classifiedSellerDashboardFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).classifiedSellerDashboardFn());

// Classified packages
export const listClassifiedPackagesFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listClassifiedPackagesFn());

export const startClassifiedPackageOrderFn = createServerFn({ method: "POST" })
  .validator((d: { packageId: string }) => d)
  .handler(async ({ data }) =>
    (await server()).startClassifiedPackageOrderFn({ data }),
  );

export const startFeaturedListingFn = createServerFn({ method: "POST" })
  .validator((d: { listingId: string; days?: number }) => d)
  .handler(async ({ data }) =>
    (await server()).startFeaturedListingFn({ data }),
  );

// Earnings deduction rules
export const listDeductionRulesFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listDeductionRulesFn());

export const saveDeductionRuleFn = createServerFn({ method: "POST" })
  .validator((d: {
    sourceKey: string;
    enabled?: boolean;
    feeBps?: number;
    taxBps?: number;
    minFeeCents?: number;
    label?: string;
  }) => d)
  .handler(async ({ data }) =>
    (await server()).saveDeductionRuleFn({ data }),
  );

// Classified terms and policy
export const getClassifiedTermsFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).getClassifiedTermsFn());

export const adminSaveClassifiedPolicyFn = createServerFn({ method: "POST" })
  .validator((d: {
    termsMd?: string;
    termsVersion?: string;
    requireTermsAccept?: boolean;
    autoApprove?: boolean;
    autoApproveAfterVerify?: boolean;
    blockOnPolicyFail?: boolean;
    bannedTerms?: string;
    bannedImageHints?: string;
  }) => d)
  .handler(async ({ data }) =>
    (await server()).adminSaveClassifiedPolicyFn({ data }),
  );

export const adminClassifiedSettingsFn = createServerFn({ method: "POST" })
  .validator((d: {
    requirePackage?: boolean;
    requireVerification?: boolean;
    autoApprove?: boolean;
    packagesEnabled?: boolean;
    featuredWeekCents?: number;
    featuredMonthCents?: number;
  }) => d)
  .handler(async ({ data }) =>
    (await server()).adminClassifiedSettingsFn({ data }),
  );
