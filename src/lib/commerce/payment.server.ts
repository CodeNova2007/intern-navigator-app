// Shared server-only payment reconciliation logic.
// Both the checkout verification endpoint and the Razorpay webhook funnel
// through `applyPaymentUpdate`, so both paths stay consistent and idempotent.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PaymentStatus, OrderStatus } from "./types";

type Admin = SupabaseClient<any, "public", any>;

/** Maps a Razorpay payment status onto our own payment status enum. */
export function mapPaymentStatus(razorpayStatus: string): PaymentStatus {
  switch (razorpayStatus) {
    case "captured":
      return "captured";
    case "authorized":
      return "authorized";
    case "refunded":
      return "refunded";
    case "failed":
      return "failed";
    default:
      return "created";
  }
}

function orderStatusFor(paymentStatus: PaymentStatus): OrderStatus {
  if (paymentStatus === "captured" || paymentStatus === "authorized") return "paid";
  if (paymentStatus === "refunded") return "refunded";
  if (paymentStatus === "failed") return "failed";
  return "pending";
}

export interface PaymentFacts {
  razorpayPaymentId: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: string;
  status: string;
  method?: string | null;
  errorDescription?: string | null;
}

export interface ApplyResult {
  orderId: string | null;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
}

/**
 * Writes the payment row and syncs the order.
 * Safe to call repeatedly for the same payment (webhook retries, double verify).
 */
export async function applyPaymentUpdate(admin: Admin, facts: PaymentFacts): Promise<ApplyResult> {
  const { data: order } = await admin
    .from("commerce_orders")
    .select("id, status, product_id, quantity")
    .eq("razorpay_order_id", facts.razorpayOrderId)
    .maybeSingle();

  const paymentStatus = mapPaymentStatus(facts.status);
  const orderStatus = orderStatusFor(paymentStatus);
  const amount = facts.amountPaise / 100;

  if (!order) {
    console.warn("[payments] no local order for razorpay order", facts.razorpayOrderId);
    return { orderId: null, paymentStatus, orderStatus };
  }

  // Upsert on the unique razorpay_payment_id => repeated events update, never duplicate.
  const { error: paymentError } = await admin.from("commerce_payments").upsert(
    {
      order_id: order.id,
      razorpay_payment_id: facts.razorpayPaymentId,
      razorpay_order_id: facts.razorpayOrderId,
      amount,
      currency: facts.currency,
      status: paymentStatus,
      method: facts.method ?? null,
      error_description: facts.errorDescription ?? null,
    },
    { onConflict: "razorpay_payment_id" },
  );
  if (paymentError) throw paymentError;

  // Only move the order forward; never downgrade an already-paid order on a
  // late "created" event.
  const wasPaid = order.status === "paid" || order.status === "refunded";
  const shouldUpdate = !wasPaid || orderStatus === "refunded";
  if (shouldUpdate && order.status !== orderStatus) {
    const { error: orderError } = await admin
      .from("commerce_orders")
      .update({ status: orderStatus })
      .eq("id", order.id);
    if (orderError) throw orderError;

    // Decrement stock exactly once, on the pending -> paid transition.
    if (orderStatus === "paid" && order.product_id) {
      const { data: product } = await admin
        .from("commerce_products")
        .select("stock")
        .eq("id", order.product_id)
        .maybeSingle();
      if (product) {
        const next = Math.max(0, (product.stock ?? 0) - (order.quantity ?? 1));
        await admin.from("commerce_products").update({ stock: next }).eq("id", order.product_id);
      }
    }
  }

  return { orderId: order.id, paymentStatus, orderStatus };
}
