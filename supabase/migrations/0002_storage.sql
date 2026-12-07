-- Secret Santa: private photo bucket
-- Run this second in the Supabase SQL editor.
--
-- The bucket is private: no storage policies are created for anon or
-- authenticated, so only server code holding the service role key can read or
-- write objects. Photos are served through short-lived signed URLs.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'participant-photos',
  'participant-photos',
  false,
  2097152, -- 2 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
