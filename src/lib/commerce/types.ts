// Shared, browser-safe types and helpers for the AI Commerce Agent.
// No secrets and no server-only imports live in this file.

export type OrderStatus = "pending" | "paid" | "failed" | "refunded" | "cancelled";
export type PaymentStatus = "created" | "authorized" | "captured" | "failed" | "refunded";

export interface Merchant {
  id: string;
  owner_id: string;
  business_name: string;
  contact_email: string | null;
  currency: string;
  created_at: string;
}

export interface Product {
  id: string;
  merchant_id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  category: string | null;
  stock: number;
  image_url: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  merchant_id: string;
  product_id: string | null;
  buyer_id: string | null;
  buyer_email: string | null;
  quantity: number;
  amount: number;
  currency: string;
  status: OrderStatus;
  razorpay_order_id: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  razorpay_payment_id: string | null;
  razorpay_order_id: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: string | null;
  error_description: string | null;
  created_at: string;
}

export interface Recommendation {
  id: string;
  merchant_id: string;
  title: string;
  observed_data: string;
  analysis: string;
  recommendation: string;
  impact: string;
  confidence: string;
  status: string;
  created_at: string;
}

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-warning/15 text-warning border-warning/30",
  paid: "bg-success/15 text-success border-success/30",
  failed: "bg-destructive/15 text-destructive border-destructive/30",
  refunded: "bg-info/15 text-info border-info/30",
  cancelled: "bg-muted text-muted-foreground border-border",
};

export const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  created: "bg-muted text-muted-foreground border-border",
  authorized: "bg-info/15 text-info border-info/30",
  captured: "bg-success/15 text-success border-success/30",
  failed: "bg-destructive/15 text-destructive border-destructive/30",
  refunded: "bg-warning/15 text-warning border-warning/30",
};

/** Rupee formatting used everywhere in the commerce UI. */
export function formatMoney(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export const NO_DATA_MESSAGE = "Not enough transaction data yet.";
export const NO_CREDENTIALS_MESSAGE = "Razorpay Test Mode credentials are not configured.";
