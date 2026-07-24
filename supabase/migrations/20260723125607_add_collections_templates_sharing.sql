/*
# Add Collections, Prompt Templates, and Sharing

## Purpose
Adds three new features to Zen Studio:
1. **Collections** — named albums users can organize their saved images into.
2. **Prompt Templates** — reusable prompt/tag configurations users can save and reload.
3. **Sharing** — ability to make individual images publicly viewable via a share link.

## New Tables

### collections
- `id` (uuid, PK)
- `user_id` (uuid, FK to auth.users, defaults to auth.uid())
- `name` (text, not null) — the collection/album name
- `description` (text, nullable) — optional description
- `cover_image_url` (text, nullable) — URL of a cover image for the collection
- `created_at` (timestamptz, defaults to now())

### collection_items
- `id` (uuid, PK)
- `collection_id` (uuid, FK to collections, cascade delete)
- `generation_id` (uuid, FK to generations, cascade delete)
- `added_at` (timestamptz, defaults to now())
- Unique constraint on (collection_id, generation_id) to prevent duplicates

### prompt_templates
- `id` (uuid, PK)
- `user_id` (uuid, FK to auth.users, defaults to auth.uid())
- `name` (text, not null) — template name
- `prompt_text` (text, not null) — the composed prompt
- `negative_prompt` (text, nullable)
- `preset` (text, nullable) — the style preset used
- `tags_json` (jsonb, nullable) — the tag configuration as JSON
- `created_at` (timestamptz, defaults to now())

## Modified Tables

### generations
- Added `share_id` (text, nullable, unique) — when set, this image is publicly viewable at /pages/shared.html?share=<share_id>
- Added `shared_at` (timestamptz, nullable) — when the share link was created

## Security

### collections
- RLS enabled, owner-scoped CRUD (auth.uid() = user_id)

### collection_items
- RLS enabled, scoped through parent collection ownership:
  - SELECT/INSERT/UPDATE/DELETE only if the parent collection belongs to auth.uid()
  - Also allows SELECT if the linked generation belongs to auth.uid() (so users see items in their own collections)

### prompt_templates
- RLS enabled, owner-scoped CRUD (auth.uid() = user_id)

### generations (share columns)
- Existing policies remain; new columns are covered by existing UPDATE policy since it checks auth.uid() = user_id on the row
- No new policy needed — the share_id is just a nullable text column the owner can set/unset

## Important Notes
1. All owner columns default to auth.uid() so inserts from the frontend work without passing user_id.
2. collection_items uses EXISTS subquery to check parent ownership rather than a direct user_id column.
3. share_id is a random unique string generated client-side when sharing is enabled.
4. No data is lost — all new columns are nullable and existing rows are unaffected.
*/