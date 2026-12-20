/** Affiliate Network types — LedgerlinePress */

export type AffiliateStatus = "pending" | "approved" | "suspended" | "rejected";
export type CommissionStatus =
  | "pending"
  | "approved"
  | "available"
  | "paid"
  | "rejected"
  | "reversed";
export type WithdrawalStatus =
  | "requested"
  | "reserved"
  | "approved"
  | "rejected"
  | "paid"
  | "failed";
export type AttributionModel = "first_touch" | "last_click";
export type RewardType = "fixed" | "percentage";
export type ApprovalMode = "manual" | "auto";

export type Affiliate = {
  id: string;
  userId: string;
  publicCode: string;
  status: AffiliateStatus;
  displayName: string;
  contactEmail: string;
  payoutMethod: string;
  payoutDetails: Record<string, string>;
  termsVersion: string;
  approvedAt: string | null;
  createdAt: string;
};

export type AffiliateLink = {
  id: string;
  affiliateId: string;
  code: string;
  destinationPath: string;
  campaignName: string;
  status: string;
  createdAt: string;
};

export type CommissionRule = {
  id: string;
  eventType: string;
  service: string;
  name: string;
  rewardType: RewardType;
  amountOrRate: number;
  currency: string;
  holdPeriodDays: number;
  approvalMode: ApprovalMode;
  enabled: boolean;
  version: number;
  perUserLimit: number;
  perAffiliateDailyLimit: number;
  perAffiliateMonthlyLimit: number;
  programmeMonthlyBudgetCents: number;
  minQualifyingValueCents: number;
};

export type ConversionEventInput = {
  eventType: string;
  service: string;
  userId?: string | null;
  sourceTransactionId?: string;
  grossAmountCents?: number;
  eligibleNetAmountCents?: number;
  occurredAt?: string;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
};

export type CommissionRow = {
  id: string;
  affiliateId: string;
  conversionId: string;
  ruleId: string;
  amountCents: number;
  currency: string;
  status: CommissionStatus;
  createdAt: string;
  approvedAt?: string | null;
  eventType?: string;
  service?: string;
};

export type AffiliateBalance = {
  pendingCents: number;
  approvedCents: number;
  availableCents: number;
  paidCents: number;
  reversedCents: number;
  reservedCents: number;
};

export type ProgrammeSettings = {
  enabled: boolean;
  approvalMode: ApprovalMode;
  attributionWindowDays: number;
  attributionModel: AttributionModel;
  holdPeriodDays: number;
  withdrawalMinCents: number;
  currency: string;
  termsVersion: string;
  selfReferralBlocked: boolean;
  recentAccountDays: number;
  newsBudgetCentsMonthly: number;
  paymentProvider: string;
};
