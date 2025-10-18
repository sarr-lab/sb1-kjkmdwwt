/*
  # Add Property Site Advanced Features

  1. Schema Changes
    - Add `design_template` column to property_sites (default 'modern')
    - Add `theme_color` column for customization
    - Add `custom_css` column for advanced styling
    - Add `seo_title` and `seo_description` for SEO
    - Add `og_image_url` for social sharing
    - Add `enable_contact_form` boolean
    
  2. New Tables
    - `property_site_visits` - Track analytics for site visits
      - `id` (uuid, primary key)
      - `site_id` (uuid, foreign key to property_sites)
      - `visited_at` (timestamp)
      - `visitor_ip` (text)
      - `user_agent` (text)
      - `referrer` (text)
      
    - `property_contact_submissions` - Store contact form submissions
      - `id` (uuid, primary key)
      - `site_id` (uuid, foreign key to property_sites)
      - `name` (text)
      - `email` (text)
      - `phone` (text)
      - `message` (text)
      - `submitted_at` (timestamp)
      
  3. Security
    - Enable RLS on new tables
    - Add policies for site owners to view their analytics
    - Allow public to submit contact forms
    - Allow public (anon) to record visits
    
  4. Important Notes
    - Templates: 'modern', 'elegant', 'minimal', 'luxury'
    - Analytics help track site performance
    - Contact forms stored securely with RLS
*/

-- Add new columns to property_sites
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'design_template'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN design_template text DEFAULT 'modern';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'theme_color'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN theme_color text DEFAULT '#3b82f6';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'custom_css'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN custom_css text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'seo_title'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN seo_title text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'seo_description'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN seo_description text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'og_image_url'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN og_image_url text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'enable_contact_form'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN enable_contact_form boolean DEFAULT true;
  END IF;
END $$;

-- Create property_site_visits table
CREATE TABLE IF NOT EXISTS property_site_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES property_sites(id) ON DELETE CASCADE,
  visited_at timestamptz DEFAULT now(),
  visitor_ip text DEFAULT '',
  user_agent text DEFAULT '',
  referrer text DEFAULT ''
);

ALTER TABLE property_site_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Site owners can view their site visits"
  ON property_site_visits FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM property_sites
      WHERE property_sites.id = property_site_visits.site_id
      AND property_sites.user_id = auth.uid()
    )
  );

CREATE POLICY "Public can record visits"
  ON property_site_visits FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_property_site_visits_site_id ON property_site_visits(site_id);
CREATE INDEX IF NOT EXISTS idx_property_site_visits_visited_at ON property_site_visits(visited_at);

-- Create property_contact_submissions table
CREATE TABLE IF NOT EXISTS property_contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES property_sites(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text DEFAULT '',
  message text NOT NULL DEFAULT '',
  submitted_at timestamptz DEFAULT now()
);

ALTER TABLE property_contact_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Site owners can view their contact submissions"
  ON property_contact_submissions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM property_sites
      WHERE property_sites.id = property_contact_submissions.site_id
      AND property_sites.user_id = auth.uid()
    )
  );

CREATE POLICY "Public can submit contact forms"
  ON property_contact_submissions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_property_contact_submissions_site_id ON property_contact_submissions(site_id);
CREATE INDEX IF NOT EXISTS idx_property_contact_submissions_submitted_at ON property_contact_submissions(submitted_at);
