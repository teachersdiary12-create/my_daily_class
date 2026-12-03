CREATE TABLE public.period_lesson_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_key text NOT NULL,
  period_index integer NOT NULL CHECK (period_index >= 0),
  lesson_plan jsonb NOT NULL,
  slides jsonb NOT NULL,
  generated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (chapter_key, period_index)
);
GRANT SELECT ON public.period_lesson_content TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.period_lesson_content TO authenticated;
GRANT ALL ON public.period_lesson_content TO service_role;
ALTER TABLE public.period_lesson_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public can view period lesson content" ON public.period_lesson_content FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "staff can create period lesson content" ON public.period_lesson_content FOR INSERT TO authenticated WITH CHECK (public.is_staff((select auth.uid())));
CREATE POLICY "staff can update period lesson content" ON public.period_lesson_content FOR UPDATE TO authenticated USING (public.is_staff((select auth.uid()))) WITH CHECK (public.is_staff((select auth.uid())));
CREATE POLICY "staff can delete period lesson content" ON public.period_lesson_content FOR DELETE TO authenticated USING (public.is_staff((select auth.uid())));
CREATE INDEX period_lesson_content_chapter_idx ON public.period_lesson_content (chapter_key, period_index);