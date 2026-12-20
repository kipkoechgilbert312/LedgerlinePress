/** Multi-tenant types for LedgerlinePress (shared schema + tenant_id). */

export type TenantStatus = "active" | "suspended" | "pending" | "deleted";

export type TenantMemberRole =
  | "owner"
  | "admin"
  | "editor"
  | "author"
  | "reporter"
  | "employer"
  | "subscriber"
  | "member"
  | "accountant"
  | "support";

export type Tenant = {
  id: string;
  slug: string;
  name: string;
  displayName: string;
  status: TenantStatus;
  plan: string;
  logoUrl: string;
  primaryColor: string;
  tagline: string;
  customDomain: string;
  subdomain: string;
  contactEmail: string;
  billingEmail: string;
  country: string;
  timezone: string;
  currency: string;
  settingsJson: string;
  ownerUserId: string;
};

/** Platform default tenant — all pre-multi-tenant data belongs here. */
export const PLATFORM_TENANT_ID = "tenant-ledgerline";
export const PLATFORM_TENANT_SLUG = "ledgerline";

export type TenantResolution = {
  tenantId: string;
  slug: string;
  source: "subdomain" | "domain" | "path" | "header" | "session" | "default";
};
