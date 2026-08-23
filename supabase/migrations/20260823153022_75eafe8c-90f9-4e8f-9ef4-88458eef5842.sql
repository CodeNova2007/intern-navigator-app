-- ENUMS
CREATE TYPE public.commerce_order_status AS ENUM ('pending','paid','failed','refunded','cancelled');
CREATE TYPE public.commerce_payment_status AS ENUM ('created','authorized','captured','failed','refunded');
CREATE TYPE public.ai_agent_kind AS ENUM ('buyer','revenue');

-- MERCHANTS
CREATE TABLE public.merchants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  contact_email text,
  currency text NOT NULL DEFAULT 'INR',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.merchants TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.merchants TO authenticated;
GRANT ALL ON public.merchants TO service_role;
ALTER TABLE public.merchants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Merchants public read" ON public.merchants FOR SELECT USING (true);
CREATE POLICY "Owner manages merchant" ON public.merchants FOR ALL TO authenticated
  USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- PRODUCTS
CREATE TABLE public.commerce_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES public.merchants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  price numeric(12,2) NOT NULL CHECK (price >= 0),
  currency text NOT NULL DEFAULT 'INR',
  category text,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_commerce_products_merchant ON public.commerce_products(merchant_id);
CREATE INDEX idx_commerce_products_active ON public.commerce_products(active);
CREATE INDEX idx_commerce_products_category ON public.commerce_products(category);
GRANT SELECT ON public.commerce_products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.commerce_products TO authenticated;
GRANT ALL ON public.commerce_products TO service_role;
ALTER TABLE public.commerce_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active products are public" ON public.commerce_products FOR SELECT USING (active = true);
CREATE POLICY "Merchant manages own products" ON public.commerce_products FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.merchants m WHERE m.id = commerce_products.merchant_id AND m.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.merchants m WHERE m.id = commerce_products.merchant_id AND m.owner_id = auth.uid()));

-- ORDERS
CREATE TABLE public.commerce_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES public.merchants(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.commerce_products(id) ON DELETE SET NULL,
  buyer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_email text,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'INR',
  status public.commerce_order_status NOT NULL DEFAULT 'pending',
  razorpay_order_id text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_commerce_orders_merchant ON public.commerce_orders(merchant_id);
CREATE INDEX idx_commerce_orders_buyer ON public.commerce_orders(buyer_id);
CREATE INDEX idx_commerce_orders_status ON public.commerce_orders(status);
GRANT SELECT ON public.commerce_orders TO authenticated;
GRANT ALL ON public.commerce_orders TO service_role;
ALTER TABLE public.commerce_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Merchant reads own orders" ON public.commerce_orders FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.merchants m WHERE m.id = commerce_orders.merchant_id AND m.owner_id = auth.uid()));
CREATE POLICY "Buyer reads own orders" ON public.commerce_orders FOR SELECT TO authenticated
  USING (auth.uid() = buyer_id);

-- PAYMENTS
CREATE TABLE public.commerce_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.commerce_orders(id) ON DELETE CASCADE,
  razorpay_payment_id text UNIQUE,
  razorpay_order_id text,
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'INR',
  status public.commerce_payment_status NOT NULL DEFAULT 'created',
  method text,
  error_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_commerce_payments_order ON public.commerce_payments(order_id);
CREATE INDEX idx_commerce_payments_status ON public.commerce_payments(status);
GRANT SELECT ON public.commerce_payments TO authenticated;
GRANT ALL ON public.commerce_payments TO service_role;
ALTER TABLE public.commerce_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Merchant reads own payments" ON public.commerce_payments FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.commerce_orders o JOIN public.merchants m ON m.id = o.merchant_id
    WHERE o.id = commerce_payments.order_id AND m.owner_id = auth.uid()));
CREATE POLICY "Buyer reads own payments" ON public.commerce_payments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.commerce_orders o WHERE o.id = commerce_payments.order_id AND o.buyer_id = auth.uid()));

-- WEBHOOK EVENTS (server-only)
CREATE TABLE public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL DEFAULT 'razorpay',
  event_id text UNIQUE,
  event_type text NOT NULL,
  payload jsonb NOT NULL,
  signature text,
  processed boolean NOT NULL DEFAULT false,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_webhook_events_type ON public.webhook_events(event_type);
GRANT ALL ON public.webhook_events TO service_role;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

-- AI RECOMMENDATIONS
CREATE TABLE public.ai_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES public.merchants(id) ON DELETE CASCADE,
  title text NOT NULL,
  observed_data text NOT NULL,
  analysis text NOT NULL,
  recommendation text NOT NULL,
  impact text NOT NULL DEFAULT 'medium',
  confidence text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_ai_recommendations_merchant ON public.ai_recommendations(merchant_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_recommendations TO authenticated;
GRANT ALL ON public.ai_recommendations TO service_role;
ALTER TABLE public.ai_recommendations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Merchant manages own recommendations" ON public.ai_recommendations FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.merchants m WHERE m.id = ai_recommendations.merchant_id AND m.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.merchants m WHERE m.id = ai_recommendations.merchant_id AND m.owner_id = auth.uid()));

-- AI CONVERSATIONS
CREATE TABLE public.ai_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  merchant_id uuid REFERENCES public.merchants(id) ON DELETE CASCADE,
  agent public.ai_agent_kind NOT NULL,
  title text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_ai_conversations_user ON public.ai_conversations(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_conversations TO authenticated;
GRANT ALL ON public.ai_conversations TO service_role;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "User manages own conversations" ON public.ai_conversations FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.ai_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  tool_calls jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_ai_messages_conversation ON public.ai_messages(conversation_id);
GRANT SELECT, INSERT ON public.ai_messages TO authenticated;
GRANT ALL ON public.ai_messages TO service_role;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "User reads own messages" ON public.ai_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = ai_messages.conversation_id AND c.user_id = auth.uid()));
CREATE POLICY "User writes own messages" ON public.ai_messages FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = ai_messages.conversation_id AND c.user_id = auth.uid()));

-- updated_at triggers
CREATE TRIGGER merchants_updated_at BEFORE UPDATE ON public.merchants FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER commerce_products_updated_at BEFORE UPDATE ON public.commerce_products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER commerce_orders_updated_at BEFORE UPDATE ON public.commerce_orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER commerce_payments_updated_at BEFORE UPDATE ON public.commerce_payments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER ai_recommendations_updated_at BEFORE UPDATE ON public.ai_recommendations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER ai_conversations_updated_at BEFORE UPDATE ON public.ai_conversations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();