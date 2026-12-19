-- The app stores getPublicUrl() links, which Supabase answers only for public buckets.
-- Object paths are random ids under the owner's folder; the per-user write policies stay.
UPDATE storage.buckets
SET public = true
WHERE id IN ('clothing-photos', 'outfit-photos', 'lookbook-composites');
