/*
  # Add Property Sites Table

  1. New Tables
    - `property_sites` - Web pages for property listings
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key to projects)
      - `user_id` (uuid, foreign key to auth.users)
      - `site_title` (text) - Main heading for the property site
      - `site_description` (text) - Detailed property description
      - `property_features` (text array) - List of property features/amenities
      - `contact_email` (text) - Contact email for inquiries
      - `contact_phone` (text) - Contact phone number
      - `is_published` (boolean) - Whether the site is live
      - `slug` (text, unique) - URL-friendly identifier
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `property_sites` table
    - Add policies for authenticated users to manage their own sites
    - Public read access for published sites

  3. Important Notes
    - Each project can have one property site
    - Slugs must be unique across all sites
    - Only published sites are visible to the public
*/

CREATE TABLE IF NOT EXISTS property_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  site_title text NOT NULL DEFAULT '',
  site_description text NOT NULL DEFAULT '',
  property_features text[] DEFAULT ARRAY[]::text[],
  contact_email text DEFAULT '',
  contact_phone text DEFAULT '',
  is_published boolean DEFAULT false,
  slug text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE property_sites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own property sites"
  ON property_sites FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own property sites"
  ON property_sites FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own property sites"
  ON property_sites FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own property sites"
  ON property_sites FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Public can view published sites"
  ON property_sites FOR SELECT
  TO anon
  USING (is_published = true);

CREATE INDEX IF NOT EXISTS idx_property_sites_user_id ON property_sites(user_id);
CREATE INDEX IF NOT EXISTS idx_property_sites_project_id ON property_sites(project_id);
CREATE INDEX IF NOT EXISTS idx_property_sites_slug ON property_sites(slug);
CREATE INDEX IF NOT EXISTS idx_property_sites_published ON property_sites(is_published);

CREATE OR REPLACE FUNCTION update_property_sites_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS property_sites_updated_at ON property_sites;
CREATE TRIGGER property_sites_updated_at
  BEFORE UPDATE ON property_sites
  FOR EACH ROW
  EXECUTE FUNCTION update_property_sites_updated_at();
