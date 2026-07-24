/*
# Create generations table for cloud image storage

1. New Tables
- `generations`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to authenticated user, references auth.users)
  - `image_url` (text, not null) - URL of the generated image
  - `prompt` (text) - the prompt used to generate the image
  - `negative_prompt` (text) - negative prompt if provided
  - `preset` (text) - style preset used (anime, realism, cyberpunk, etc.)
  - `width` (int) - image width
  - `height` (int) - image height
  - `seed` (bigint) - seed used for generation
  - `is_favorite` (boolean, default false) - whether user starred this image
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `generations`.
- Owner-scoped CRUD: each authenticated user can only access rows they own.
- SELECT, INSERT, UPDATE, DELETE policies scoped to auth.uid() = user_id.

3. Indexes
- Index on user_id for fast per-user queries.
- Index on created_at desc for recent-first ordering.
*/

CREATE TABLE IF NOT EXISTS generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  prompt text,
  negative_prompt text,
  preset text,
  width int DEFAULT 512,
  height int DEFAULT 512,
  seed bigint,
  is_favorite boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_generations" ON generations;
CREATE POLICY "select_own_generations" ON generations FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_generations" ON generations;
CREATE POLICY "insert_own_generations" ON generations FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_generations" ON generations;
CREATE POLICY "update_own_generations" ON generations FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_generations" ON generations;
CREATE POLICY "delete_own_generations" ON generations FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_generations_user_id ON generations(user_id);
CREATE INDEX IF NOT EXISTS idx_generations_created_at ON generations(created_at DESC);
