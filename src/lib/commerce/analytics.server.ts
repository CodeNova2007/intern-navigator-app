// Server-only analytics computed from real rows in the database.
// Every number returned here comes from PostgreSQL — nothing is synthesised.
import type { SupabaseClient } from "@supabase/supabase-js";

type Admin = SupabaseClient<any, "public", any>;

interface OrderRow {
  id: string;
  product_id: string | null;
  buyer_id: string | null;
  amount: number | string;
  status: string;
  quantity: number;
  created_at: string;
}
interface PaymentRow {
  id: string;
  order_id: string;
  amount: number | string;
  status: string;
  method: string | null;
  error_description: string | null;
  created_at: string;
}
interface ProductRow {
  id: string;
  name: string;
  price: number | string;
  stock: number;
  category: string | null;
  active: boolean;
}

const num = (v: number | string | null | undefined) => Number(v ?? 0);

async function loadMerchantData(admin: Admin, merchantId: string) {
  const [orders, products] = await Promise.all([
    admin
      .from("commerce_orders")
      .select("id, product_id, buyer_id, amount, status, quantity, created_at")
      .eq("merchant_id", merchantId)
      .order("created_at", { ascending: true }),
    admin
      .from("commerce_products")
      .select("id, name, price, stock, category, active")
      .eq("merchant_id", merchantId),
  ]);

  const orderRows = (orders.data ?? []) as OrderRow[];
  const orderIds = orderRows.map((o) => o.id);
  let paymentRows: PaymentRow[] = [];
  if (orderIds.length > 0) {
    const payments = await admin
      .from("commerce_payments")
      .select("id, order_id, amount, status, method, error_description, created_at")
      .in("order_id", orderIds);
    paymentRows = (payments.data ?? []) as PaymentRow[];
  }

  return {
    orders: orderRows,
    products: (products.data ?? []) as ProductRow[],
    payments: paymentRows,
  };
}

export interface SalesAnalytics {
  total_orders: number;
  paid_orders: number;
  failed_orders: number;
  pending_orders: number;
  total_test_revenue: number;
  successful_payments: number;
  failed_payments: number;
  average_order_value: number;
  conversion_rate_percent: number;
  distinct_buyers: number;
  currency: string;
  has_enough_data: boolean;
}

export async function getSalesAnalytics(admin: Admin, merchantId: string): Promise<SalesAnalytics> {
  const { orders, payments } = await loadMerchantData(admin, merchantId);
  const paid = orders.filter((o) => o.status === "paid");
  const revenue = paid.reduce((sum, o) => sum + num(o.amount), 0);
  const successful = payments.filter((p) => p.status === "captured" || p.status === "authorized");
  const failed = payments.filter((p) => p.status === "failed");

  return {
    total_orders: orders.length,
    paid_orders: paid.length,
    failed_orders: orders.filter((o) => o.status === "failed").length,
    pending_orders: orders.filter((o) => o.status === "pending").length,
    total_test_revenue: Math.round(revenue * 100) / 100,
    successful_payments: successful.length,
    failed_payments: failed.length,
    average_order_value: paid.length ? Math.round((revenue / paid.length) * 100) / 100 : 0,
    conversion_rate_percent: orders.length
      ? Math.round((paid.length / orders.length) * 1000) / 10
      : 0,
    distinct_buyers: new Set(orders.map((o) => o.buyer_id).filter(Boolean)).size,
    currency: "INR",
    has_enough_data: orders.length > 0,
  };
}

export async function getTopProducts(admin: Admin, merchantId: string, limit = 5) {
  const { orders, products } = await loadMerchantData(admin, merchantId);
  const byProduct = new Map<string, { units: number; revenue: number; orders: number }>();
  for (const order of orders) {
    if (order.status !== "paid" || !order.product_id) continue;
    const entry = byProduct.get(order.product_id) ?? { units: 0, revenue: 0, orders: 0 };
    entry.units += order.quantity ?? 1;
    entry.revenue += num(order.amount);
    entry.orders += 1;
    byProduct.set(order.product_id, entry);
  }
  return products
    .map((p) => ({
      product_id: p.id,
      name: p.name,
      units_sold: byProduct.get(p.id)?.units ?? 0,
      revenue: Math.round((byProduct.get(p.id)?.revenue ?? 0) * 100) / 100,
      paid_orders: byProduct.get(p.id)?.orders ?? 0,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

export async function getProductPerformance(admin: Admin, merchantId: string) {
  const { orders, products } = await loadMerchantData(admin, merchantId);
  return products.map((p) => {
    const related = orders.filter((o) => o.product_id === p.id);
    const paid = related.filter((o) => o.status === "paid");
    return {
      product_id: p.id,
      name: p.name,
      price: num(p.price),
      stock: p.stock,
      category: p.category,
      active: p.active,
      orders_created: related.length,
      orders_paid: paid.length,
      revenue: Math.round(paid.reduce((s, o) => s + num(o.amount), 0) * 100) / 100,
      payment_success_rate_percent: related.length
        ? Math.round((paid.length / related.length) * 1000) / 10
        : null,
    };
  });
}

export async function getFailedPayments(admin: Admin, merchantId: string) {
  const { payments } = await loadMerchantData(admin, merchantId);
  const failed = payments.filter((p) => p.status === "failed");
  const byReason = new Map<string, number>();
  for (const p of failed) {
    const reason = p.error_description ?? "unspecified";
    byReason.set(reason, (byReason.get(reason) ?? 0) + 1);
  }
  return {
    failed_count: failed.length,
    lost_amount: Math.round(failed.reduce((s, p) => s + num(p.amount), 0) * 100) / 100,
    reasons: [...byReason.entries()].map(([reason, count]) => ({ reason, count })),
  };
}

export async function getRevenueTrends(admin: Admin, merchantId: string) {
  const { orders } = await loadMerchantData(admin, merchantId);
  const byDay = new Map<string, { revenue: number; orders: number; paid: number }>();
  for (const order of orders) {
    const day = order.created_at.slice(0, 10);
    const entry = byDay.get(day) ?? { revenue: 0, orders: 0, paid: 0 };
    entry.orders += 1;
    if (order.status === "paid") {
      entry.revenue += num(order.amount);
      entry.paid += 1;
    }
    byDay.set(day, entry);
  }
  return [...byDay.entries()]
    .map(([date, v]) => ({
      date,
      revenue: Math.round(v.revenue * 100) / 100,
      orders: v.orders,
      paid_orders: v.paid,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getPaymentMethodBreakdown(admin: Admin, merchantId: string) {
  const { payments } = await loadMerchantData(admin, merchantId);
  const byMethod = new Map<string, number>();
  for (const p of payments) {
    if (p.status !== "captured" && p.status !== "authorized") continue;
    const method = p.method ?? "unknown";
    byMethod.set(method, (byMethod.get(method) ?? 0) + 1);
  }
  return [...byMethod.entries()].map(([method, count]) => ({ method, count }));
}

export async function getOrderPatterns(admin: Admin, merchantId: string) {
  const { orders, products } = await loadMerchantData(admin, merchantId);
  const names = new Map(products.map((p) => [p.id, p.name]));
  const paid = orders.filter((o) => o.status === "paid" && o.buyer_id && o.product_id);

  // Buyers who purchased more than one distinct product -> co-purchase pairs.
  const byBuyer = new Map<string, Set<string>>();
  for (const order of paid) {
    const set = byBuyer.get(order.buyer_id!) ?? new Set<string>();
    set.add(order.product_id!);
    byBuyer.set(order.buyer_id!, set);
  }
  const pairCounts = new Map<string, number>();
  for (const set of byBuyer.values()) {
    const list = [...set].sort();
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const key = `${list[i]}::${list[j]}`;
        pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
      }
    }
  }
  const co_purchases = [...pairCounts.entries()]
    .map(([key, count]) => {
      const [a, b] = key.split("::");
      return { product_a: names.get(a!) ?? a!, product_b: names.get(b!) ?? b!, buyers: count };
    })
    .sort((x, y) => y.buyers - x.buyers)
    .slice(0, 10);

  const repeatBuyers = [...byBuyer.values()].filter((s) => s.size > 1).length;

  return {
    paid_orders_analysed: paid.length,
    distinct_buyers: byBuyer.size,
    buyers_with_multiple_products: repeatBuyers,
    co_purchases,
    note:
      paid.length < 5
        ? "Small sample: patterns below are observations, not statistically significant trends."
        : null,
  };
}

export async function findBundleOpportunities(admin: Admin, merchantId: string) {
  const patterns = await getOrderPatterns(admin, merchantId);
  return {
    observed_co_purchases: patterns.co_purchases,
    paid_orders_analysed: patterns.paid_orders_analysed,
    note: patterns.note,
  };
}

export async function findUpsellOpportunities(admin: Admin, merchantId: string) {
  const [performance, analytics] = await Promise.all([
    getProductPerformance(admin, merchantId),
    getSalesAnalytics(admin, merchantId),
  ]);
  const above = performance.filter((p) => p.price > analytics.average_order_value && p.orders_paid === 0);
  const best = performance.filter((p) => p.orders_paid > 0).sort((a, b) => b.orders_paid - a.orders_paid);
  return {
    average_order_value: analytics.average_order_value,
    best_sellers: best.slice(0, 5),
    higher_priced_products_with_no_sales: above.slice(0, 5),
  };
}

/** CSV export of the analytics snapshot, used by the merchant report button. */
export async function buildAnalyticsCsv(admin: Admin, merchantId: string): Promise<string> {
  const [analytics, top, trends] = await Promise.all([
    getSalesAnalytics(admin, merchantId),
    getTopProducts(admin, merchantId, 20),
    getRevenueTrends(admin, merchantId),
  ]);
  const lines: string[] = ["section,metric,value"];
  for (const [k, v] of Object.entries(analytics)) lines.push(`summary,${k},${v}`);
  for (const p of top) lines.push(`top_product,"${p.name}",${p.revenue}`);
  for (const t of trends) lines.push(`revenue_trend,${t.date},${t.revenue}`);
  return lines.join("\n");
}
