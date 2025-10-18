/*
  # Auto-assign first user as admin
  
  1. Changes
    - Creates a trigger function that automatically assigns 'admin' role to the first user
    - After the first admin is created, new users get 'user' role by default
  
  2. Security
    - Ensures at least one admin exists in the system
    - Subsequent users must be promoted by existing admins
*/

-- Function to auto-assign admin role to first user
CREATE OR REPLACE FUNCTION auto_assign_first_admin()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if this is the first user
  IF (SELECT COUNT(*) FROM user_profiles) = 0 THEN
    NEW.role := 'admin';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on user_profiles insert
DROP TRIGGER IF EXISTS assign_first_admin_trigger ON user_profiles;
CREATE TRIGGER assign_first_admin_trigger
  BEFORE INSERT ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_first_admin();
