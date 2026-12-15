-- Store customer Telegram chat ID for automated order updates via @makersark_bot
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS telegram_chat_id text;

CREATE INDEX IF NOT EXISTS idx_orders_telegram_chat_id
ON public.orders (telegram_chat_id)
WHERE telegram_chat_id IS NOT NULL;
