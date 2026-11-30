import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { handleStripeWebhook, verifyStripeSignature } from "../../server/billingWebhook";

const secret = "whsec_test";
const sign = (payload: string, t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex")}`;

describe("Stripe webhook", () => {
  it("accepts a valid signature", () => {
    expect(verifyStripeSignature("{}", sign("{}"), secret)).toBe(true);
  });
  it("rejects a tampered payload", () => {
    expect(verifyStripeSignature('{"a":1}', sign("{}"), secret)).toBe(false);
  });
  it("rejects an old timestamp", () => {
    expect(verifyStripeSignature("{}", sign("{}", Math.floor(Date.now() / 1000) - 3600), secret)).toBe(false);
  });
  it("refuses unsigned events before touching the database", async () => {
    const [status] = await handleStripeWebhook({ webhookSecret: secret, supabaseUrl: "http://x", serviceKey: "k" }, "{}", "t=1,v1=00");
    expect(status).toBe(400);
  });
});
