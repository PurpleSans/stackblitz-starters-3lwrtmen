/*
# Add public sharing to prompt templates

1. Modified Tables
- `prompt_templates`: added `is_public` (boolean, default false) — when true, the template
  is visible in the community Templates Gallery for all authenticated users.

2. Security
- New SELECT policy allowing authenticated users to read any template where is_public = true.
- Existing owner-scoped policies remain unchanged for private templates.
- New UPDATE policy allowing the owner to toggle is_public on their own templates
  (the existing update_own_templates policy already covers this, but we add an explicit
  note that is_public is covered by it).

3. Indexes
- Index on is_public WHERE is_public = true for fast community gallery queries.
*/

ALTER TABLE prompt_templates
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false;

-- Allow any authenticated user to read public templates
DROP POLICY IF EXISTS "select_public_templates" ON prompt_templates;
CREATE POLICY "select_public_templates" ON prompt_templates FOR SELECT
  TO authenticated USING (is_public = true);

-- Index for fast public template lookups
CREATE INDEX IF NOT EXISTS idx_prompt_templates_public
  ON prompt_templates(created_at DESC) WHERE is_public = true;
