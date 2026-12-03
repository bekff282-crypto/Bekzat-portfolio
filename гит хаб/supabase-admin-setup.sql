-- Выполнить в Supabase SQL Editor после создания пользователя Auth.
-- Назначает владельцем bekff282@gmail.com и включает защищённое управление отзывами.

CREATE TABLE IF NOT EXISTS public.site_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_admins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view own record" ON public.site_admins;
CREATE POLICY "Admins can view own record"
ON public.site_admins FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- Назначение владельца: если пользователь не найден, запрос вернёт 0 строк.
INSERT INTO public.site_admins (user_id)
SELECT id FROM auth.users
WHERE lower(email) = lower('bekff282@gmail.com')
ON CONFLICT (user_id) DO NOTHING;

-- Разрешаем владельцу читать, изменять и удалять отзывы.
ALTER TABLE public.portfolio_feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Site admins can read feedback" ON public.portfolio_feedback;
CREATE POLICY "Site admins can read feedback"
ON public.portfolio_feedback FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.site_admins WHERE user_id = auth.uid()
));

DROP POLICY IF EXISTS "Site admins can update feedback" ON public.portfolio_feedback;
CREATE POLICY "Site admins can update feedback"
ON public.portfolio_feedback FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.site_admins WHERE user_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.site_admins WHERE user_id = auth.uid()
));

DROP POLICY IF EXISTS "Site admins can delete feedback" ON public.portfolio_feedback;
CREATE POLICY "Site admins can delete feedback"
ON public.portfolio_feedback FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.site_admins WHERE user_id = auth.uid()
));
