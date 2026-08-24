// Client-callable server functions for the AI Commerce Agent.
// Order amounts are ALWAYS computed here from database prices — the browser
// never sends an amount, and payment status is only ever set from a
// Razorpay-signed source (checkout signature or webhook).
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Publishable checkout config — key_id is a public value, the secret never is. */
export const getCommerceConfig = createServerFn({ method: "GET" }).handler(async () => {
  const keyId = process.env["RAZORPAY_KEY_ID"] ?? null;
  return {
    configured: Boolean(keyId && process.env["RAZORPAY_KEY_SECRET"]),
    webhookConfigured: Boolean(process.env["RAZORPAY_WEBHOOK_SECRET"]),
    keyId,
    testMode: keyId ? keyId.startsWith("rzp_test_") : null,
  };
});

const createOrderInput = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(20),
});

/** Creates a real Razorpay order plus the local pending order row. */
export const createCommerceOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => createOrderInput.parse(data))
  .handler(async ({ data, context }) => {
    const { createRazorpayOrder, getRazorpayCredentials } = await import("./razorpay.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const creds = getRazorpayCredentials();
    if (!creds) {
      throw new Error("Razorpay Test Mode credentials are not configured on the server.");
    }

    const { data: product, error } = await supabaseAdmin
      .from("commerce_products")
      .select("id, merchant_id, name, price, currency, stock, active")
      .eq("id", data.productId)
      .maybeSingle();
    if (error) throw error;
    if (!product || !product.active) throw new Error("This product is not available.");
    if (Number(product.stock) < data.quantity) {
      throw new Error(`Only ${product.stock} unit(s) of ${product.name} left in stock.`);
    }

    const amount = Math.round(Number(product.price) * data.quantity * 100) / 100;
    const amountPaise = Math.round(amount * 100);
    if (amountPaise < 100) throw new Error("Order amount must be at least ₹1.00.");

    const receipt = `rcpt_${Date.now().toString(36)}`;
    const rzpOrder = await createRazorpayOrder({
      amountPaise,
      currency: product.currency ?? "INR",
      receipt,
      notes: { product_id: product.id, buyer_id: context.userId },
    });

    const buyerEmail =
      typeof context.claims?.["email"] === "string" ? (context.claims["email"] as string) : null;

    const { data: order, error: insertError } = await supabaseAdmin
      .from("commerce_orders")
      .insert({
        merchant_id: product.merchant_id,
        product_id: product.id,
        buyer_id: context.userId,
        buyer_email: buyerEmail,
        quantity: data.quantity,
        amount,
        currency: product.currency ?? "INR",
        status: "pending",
        razorpay_order_id: rzpOrder.id,
      })
      .select("id")
      .single();
    if (insertError) throw insertError;

    return {
      orderId: order.id as string,
      razorpayOrderId: rzpOrder.id,
      amountPaise,
      amount,
      currency: product.currency ?? "INR",
      keyId: creds.keyId,
      productName: product.name as string,
      quantity: data.quantity,
    };
  });

const verifyInput = z.object({
  razorpay_order_id: z.string().min(3),
  razorpay_payment_id: z.string().min(3),
  razorpay_signature: z.string().min(3),
});

/**
 * Verifies the checkout signature server-side, then reconciles against the
 * authoritative payment record fetched from Razorpay.
 */
export const verifyCommercePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => verifyInput.parse(data))
  .handler(async ({ data, context }) => {
    const { verifyPaymentSignature, fetchRazorpayPayment } = await import("./razorpay.server");
    const { applyPaymentUpdate } = await import("./payment.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: order } = await supabaseAdmin
      .from("commerce_orders")
      .select("id, buyer_id")
      .eq("razorpay_order_id", data.razorpay_order_id)
      .maybeSingle();
    if (!order || order.buyer_id !== context.userId) {
      throw new Error("Order not found for this account.");
    }

    const signatureValid = verifyPaymentSignature({
      razorpayOrderId: data.razorpay_order_id,
      razorpayPaymentId: data.razorpay_payment_id,
      signature: data.razorpay_signature,
    });

    if (!signatureValid) {
      await supabaseAdmin.from("commerce_orders").update({ status: "failed" }).eq("id", order.id);
      return { verified: false, status: "failed" as const, message: "Signature verification failed." };
    }

    const payment = await fetchRazorpayPayment(data.razorpay_payment_id);
    const result = await applyPaymentUpdate(supabaseAdmin, {
      razorpayPaymentId: payment.id,
      razorpayOrderId: payment.order_id ?? data.razorpay_order_id,
      amountPaise: payment.amount,
      currency: payment.currency ?? "INR",
      status: payment.status,
      method: payment.method ?? null,
      errorDescription: payment.error_description ?? null,
    });

    return {
      verified: true,
      status: result.orderStatus,
      paymentStatus: result.paymentStatus,
      orderId: result.orderId,
      message:
        result.orderStatus === "paid"
          ? "Payment verified and captured."
          : `Payment recorded with status "${result.paymentStatus}".`,
    };
  });

/** Marks a pending order cancelled when the buyer dismisses the checkout modal. */
export const cancelCommerceOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order } = await supabaseAdmin
      .from("commerce_orders")
      .select("id, buyer_id, status")
      .eq("id", data.orderId)
      .maybeSingle();
    if (!order || order.buyer_id !== context.userId) throw new Error("Order not found.");
    if (order.status === "pending") {
      await supabaseAdmin.from("commerce_orders").update({ status: "cancelled" }).eq("id", order.id);
    }
    return { ok: true };
  });

/** CSV analytics report for the signed-in merchant. */
export const exportMerchantReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { buildAnalyticsCsv } = await import("./analytics.server");

    const { data: merchant } = await context.supabase
      .from("merchants")
      .select("id")
      .eq("owner_id", context.userId)
      .maybeSingle();
    if (!merchant) throw new Error("Create your merchant profile first.");

    return { csv: await buildAnalyticsCsv(supabaseAdmin, merchant.id as string) };
  });
