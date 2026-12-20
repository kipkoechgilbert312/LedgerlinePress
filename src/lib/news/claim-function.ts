import { createServerFn } from "@tanstack/react-start";
import { submitClaim } from "./claims";

export const submitClaimFn = createServerFn({ method: "POST" })
  .validator((input: {
    email: string; phone: string; amountCents: number; method: string;
    transactionCode: string; screenshotUrl: string; message: string;
  }) => input)
  .handler(async ({ data }) => {
    try {
      const id = await submitClaim(data);
      return { ok: true as const, message: `Claim submitted (${id}). Admin will verify.` };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Could not submit claim." };
    }
  });
