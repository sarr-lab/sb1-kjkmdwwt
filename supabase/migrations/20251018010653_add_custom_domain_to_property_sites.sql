/*
  # Add Custom Domain Support to Property Sites

  1. Changes to Tables
    - `property_sites`
      - Add `custom_domain` (text, nullable) - User's custom domain (e.g., www.myhouse.com)
      - Add `domain_verified` (boolean) - Whether the domain DNS is properly configured
      - Add `domain_verified_at` (timestamp, nullable) - When the domain was last verified

  2. Important Notes
    - Custom domains are optional - sites work with slugs by default
    - Domain verification is needed before a custom domain becomes active
    - Only one site can use a specific custom domain
    - Custom domains must be unique across all property sites
    - Domains are case-insensitive and stored in lowercase
*/

-- Add custom domain fields to property_sites table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'custom_domain'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN custom_domain text DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'domain_verified'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN domain_verified boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'property_sites' AND column_name = 'domain_verified_at'
  ) THEN
    ALTER TABLE property_sites ADD COLUMN domain_verified_at timestamptz DEFAULT NULL;
  END IF;
END $$;

-- Add unique constraint on custom_domain (case-insensitive)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexname = 'idx_property_sites_custom_domain_unique'
  ) THEN
    CREATE UNIQUE INDEX idx_property_sites_custom_domain_unique
    ON property_sites (LOWER(custom_domain))
    WHERE custom_domain IS NOT NULL;
  END IF;
END $$;

-- Add index for faster domain lookups
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexname = 'idx_property_sites_custom_domain'
  ) THEN
    CREATE INDEX idx_property_sites_custom_domain
    ON property_sites (custom_domain)
    WHERE custom_domain IS NOT NULL;
  END IF;
END $$;

-- Add index for verified domains
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexname = 'idx_property_sites_domain_verified'
  ) THEN
    CREATE INDEX idx_property_sites_domain_verified
    ON property_sites (domain_verified)
    WHERE custom_domain IS NOT NULL;
  END IF;
END $$;
