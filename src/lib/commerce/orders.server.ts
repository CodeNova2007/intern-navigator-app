// Server-only order creation. Shared by the checkout server function and the
// AI Buyer Agent's create_order tool so both use identical price/stock rules.
import type { SupabaseClient } from "@supabase/supabase-js";
import { createRazorpayOrder, getRazorpayCredentials } from "./razorpay.server";

type Admin = SupabaseClient<any, "public", any>;

export interface CheckoutPayload {
  orderId: string;
  razorpayOrderId: string;
  amountPaise: number;
  amount: number;
  currency: string;
  keyId: string;
  productName: string;
  quantity: number;
}

export async function createOrderForBuyer(
  admin: Admin,
  input: { userId: string; email: string | null; productId: string; quantity: number },
): Promise<CheckoutPayload> {
  const creds = getRazorpayCredentials();
  if (!creds) throw new Error("Razorpay Test Mode credentials are not configured on the server.");

  const { data: product, error } = await admin
    .from("commerce_products")
    .select("id, merchant_id, name, price, currency, stock, active")
    .eq("id", input.productId)
    .maybeSingle();
  if (error) throw error;
  if (!product || !product.active) throw new Error("This product is not available.");
  if (Number(product.stock) < input.quantity) {
    throw new Error(`Only ${product.stock} unit(s) of ${product.name} left in stock.`);
  }

  const currency = (product.currency as string) ?? "INR";
  const amount = Math.round(Number(product.price) * input.quantity * 100) / 100;
  const amountPaise = Math.round(amount * 100);
  if (amountPaise < 100) throw new Error("Order amount must be at least ₹1.00.");

  const rzpOrder = await createRazorpayOrder({
    amountPaise,
    currency,
    receipt: `rcpt_${Date.now().toString(36)}`,
    notes: { product_id: String(product.id), buyer_id: input.userId },
  });

  const { data: order, error: insertError } = await admin
    .from("commerce_orders")
    .insert({
      merchant_id: product.merchant_id,
      product_id: product.id,
      buyer_id: input.userId,
      buyer_email: input.email,
      quantity: input.quantity,
      amount,
      currency,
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
    currency,
    keyId: creds.keyId,
    productName: product.name as string,
    quantity: input.quantity,
  };
}
