/*
  # Add Subscription System
  
  This migration creates a comprehensive subscription management system with three tiers:
  - FREE: Limited features for individual users
  - PRO: Advanced features for professionals
  - ENTERPRISE: Full features for businesses
  
  ## New Tables
  
  ### subscriptions
  Stores user subscription information
  - `id` (uuid, primary key) - Unique subscription identifier
  - `user_id` (uuid, foreign key) - References user_profiles
  - `plan_type` (text) - Subscription tier (free, pro, enterprise)
  - `status` (text) - Subscription status (active, cancelled, expired)
  - `current_period_start` (timestamptz) - Current billing period start
  - `current_period_end` (timestamptz) - Current billing period end
  - `stripe_subscription_id` (text) - Stripe subscription ID for tracking
  - `stripe_customer_id` (text) - Stripe customer ID
  - `created_at` (timestamptz) - Subscription creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### subscription_usage
  Tracks usage limits for free tier
  - `id` (uuid, primary key) - Unique usage record identifier
  - `user_id` (uuid, foreign key) - References user_profiles
  - `projects_count` (integer) - Number of projects created
  - `storage_used_mb` (integer) - Storage space used in MB
  - `period_start` (timestamptz) - Current usage period start
  - `period_end` (timestamptz) - Current usage period end
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Feature Limits by Tier
  
  ### FREE
  - Max 3 projects
  - 100 MB storage
  - Basic features only
  - Community support
  
  ### PRO
  - Unlimited projects
  - 50 GB storage
  - All advanced features
  - Priority support
  - Analytics & reports
  
  ### ENTERPRISE
  - Unlimited everything
  - Custom integrations
  - Dedicated support 24/7
  - Custom training
  - API access
  
  ## Security
  - Enable RLS on all tables
  - Users can only view/update their own subscription data
  - Admins can view all subscriptions
*/

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  plan_type text NOT NULL DEFAULT 'free' CHECK (plan_type IN ('free', 'pro', 'enterprise')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'trialing')),
  current_period_start timestamptz DEFAULT now(),
  current_period_end timestamptz,
  stripe_subscription_id text,
  stripe_customer_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Create subscription_usage table
CREATE TABLE IF NOT EXISTS subscription_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  projects_count integer DEFAULT 0,
  storage_used_mb integer DEFAULT 0,
  period_start timestamptz DEFAULT now(),
  period_end timestamptz DEFAULT now() + interval '1 month',
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscription_usage_user_id ON subscription_usage(user_id);

-- Enable RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_usage ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscriptions
CREATE POLICY "Users can view own subscription"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Users can update own subscription"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin(auth.uid()))
  WITH CHECK (user_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Service can insert subscriptions"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for subscription_usage
CREATE POLICY "Users can view own usage"
  ON subscription_usage FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Users can update own usage"
  ON subscription_usage FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin(auth.uid()))
  WITH CHECK (user_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Service can insert usage"
  ON subscription_usage FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Function to create default free subscription for new users
CREATE OR REPLACE FUNCTION public.create_default_subscription()
RETURNS trigger AS $$
BEGIN
  -- Create free subscription
  INSERT INTO public.subscriptions (user_id, plan_type, status, current_period_start, current_period_end)
  VALUES (
    new.id,
    'free',
    'active',
    now(),
    now() + interval '100 years' -- Free tier never expires
  );
  
  -- Create usage tracking
  INSERT INTO public.subscription_usage (user_id, projects_count, storage_used_mb, period_start, period_end)
  VALUES (
    new.id,
    0,
    0,
    now(),
    now() + interval '1 month'
  );
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create subscription on user profile creation
DROP TRIGGER IF EXISTS on_user_profile_created_subscription ON user_profiles;
CREATE TRIGGER on_user_profile_created_subscription
  AFTER INSERT ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.create_default_subscription();

-- Function to check if user can create project (respects free tier limits)
CREATE OR REPLACE FUNCTION public.can_create_project(user_id uuid)
RETURNS boolean AS $$
DECLARE
  user_plan text;
  project_count integer;
BEGIN
  -- Get user's plan
  SELECT plan_type INTO user_plan
  FROM subscriptions
  WHERE subscriptions.user_id = can_create_project.user_id AND status = 'active';
  
  -- If no subscription found or not free tier, allow
  IF user_plan IS NULL OR user_plan != 'free' THEN
    RETURN true;
  END IF;
  
  -- Check project count for free tier
  SELECT projects_count INTO project_count
  FROM subscription_usage
  WHERE subscription_usage.user_id = can_create_project.user_id;
  
  -- Free tier limited to 3 projects
  RETURN COALESCE(project_count, 0) < 3;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's subscription plan
CREATE OR REPLACE FUNCTION public.get_user_plan(user_id uuid)
RETURNS text AS $$
DECLARE
  user_plan text;
BEGIN
  SELECT plan_type INTO user_plan
  FROM subscriptions
  WHERE subscriptions.user_id = get_user_plan.user_id AND status = 'active'
  LIMIT 1;
  
  RETURN COALESCE(user_plan, 'free');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create subscriptions for existing users
INSERT INTO subscriptions (user_id, plan_type, status, current_period_start, current_period_end)
SELECT 
  id,
  'free',
  'active',
  now(),
  now() + interval '100 years'
FROM user_profiles
WHERE NOT EXISTS (
  SELECT 1 FROM subscriptions WHERE subscriptions.user_id = user_profiles.id
);

-- Create usage tracking for existing users
INSERT INTO subscription_usage (user_id, projects_count, storage_used_mb, period_start, period_end)
SELECT 
  id,
  0,
  0,
  now(),
  now() + interval '1 month'
FROM user_profiles
WHERE NOT EXISTS (
  SELECT 1 FROM subscription_usage WHERE subscription_usage.user_id = user_profiles.id
);