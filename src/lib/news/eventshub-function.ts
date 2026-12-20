import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./eventshub.server");

export const listPublicEventsFn = createServerFn({ method: "GET" })
  .validator((d: { q?: string; category?: string; city?: string; freeOnly?: boolean; limit?: number } = {}) => d)
  .handler(async ({ data }) => (await server()).listPublicEvents(data || {}));

export const getPublicEventFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => (await server()).getPublicEvent(data.slug));

export const myEventsHubFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).organizerStats(userId);
  });

export const organizerSaveEventFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).organizerSaveEvent(userId, data);
  });

export const adminModerateEventFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; action: "approve" | "reject" | "feature" | "unfeature"; note?: string }) => d)
  .handler(async ({ data }) => (await server()).adminModerateEvent(data));

export const adminListPendingEventsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).adminListPendingEvents());

export const registerForEventFn = createServerFn({ method: "POST" })
  .validator((d: { eventId: string; name: string; email: string; phone?: string; tickets?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    return (await server()).registerForEvent({ ...data, userId });
  });


export const getEventHubSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).getEventHubSettings(),
);

export const adminSaveEventHubSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data }) => (await server()).adminSaveEventHubSettings(data));

export const getOrganizerProfileFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).getOrganizerProfile(userId);
  });

export const confirmOrganizerActivationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { ref?: string; manual?: boolean } = {}) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    // Manual mark only after verified STK/admin path — organizers submit proof ref
    return (await server()).confirmOrganizerActivation(userId, data.ref || `pending-${Date.now()}`);
  });

export const saveOrganizerPayoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).saveOrganizerPayout(userId, data);
  });

export const saveTicketTypesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { eventId: string; types: any[] }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).saveTicketTypes(data.eventId, userId, data.types);
  });

export const listTicketTypesFn = createServerFn({ method: "GET" })
  .validator((d: { eventId: string }) => d)
  .handler(async ({ data }) => (await server()).listTicketTypes(data.eventId));

export const listOrganizerTicketsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listOrganizerTickets(userId);
  });

export const listOrganizerLedgerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listOrganizerLedger(userId);
  });

export const requestEventWithdrawalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { amountCents: number; method: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).requestEventWithdrawal(userId, data.amountCents, data.method);
  });

export const listOrganizerWithdrawalsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listOrganizerWithdrawals(userId);
  });

export const issueFreeTicketFn = createServerFn({ method: "POST" })
  .validator((d: { eventId: string; name: string; email: string; phone?: string; ticketTypeId?: string }) => d)
  .handler(async ({ data }) =>
    (await server()).issueTicket({ ...data, amountCents: 0 }),
  );

// ---- Parts A–E monetization server functions ----
export const createPromotionCampaignFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).createPromotionCampaign(userId, data);
  });

export const listPromotionCampaignsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listPromotionCampaigns(userId);
  });

export const chargeEventPostingFeeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { eventId: string; paymentRef: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).chargeEventPostingFee(userId, data.eventId, data.paymentRef);
  });

export const enableQrCheckinFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { eventId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).enableQrCheckin(userId, data.eventId, data.paymentRef);
  });

export const checkInTicketFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { code: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    return (await server()).checkInTicket(data.code, userId);
  });

export const createSponsorshipOpportunityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).createSponsorshipOpportunity(userId, data);
  });

export const listSponsorshipOpportunitiesFn = createServerFn({ method: "GET" })
  .validator((d: { eventId: string }) => d)
  .handler(async ({ data }) => (await server()).listSponsorshipOpportunities(data.eventId));

export const recordSponsorshipDealFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).recordSponsorshipDeal(userId, data);
  });

export const createExhibitorBoothFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).createExhibitorBooth(userId, data);
  });

export const listExhibitorBoothsFn = createServerFn({ method: "GET" })
  .validator((d: { eventId: string }) => d)
  .handler(async ({ data }) => (await server()).listExhibitorBooths(data.eventId));

export const bookExhibitorBoothFn = createServerFn({ method: "POST" })
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    return (await server()).bookExhibitorBooth({ ...data, userId });
  });

export const applyAsVendorFn = createServerFn({ method: "POST" })
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    return (await server()).applyAsVendor({ ...data, userId });
  });

export const listVendorApplicationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { eventId?: string } = {}) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listVendorApplications(userId, data?.eventId);
  });

export const approveVendorApplicationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { applicationId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).approveVendorApplication(userId, data.applicationId, data.paymentRef);
  });

export const registerServiceProviderFn = createServerFn({ method: "POST" })
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    return (await server()).registerServiceProvider({ ...data, userId });
  });

export const listServiceProvidersFn = createServerFn({ method: "GET" })
  .validator((d: { category?: string } = {}) => d)
  .handler(async ({ data }) => (await server()).listServiceProviders(data?.category));

export const createServiceLeadFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).createServiceLead(userId, data);
  });

export const recordVenueReferralFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).recordVenueReferral(userId, data);
  });

export const subscribeOrganizerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { plan: "professional" | "business"; paymentRef: string; period?: "monthly" | "annual" }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).subscribeOrganizer(userId, data.plan, data.paymentRef, data.period);
  });

export const getOrganizerSubscriptionFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).getOrganizerSubscription(userId);
  });

export const issueEventHubCertificateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).issueCertificate(userId, data);
  });

export const listCertificatesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { eventId?: string } = {}) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listCertificates(userId, data?.eventId);
  });

export const createInvitationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).createInvitation(userId, data);
  });

export const createCommsPackageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).createCommsPackage(userId, data);
  });

export const addPhotoListingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).addPhotoListing(userId, data);
  });

export const addMerchandiseFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).addMerchandise(userId, data);
  });

export const requestMediaPackageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).requestMediaPackage(userId, data);
  });

export const requestDataReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).requestDataReport(userId, data);
  });

export const createJobFairListingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).createJobFairListing(userId, data);
  });

export const listOrganizerMarketplaceFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listOrganizerMarketplace(userId);
  });

export const requestManagementServiceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { eventId: string; feeCents?: number; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).requestManagementService(userId, data.eventId, data.feeCents || 0, data.paymentRef);
  });

export const createEventHubPaymentIntentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).createEventHubPaymentIntent({ ...data, userId });
  });

export const attachEventHubStkCheckoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { intentId: string; checkoutRequestId: string; merchantRequestId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).attachEventHubStkCheckout(
      data.intentId,
      userId,
      data.checkoutRequestId,
      data.merchantRequestId,
    );
  });

export const submitManualPaymentEvidenceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).submitManualPaymentEvidence(userId, data);
  });

export const staffVerifyManualPaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { reviewId: string; decision: "verified" | "rejected"; reason?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).staffVerifyManualPayment(userId, data.reviewId, data.decision, data.reason);
  });
