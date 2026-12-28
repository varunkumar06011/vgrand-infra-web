-- Flat photos: supervisors upload photos of each flat from a private link; the website shows
-- them on the project page, newest first. Run once in the Supabase SQL editor.
--
-- Photos are stored in the existing public storage bucket "projects" under flat-photos/...
-- (the same bucket the construction gallery uses), so no new bucket is needed.

CREATE TABLE IF NOT EXISTS public.flat_photos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_slug TEXT NOT NULL,        -- elite-homes, v-grand-tripura
    flat_no TEXT NOT NULL,             -- e.g. 302, upper case, no spaces
    area TEXT,                         -- Living room, Bedroom, Kitchen ...
    caption TEXT,
    image_path TEXT NOT NULL,          -- path inside the bucket, used to delete the file
    image_url TEXT NOT NULL,
    hidden BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Only the server (service role) reads and writes this table; there is no public policy.
ALTER TABLE public.flat_photos ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_flat_photos_project ON public.flat_photos (project_slug, hidden, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_flat_photos_flat ON public.flat_photos (project_slug, flat_no);

-- Also set on the server (Vercel): UPLOAD_TOKEN = a long random secret (16+ characters).
-- The supervisors' link is   https://vgrandgroup.com/upload/<UPLOAD_TOKEN>
-- To stop an old link working, change UPLOAD_TOKEN and share the new link.
