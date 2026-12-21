-- ============================================================
-- Construction Updates gallery (photos synced from Penguin OS)
-- ADDITIVE ONLY: two new tables. The existing construction_updates table
-- (admin-uploaded slideshow images on project pages) is not touched.
-- Idempotent - safe to re-run in the Supabase SQL Editor.
--
-- Both tables have RLS enabled with NO policy for anon/authenticated users.
-- Only the server (service-role key) reads or writes them, so internal keys
-- such as venture_key can never be read with the public anon key. Visitors
-- get photos through /api/construction-gallery, which returns public fields only.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.construction_gallery_projects (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  venture_key TEXT NOT NULL UNIQUE,      -- Penguin OS venture id (internal, never sent to visitors)
  slug        TEXT NOT NULL UNIQUE,      -- stable public URL: /construction-updates/<slug>
  name        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.construction_gallery_photos (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  external_id UUID   NOT NULL UNIQUE,    -- Penguin OS photo id: the same photo can never be stored twice
  project_id  BIGINT NOT NULL REFERENCES public.construction_gallery_projects(id) ON DELETE CASCADE,
  category    TEXT   NOT NULL DEFAULT '',
  caption     TEXT   NOT NULL DEFAULT '',
  taken_at    TIMESTAMPTZ NOT NULL,
  image_url   TEXT   NOT NULL,
  thumb_url   TEXT   NOT NULL,
  image_path  TEXT   NOT NULL,
  thumb_path  TEXT   NOT NULL,
  is_visible  BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cg_photos_project_taken
  ON public.construction_gallery_photos (project_id, taken_at DESC)
  WHERE is_visible;

ALTER TABLE public.construction_gallery_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.construction_gallery_photos   ENABLE ROW LEVEL SECURITY;
