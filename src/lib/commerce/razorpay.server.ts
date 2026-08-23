// Server-only Razorpay Test Mode client.
// Secrets are read inside functions (never at module scope) and never leave the server.
import { createHmac, timingSafeEqual } from "node:crypto";

const RAZORPAY_API = "https://api.razorpay.com/v1";

export interface RazorpayCredentials {
  keyId: string;
  keySecret: string;
}

/** Returns the configured key pair, or null when the merchant has not set them up. */
export function getRazorpayCredentials(): RazorpayCredentials | null {
  const keyId = process.env["RAZORPAY_KEY_ID"];
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret };
}

export function isRazorpayConfigured(): boolean {
  return getRazorpayCredentials() !== null;
}

function authHeader({ keyId, keySecret }: RazorpayCredentials): string {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

export class RazorpayError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RazorpayError";
  }
}

interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
  status: string;
  receipt?: string;
}

/**
 * Creates a REAL order through the Razorpay Orders API.
 * `amountPaise` must already be computed on the server from database prices.
 */
export async function createRazorpayOrder(input: {
  amountPaise: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResponse> {
  const creds = getRazorpayCredentials();
  if (!creds) throw new RazorpayError("Razorpay Test Mode credentials are not configured.");

  const res = await fetch(`${RAZORPAY_API}/orders`, {
    method: "POST",
    headers: {
      Authorization: authHeader(creds),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: input.currency,
      receipt: input.receipt,
      notes: input.notes ?? {},
      payment_capture: 1,
    }),
  });

  const body = (await res.json().catch(() => null)) as
    | (RazorpayOrderResponse & { error?: { description?: string } })
    | null;

  if (!res.ok || !body?.id) {
    const detail = body?.error?.description ?? `HTTP ${res.status}`;
    console.error("[razorpay] order creation failed:", detail);
    throw new RazorpayError(`Razorpay could not create the order (${detail}).`);
  }
  return body;
}

export interface RazorpayPayment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  error_description?: string | null;
}

/** Fetches the authoritative payment record from Razorpay. */
export async function fetchRazorpayPayment(paymentId: string): Promise<RazorpayPayment> {
  const creds = getRazorpayCredentials();
  if (!creds) throw new RazorpayError("Razorpay Test Mode credentials are not configured.");

  const res = await fetch(`${RAZORPAY_API}/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: authHeader(creds) },
  });
  const body = (await res.json().catch(() => null)) as
    | (RazorpayPayment & { error?: { description?: string } })
    | null;

  if (!res.ok || !body?.id) {
    const detail = body?.error?.description ?? `HTTP ${res.status}`;
    console.error("[razorpay] payment fetch failed:", detail);
    throw new RazorpayError(`Razorpay could not return the payment (${detail}).`);
  }
  return body;
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Verifies the checkout handler signature:
 * HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, key_secret)
 */
export function verifyPaymentSignature(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature: string;
}): boolean {
  const creds = getRazorpayCredentials();
  if (!creds) return false;
  const expected = createHmac("sha256", creds.keySecret)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest("hex");
  return safeEqualHex(expected, input.signature);
}

/** Verifies a webhook delivery against the raw request body. */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env["RAZORPAY_WEBHOOK_SECRET"];
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
