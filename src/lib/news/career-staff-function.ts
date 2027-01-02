import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

const server = () => import("./career-staff.server");

export const listCareerPositionsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).listCareerPositionsFn(),
);

export const getCareerPositionFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => (await server()).getCareerPositionFn({ data }));

export const submitCareerApplicationFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      positionId?: string;
      fullName: string;
      email: string;
      phone?: string;
      city?: string;
      country?: string;
      skills?: string;
      qualificationsMd?: string;
      experienceMd?: string;
      coverMd?: string;
      portfolioUrl?: string;
      cvUrl?: string;
    }) => d,
  )
  .handler(async ({ data, context }) =>
    (await server()).submitCareerApplicationFn({ data, context }),
  );

export const adminSaveCareerPositionFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      id?: string;
      title: string;
      department?: string;
      location?: string;
      employmentType?: string;
      summary?: string;
      requirementsMd?: string;
      responsibilitiesMd?: string;
      roleOnHire?: string;
      capabilities?: string[];
      status?: string;
      showAsAd?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) =>
    (await server()).adminSaveCareerPositionFn({ data, context }),
  );

export const adminListCareerApplicationsFn = createServerFn({ method: "GET" }).handler(
  async ({ context }) => {
    try {
      return await (await server()).adminListCareerApplicationsFn({ context } as any);
    } catch {
      return await (await server()).adminListCareerApplicationsFn();
    }
  },
);

export const adminHireApplicantFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      applicationId: string;
      userId?: string;
      role?: string;
      capabilities?: string[];
      adminNote?: string;
    }) => d,
  )
  .handler(async ({ data, context }) =>
    (await server()).adminHireApplicantFn({ data, context }),
  );

export const adminGrantCapabilityFn = createServerFn({ method: "POST" })
  .validator((d: { userId: string; capability: string }) => d)
  .handler(async ({ data, context }) =>
    (await server()).adminGrantCapabilityFn({ data, context }),
  );

export const getMyCapabilitiesFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  try {
    return await (await server()).getMyCapabilitiesFn({ context } as any);
  } catch {
    return await (await server()).getMyCapabilitiesFn({} as any);
  }
});

export const getStaffDashboardFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  try {
    return await (await server()).getStaffDashboardFn({ context } as any);
  } catch {
    return await (await server()).getStaffDashboardFn({} as any);
  }
});

export const submitPaymentVerificationFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      featureKey: string;
      refId?: string;
      amountCents: number;
      methodCode: string;
      proofRef?: string;
      proofUrl?: string;
      payerNote?: string;
      country?: string;
    }) => d,
  )
  .handler(async ({ data, context }) =>
    (await server()).submitPaymentVerificationFn({ data, context }),
  );

export const adminListPaymentVerificationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { requireRole, ADMIN_ROLES } = await import("@/lib/auth/staff-guard.server");
    await requireRole(context, ADMIN_ROLES);
    return (await server()).adminListPaymentVerificationsFn({ context } as any);
  });

// Approving a payment releases money and paid features, so only admins may do it.
export const adminResolvePaymentVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id: string;
      status: string;
      adminNote?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const { requireRole, ADMIN_ROLES } = await import("@/lib/auth/staff-guard.server");
    await requireRole(context, ADMIN_ROLES);
    return (await server()).adminResolvePaymentVerificationFn({ data, context });
  });

export const getFeatureAutoPaymentFn = createServerFn({ method: "GET" })
  .validator((d: { featureKey: string }) => d)
  .handler(async ({ data }) => (await server()).getFeatureAutoPaymentFn({ data }));
