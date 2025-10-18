import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../components/AuthProvider';

export interface Subscription {
  id: string;
  user_id: string;
  plan_type: 'free' | 'pro' | 'enterprise';
  status: 'active' | 'cancelled' | 'expired' | 'trialing';
  current_period_start: string;
  current_period_end: string | null;
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
}

export interface SubscriptionUsage {
  id: string;
  user_id: string;
  projects_count: number;
  storage_used_mb: number;
  period_start: string;
  period_end: string;
}

export interface FeatureAccess {
  canCreateProject: boolean;
  maxProjects: number | null;
  maxStorageMB: number | null;
  hasAdvancedAnalytics: boolean;
  hasPropertySites: boolean;
  hasPrioritySupport: boolean;
  hasTeamCollaboration: boolean;
  hasCustomIntegrations: boolean;
  hasTools: boolean;
  hasWebApp: boolean;
  hasWebDemo: boolean;
  hasContractors: boolean;
  hasNotes: boolean;
  hasDocuments: boolean;
  hasPhotos: boolean;
  hasCashFlow: boolean;
  hasMessages: boolean;
  hasChecklists: boolean;
  hasAppointments: boolean;
  hasComparables: boolean;
  hasActivity: boolean;
  hasPayments: boolean;
}

export function useSubscription() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [usage, setUsage] = useState<SubscriptionUsage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadSubscription();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadSubscription = async () => {
    if (!user) return;

    try {
      const [subRes, usageRes] = await Promise.all([
        supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .single(),
        supabase
          .from('subscription_usage')
          .select('*')
          .eq('user_id', user.id)
          .single(),
      ]);

      if (subRes.data) setSubscription(subRes.data);
      if (usageRes.data) setUsage(usageRes.data);
    } catch (error) {
      console.error('Error loading subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFeatureAccess = (): FeatureAccess => {
    const planType = subscription?.plan_type || 'free';

    switch (planType) {
      case 'enterprise':
        return {
          canCreateProject: true,
          maxProjects: null,
          maxStorageMB: null,
          hasAdvancedAnalytics: true,
          hasPropertySites: true,
          hasPrioritySupport: true,
          hasTeamCollaboration: true,
          hasCustomIntegrations: true,
          hasTools: true,
          hasWebApp: true,
          hasWebDemo: true,
          hasContractors: true,
          hasNotes: true,
          hasDocuments: true,
          hasPhotos: true,
          hasCashFlow: true,
          hasMessages: true,
          hasChecklists: true,
          hasAppointments: true,
          hasComparables: true,
          hasActivity: true,
          hasPayments: true,
        };
      case 'pro':
        return {
          canCreateProject: true,
          maxProjects: null,
          maxStorageMB: 50 * 1024,
          hasAdvancedAnalytics: true,
          hasPropertySites: true,
          hasPrioritySupport: true,
          hasTeamCollaboration: true,
          hasCustomIntegrations: false,
          hasTools: false,
          hasWebApp: false,
          hasWebDemo: false,
          hasContractors: true,
          hasNotes: true,
          hasDocuments: true,
          hasPhotos: true,
          hasCashFlow: true,
          hasMessages: true,
          hasChecklists: true,
          hasAppointments: true,
          hasComparables: true,
          hasActivity: true,
          hasPayments: true,
        };
      case 'free':
      default:
        const projectsCount = usage?.projects_count || 0;
        return {
          canCreateProject: projectsCount < 3,
          maxProjects: 3,
          maxStorageMB: 100,
          hasAdvancedAnalytics: false,
          hasPropertySites: false,
          hasPrioritySupport: false,
          hasTeamCollaboration: false,
          hasCustomIntegrations: false,
          hasTools: false,
          hasWebApp: false,
          hasWebDemo: false,
          hasContractors: false,
          hasNotes: false,
          hasDocuments: false,
          hasPhotos: false,
          hasCashFlow: false,
          hasMessages: false,
          hasChecklists: false,
          hasAppointments: false,
          hasComparables: false,
          hasActivity: false,
          hasPayments: false,
        };
    }
  };

  const incrementProjectCount = async () => {
    if (!user || !usage) return;

    const { error } = await supabase
      .from('subscription_usage')
      .update({ projects_count: usage.projects_count + 1 })
      .eq('user_id', user.id);

    if (!error) {
      setUsage({ ...usage, projects_count: usage.projects_count + 1 });
    }
  };

  const upgradeToPro = async () => {
    if (!user) return { success: false, error: 'User not authenticated' };

    try {
      const { error } = await supabase
        .from('subscriptions')
        .update({
          plan_type: 'pro',
          status: 'active',
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) throw error;

      await loadSubscription();
      return { success: true };
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      return { success: false, error: 'Failed to upgrade subscription' };
    }
  };

  const upgradeToEnterprise = async () => {
    if (!user) return { success: false, error: 'User not authenticated' };

    try {
      const { error } = await supabase
        .from('subscriptions')
        .update({
          plan_type: 'enterprise',
          status: 'active',
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) throw error;

      await loadSubscription();
      return { success: true };
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      return { success: false, error: 'Failed to upgrade subscription' };
    }
  };

  return {
    subscription,
    usage,
    loading,
    featureAccess: getFeatureAccess(),
    incrementProjectCount,
    upgradeToPro,
    upgradeToEnterprise,
    refreshSubscription: loadSubscription,
  };
}
