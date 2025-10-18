import { X, Zap, Crown, Check, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
}

export default function UpgradeModal({ isOpen, onClose, reason }: UpgradeModalProps) {
  const [upgrading, setUpgrading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleUpgrade = async (plan: 'pro' | 'enterprise') => {
    setUpgrading(true);
    setError('');

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setError('Vous devez être connecté pour mettre à niveau votre plan');
        setUpgrading(false);
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-checkout-session`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ plan }),
        }
      );

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (err) {
      console.error('Upgrade error:', err);
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      setUpgrading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Passez à la vitesse supérieure</h2>
            {reason && (
              <p className="text-sm text-slate-600 mt-1">{reason}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="p-6 grid md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-6 border-2 border-slate-200">
            <div className="w-12 h-12 bg-slate-300 rounded-xl flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-slate-600" />
            </div>

            <h3 className="text-2xl font-bold text-slate-900 mb-2">Gratuit</h3>
            <p className="text-slate-600 mb-4 text-sm">Pour démarrer</p>

            <div className="mb-4">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-slate-900">0$</span>
                <span className="text-slate-600 text-sm">/mois</span>
              </div>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-slate-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm"><strong>3 projets maximum</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-slate-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm"><strong>100 MB de stockage</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-slate-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm">Fonctionnalités de base</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-slate-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm">Support communautaire</span>
              </li>
            </ul>

            <button
              onClick={onClose}
              className="w-full py-3 bg-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-300 transition-all"
            >
              Plan actuel
            </button>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-500 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
              POPULAIRE
            </div>

            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-white" />
            </div>

            <h3 className="text-2xl font-bold text-slate-900 mb-2">Pro</h3>
            <p className="text-slate-600 mb-4 text-sm">Pour les professionnels</p>

            <div className="mb-4">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-slate-900">49$</span>
                <span className="text-slate-600 text-sm">/mois</span>
              </div>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm"><strong>Projets illimités</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm"><strong>50 GB de stockage</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm">Analytics avancées</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm">Sites web propriétés</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm">Support prioritaire</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm">Collaboration équipe</span>
              </li>
            </ul>

            <button
              onClick={() => handleUpgrade('pro')}
              disabled={upgrading}
              className="w-full py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {upgrading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  Passer à Pro
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-6 border-2 border-amber-400 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-bold">
              COMPLET
            </div>

            <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center mb-4">
              <Crown className="w-6 h-6 text-white" />
            </div>

            <h3 className="text-2xl font-bold text-slate-900 mb-2">Enterprise</h3>
            <p className="text-slate-600 mb-4 text-sm">Solution complète</p>

            <div className="mb-4">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-slate-900">490$</span>
                <span className="text-slate-600 text-sm">/an</span>
              </div>
              <p className="text-xs text-green-600 font-medium mt-1">Économisez 98$ par an</p>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm"><strong>Tous les avantages Pro</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm"><strong>Stockage illimité</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm"><strong>Outils avancés</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm"><strong>Sites Web personnalisés</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm"><strong>Démo Web interactive</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm">Support dédié 24/7</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700 text-sm">Intégrations custom</span>
              </li>
            </ul>

            <button
              onClick={() => handleUpgrade('enterprise')}
              disabled={upgrading}
              className="w-full py-3 bg-amber-500 text-white rounded-xl font-semibold hover:bg-amber-600 transition-all disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {upgrading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  Passer à Enterprise
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="border-t border-slate-200 px-6 py-4 bg-slate-50">
          <div className="text-center">
            <p className="text-sm text-slate-600 mb-2">
              Paiements sécurisés • Annulation à tout moment • Garantie satisfait ou remboursé 30 jours
            </p>
            <button
              onClick={onClose}
              className="text-sm text-slate-500 hover:text-slate-700 underline"
            >
              Continuer avec le plan gratuit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
