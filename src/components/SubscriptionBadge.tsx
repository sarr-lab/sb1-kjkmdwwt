import { Crown, Zap, User } from 'lucide-react';
import { useSubscription } from '../hooks/useSubscription';

export default function SubscriptionBadge() {
  const { subscription, loading } = useSubscription();

  if (loading) return null;

  const planType = subscription?.plan_type || 'free';

  const badges = {
    free: {
      icon: User,
      label: 'Gratuit',
      className: 'bg-slate-100 text-slate-700 border-slate-300',
    },
    pro: {
      icon: Zap,
      label: 'Pro',
      className: 'bg-green-100 text-green-700 border-green-300',
    },
    enterprise: {
      icon: Crown,
      label: 'Enterprise',
      className: 'bg-slate-800 text-yellow-400 border-slate-700',
    },
  };

  const badge = badges[planType];
  const Icon = badge.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.className}`}>
      <Icon className="w-3.5 h-3.5" />
      {badge.label}
    </div>
  );
}
