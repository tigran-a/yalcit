-- Add optional audio_url column to questions table (played on presenter/projector screen)
alter table public.questions add column if not exists audio_url text;

-- Allow audio uploads in yalcit-media bucket alongside images (15MB limit)
update storage.buckets
set
  file_size_limit = 15728640,
  allowed_mime_types = array[
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav',
    'audio/ogg', 'audio/mp4', 'audio/aac', 'audio/webm'
  ]
where id = 'yalcit-media';
