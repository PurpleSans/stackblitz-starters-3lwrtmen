/*
# Create images table (multi-user, owner-scoped)

1. New Tables
- `images`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users)
  - `prompt` (text, not null — the text prompt used to generate the image)
  - `url` (text, not null — the URL of the generated image)
  - `created_at` (timestamptz, defaults to now)
2. Security
- Enable RLS on `images`.
- Owner-scoped CRUD: each authenticated user can only access rows they own.
3. Notes
- The `DEFAULT auth.uid()` on `user_id` allows frontend inserts that omit `user_id` to succeed.
- Email confirmation is OFF so sign-up immediately yields a session.
*/

CREATE TABLE IF NOT EXISTS images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt text NOT NULL,
  url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_images" ON images;
CREATE POLICY "select_own_images" ON images FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_images" ON images;
CREATE POLICY "insert_own_images" ON images FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_images" ON images;
CREATE POLICY "update_own_images" ON images FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_images" ON images;
CREATE POLICY "delete_own_images" ON images FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
