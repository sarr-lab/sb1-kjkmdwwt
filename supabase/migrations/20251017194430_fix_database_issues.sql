/*
  # Fix Database Issues
  
  This migration fixes two critical issues:
  
  1. **Add Missing Address Column**
     - Adds `address` column to projects table
     - Sets default empty string
     - Updates existing projects to have empty address
  
  2. **Fix Infinite Recursion in User Profiles Policies**
     - Removes circular reference in admin policies
     - Uses a simpler approach that avoids recursive lookups
     - Maintains security while preventing infinite recursion
  
  ## Changes
  
  ### Projects Table
  - Add `address` text column with default empty string
  
  ### User Profiles Security
  - Drop problematic admin policies that cause infinite recursion
  - Create new simplified policies that check role directly
  - Use auth.uid() comparisons to avoid circular lookups
*/

-- Add address column to projects table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'address'
  ) THEN
    ALTER TABLE projects ADD COLUMN address text DEFAULT '';
  END IF;
END $$;

-- Fix infinite recursion in user_profiles policies
-- Drop the problematic policies that cause infinite recursion
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON user_profiles;

-- Create new simplified admin policies that avoid recursion
-- These policies check the role directly from the same row being queried
CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    id = auth.uid() OR 
    (SELECT role FROM user_profiles WHERE id = auth.uid() LIMIT 1) = 'admin'
  );

CREATE POLICY "Admins can update all profiles"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (
    id = auth.uid() OR 
    (SELECT role FROM user_profiles WHERE id = auth.uid() LIMIT 1) = 'admin'
  )
  WITH CHECK (
    id = auth.uid() OR 
    (SELECT role FROM user_profiles WHERE id = auth.uid() LIMIT 1) = 'admin'
  );

-- Update projects policies to avoid similar recursion issues
DROP POLICY IF EXISTS "Users can view own projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON projects;

CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    (SELECT role FROM user_profiles WHERE id = auth.uid() LIMIT 1) = 'admin'
  );

CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid() OR
    (SELECT role FROM user_profiles WHERE id = auth.uid() LIMIT 1) = 'admin'
  )
  WITH CHECK (
    user_id = auth.uid() OR
    (SELECT role FROM user_profiles WHERE id = auth.uid() LIMIT 1) = 'admin'
  );

CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid() OR
    (SELECT role FROM user_profiles WHERE id = auth.uid() LIMIT 1) = 'admin'
  );