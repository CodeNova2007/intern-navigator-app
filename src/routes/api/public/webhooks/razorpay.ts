// Razorpay webhook receiver.
// Public URL (no site auth) — security comes from HMAC signature verification
// of the RAW request body before anything is processed.
import { createFileRoute } from "@tanstack/react-router";
import type { Json } from "@/integrations/supabase/types";

export const Route = createFileRoute("/api/public/webhooks/razorpay")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawBody = await request.text();
        const signature = request.headers.get("x-razorpay-signature");

        const { verifyWebhookSignature } = await import("@/lib/commerce/razorpay.server");
        if (!verifyWebhookSignature(rawBody, signature)) {
          console.warn("[webhook] rejected: invalid signature");
          return new Response("Invalid signature", { status: 401 });
        }

        let event: {
          event?: string;
          payload?: {
            payment?: { entity?: Record<string, unknown> };
            refund?: { entity?: Record<string, unknown> };
          };
        };
        try {
          event = JSON.parse(rawBody);
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { applyPaymentUpdate } = await import("@/lib/commerce/payment.server");

        const eventId =
          request.headers.get("x-razorpay-event-id") ??
          `${event.event ?? "unknown"}:${String(event.payload?.payment?.entity?.["id"] ?? Date.now())}`;

        // Idempotency: the unique event_id makes retries no-ops.
        const { data: existing } = await supabaseAdmin
          .from("webhook_events")
          .select("id, processed")
          .eq("event_id", eventId)
          .maybeSingle();
        if (existing?.processed) {
          return Response.json({ ok: true, duplicate: true });
        }

        const { data: stored } = await supabaseAdmin
          .from("webhook_events")
          .upsert(
            {
              provider: "razorpay",
              event_id: eventId,
              event_type: event.event ?? "unknown",
              payload: event as unknown as Json,
              signature,
              processed: false,
            },
            { onConflict: "event_id" },
          )
          .select("id")
          .maybeSingle();

        try {
          const payment = event.payload?.payment?.entity as
            | {
                id?: string;
                order_id?: string;
                amount?: number;
                currency?: string;
                status?: string;
                method?: string;
                error_description?: string | null;
              }
            | undefined;

          const handled = [
            "payment.captured",
            "payment.authorized",
            "payment.failed",
            "order.paid",
          ].includes(event.event ?? "");

          if (handled && payment?.id && payment.order_id) {
            await applyPaymentUpdate(supabaseAdmin, {
              razorpayPaymentId: payment.id,
              razorpayOrderId: payment.order_id,
              amountPaise: payment.amount ?? 0,
              currency: payment.currency ?? "INR",
              status: payment.status ?? (event.event === "payment.failed" ? "failed" : "captured"),
              method: payment.method ?? null,
              errorDescription: payment.error_description ?? null,
            });
          } else if (event.event === "refund.processed") {
            const refund = event.payload?.refund?.entity as
              { payment_id?: string } | undefined;
            if (refund?.payment_id) {
              const { data: row } = await supabaseAdmin
                .from("commerce_payments")
                .select("order_id")
                .eq("razorpay_payment_id", refund.payment_id)
                .maybeSingle();
              if (row) {
                await supabaseAdmin
                  .from("commerce_payments")
                  .update({ status: "refunded" })
                  .eq("razorpay_payment_id", refund.payment_id);
                await supabaseAdmin
                  .from("commerce_orders")
                  .update({ status: "refunded" })
                  .eq("id", row.order_id);
              }
            }
          }

          if (stored?.id) {
            await supabaseAdmin.from("webhook_events").update({ processed: true }).eq("id", stored.id);
          }
          return Response.json({ ok: true });
        } catch (error) {
          console.error("[webhook] processing failed", error);
          if (stored?.id) {
            await supabaseAdmin
              .from("webhook_events")
              .update({ error: error instanceof Error ? error.message : "unknown error" })
              .eq("id", stored.id);
          }
          // 500 tells Razorpay to retry the delivery.
          return new Response("Processing failed", { status: 500 });
        }
      },
    },
  },
});
