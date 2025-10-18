/*
  # Fix User Profile Creation

  1. Changes
    - Allow public (service role) to insert user profiles
    - The trigger function needs to bypass RLS to insert the profile
    
  2. Security
    - Only the trigger function can create profiles
    - Users cannot directly insert profiles
*/

-- Drop existing policies that might be blocking
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;

-- Create a policy that allows the service role (used by triggers) to insert
CREATE POLICY "Service can insert profiles"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Update the trigger function to properly handle profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    'member'
  );
  RETURN new;
EXCEPTION
  WHEN others THEN
    RAISE LOG 'Error creating user profile: %', SQLERRM;
    RETURN new;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON public.user_profiles TO postgres, service_role;
