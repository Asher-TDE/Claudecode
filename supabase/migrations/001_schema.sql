-- =============================================
-- Markify — Initial Schema
-- Run this in your Supabase SQL editor
-- =============================================

-- ── Profiles ──────────────────────────────────
-- Extends auth.users. One row per user regardless of role.
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        TEXT        NOT NULL CHECK (role IN ('marketer', 'hiring_manager')),
  full_name   TEXT,
  email       TEXT,
  city        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Marketer profiles ─────────────────────────
CREATE TABLE IF NOT EXISTS public.marketer_profiles (
  id                   UUID    PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  current_role         TEXT,
  years_of_experience  INTEGER,                   -- 1–7 index matching YOE_LABELS
  primary_specialism   TEXT,
  secondary_specialism TEXT,
  linkedin_url         TEXT,
  bio                  TEXT,
  seniority_score      INTEGER DEFAULT 0,         -- filled by AI pipeline
  is_visible           BOOLEAN NOT NULL DEFAULT TRUE
);

-- ── Hiring manager profiles ───────────────────
CREATE TABLE IF NOT EXISTS public.hiring_manager_profiles (
  id           UUID     PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_name TEXT,
  company_role TEXT,
  hiring_for   TEXT[]   DEFAULT '{}'
);

-- ── Shortlists ────────────────────────────────
CREATE TABLE IF NOT EXISTS public.shortlists (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  hiring_manager_id UUID      NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  marketer_id     UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  brief_label     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (hiring_manager_id, marketer_id)
);

-- ── Screening batches (for AI pipeline) ───────
CREATE TABLE IF NOT EXISTS public.screening_batches (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  status       TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','done','failed')),
  total        INTEGER     DEFAULT 0,
  processed    INTEGER     DEFAULT 0,
  errors       INTEGER     DEFAULT 0,
  started_at   TIMESTAMPTZ,
  finished_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── updated_at trigger ────────────────────────
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ── Row Level Security ────────────────────────

ALTER TABLE public.profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketer_profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hiring_manager_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shortlists            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screening_batches     ENABLE ROW LEVEL SECURITY;

-- profiles: own row access
CREATE POLICY "profiles: own read"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles: own insert"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles: own update"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- profiles: hiring managers can see marketer profiles
CREATE POLICY "profiles: HM reads marketers"
  ON public.profiles FOR SELECT
  USING (
    role = 'marketer'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'hiring_manager'
    )
  );

-- marketer_profiles: own full access
CREATE POLICY "marketer_profiles: own"
  ON public.marketer_profiles FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- marketer_profiles: HM read-only, visible profiles only
CREATE POLICY "marketer_profiles: HM reads"
  ON public.marketer_profiles FOR SELECT
  USING (
    is_visible = TRUE
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'hiring_manager'
    )
  );

-- hiring_manager_profiles: own full access
CREATE POLICY "hm_profiles: own"
  ON public.hiring_manager_profiles FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- shortlists: hiring manager manages their own
CREATE POLICY "shortlists: HM manages own"
  ON public.shortlists FOR ALL
  USING (auth.uid() = hiring_manager_id)
  WITH CHECK (auth.uid() = hiring_manager_id);

-- screening_batches: read-only for authenticated users (admin control via service key)
CREATE POLICY "batches: auth read"
  ON public.screening_batches FOR SELECT
  USING (auth.role() = 'authenticated');

-- ── Indexes ───────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_profiles_role          ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_marketer_specialism    ON public.marketer_profiles(primary_specialism);
CREATE INDEX IF NOT EXISTS idx_marketer_score         ON public.marketer_profiles(seniority_score DESC);
CREATE INDEX IF NOT EXISTS idx_marketer_visible       ON public.marketer_profiles(is_visible);
CREATE INDEX IF NOT EXISTS idx_shortlists_hm          ON public.shortlists(hiring_manager_id);
