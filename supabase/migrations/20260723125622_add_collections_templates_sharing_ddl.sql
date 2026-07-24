/*
# Add Collections, Prompt Templates, and Sharing — DDL

## New Tables
- collections: named albums for organizing saved images
- collection_items: join table linking images to collections
- prompt_templates: reusable prompt + tag configurations

## Modified Tables
- generations: added share_id and shared_at columns for public sharing

## Security
- RLS on all new tables, owner-scoped via auth.uid()
- collection_items scoped through parent collection ownership
*/

-- 1. Add sharing columns to generations
ALTER TABLE generations
  ADD COLUMN IF NOT EXISTS share_id text UNIQUE,
  ADD COLUMN IF NOT EXISTS shared_at timestamptz;

-- 2. Create collections table
CREATE TABLE IF NOT EXISTS collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  cover_image_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE collections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_collections" ON collections;
CREATE POLICY "select_own_collections" ON collections FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_collections" ON collections;
CREATE POLICY "insert_own_collections" ON collections FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_collections" ON collections;
CREATE POLICY "update_own_collections" ON collections FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_collections" ON collections;
CREATE POLICY "delete_own_collections" ON collections FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- 3. Create collection_items join table
CREATE TABLE IF NOT EXISTS collection_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  generation_id uuid NOT NULL REFERENCES generations(id) ON DELETE CASCADE,
  added_at timestamptz DEFAULT now(),
  UNIQUE (collection_id, generation_id)
);

ALTER TABLE collection_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_collection_items" ON collection_items;
CREATE POLICY "select_own_collection_items" ON collection_items FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM collections WHERE collections.id = collection_items.collection_id AND collections.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_collection_items" ON collection_items;
CREATE POLICY "insert_own_collection_items" ON collection_items FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM collections WHERE collections.id = collection_items.collection_id AND collections.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_collection_items" ON collection_items;
CREATE POLICY "delete_own_collection_items" ON collection_items FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM collections WHERE collections.id = collection_items.collection_id AND collections.user_id = auth.uid())
  );

-- 4. Create prompt_templates table
CREATE TABLE IF NOT EXISTS prompt_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  prompt_text text NOT NULL,
  negative_prompt text,
  preset text,
  tags_json jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE prompt_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_templates" ON prompt_templates;
CREATE POLICY "select_own_templates" ON prompt_templates FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_templates" ON prompt_templates;
CREATE POLICY "insert_own_templates" ON prompt_templates FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_templates" ON prompt_templates;
CREATE POLICY "update_own_templates" ON prompt_templates FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_templates" ON prompt_templates;
CREATE POLICY "delete_own_templates" ON prompt_templates FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- 5. Add public read policy for shared generations (anon can read shared images)
-- We need a separate policy that allows anon to SELECT a generation if it has a share_id
DROP POLICY IF EXISTS "anon_read_shared_generations" ON generations;
CREATE POLICY "anon_read_shared_generations" ON generations FOR SELECT
  TO anon, authenticated USING (share_id IS NOT NULL);

-- 6. Add index on share_id for fast public lookups
CREATE INDEX IF NOT EXISTS idx_generations_share_id ON generations(share_id) WHERE share_id IS NOT NULL;

-- 7. Add index on collections user_id
CREATE INDEX IF NOT EXISTS idx_collections_user_id ON collections(user_id);

-- 8. Add index on prompt_templates user_id
CREATE INDEX IF NOT EXISTS idx_prompt_templates_user_id ON prompt_templates(user_id);