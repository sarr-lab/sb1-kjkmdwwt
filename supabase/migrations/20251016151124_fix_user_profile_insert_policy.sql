/*
  # Fix User Profile Creation Policy

  1. Changes
    - Add INSERT policy to allow user profile creation during signup
    - The trigger function runs with SECURITY DEFINER so it needs permission to insert
    
  2. Security
    - Policy allows inserting only for the authenticated user's own profile
*/

-- Add policy to allow user profile insertion
CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);
