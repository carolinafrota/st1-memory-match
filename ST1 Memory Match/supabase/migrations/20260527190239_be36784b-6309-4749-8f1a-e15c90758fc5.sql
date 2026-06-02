
CREATE TABLE public.leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  whatsapp TEXT NOT NULL UNIQUE,
  ganhou BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.game_config (
  id INT PRIMARY KEY DEFAULT 1,
  msgs JSONB NOT NULL DEFAULT '{}'::jsonb,
  card_images JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT game_config_singleton CHECK (id = 1)
);

INSERT INTO public.game_config (id, msgs, card_images) VALUES (1, '{}'::jsonb, '{}'::jsonb);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.leads TO anon, authenticated;
GRANT ALL ON public.leads TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.game_config TO anon, authenticated;
GRANT ALL ON public.game_config TO service_role;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read leads" ON public.leads FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public can insert leads" ON public.leads FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public can update leads" ON public.leads FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Public can delete leads" ON public.leads FOR DELETE TO anon, authenticated USING (true);

CREATE POLICY "Public can read game_config" ON public.game_config FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public can insert game_config" ON public.game_config FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public can update game_config" ON public.game_config FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
