import { useState } from 'react';
import { CreditCard, DollarSign, Check, AlertCircle, Zap, Crown, Star } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

interface PaymentViewProps {
  projectId: string;
}

type PaymentType = 'one-time' | 'monthly' | 'yearly';

interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval?: 'month' | 'year';
  features: string[];
  icon: typeof Zap;
  color: string;
  popular?: boolean;
}

const pricingPlans: PricingPlan[] = [
  {
    id: 'basic',
    name: 'Paiement Unique',
    description: 'Paiement flexible pour vos besoins',
    price: 0,
    features: [
      'Montant personnalisé',
      'Paiement sécurisé',
      'Confirmation instantanée',
      'Historique des paiements'
    ],
    icon: DollarSign,
    color: 'blue'
  },
  {
    id: 'pro',
    name: 'Pro Mensuel',
    description: 'Pour les professionnels actifs',
    price: 49,
    interval: 'month',
    features: [
      'Projets illimités',
      'Stockage 50 GB',
      'Support prioritaire',
      'Rapports avancés',
      'Collaboration équipe'
    ],
    icon: Zap,
    color: 'green',
    popular: true
  },
  {
    id: 'enterprise',
    name: 'Entreprise Annuel',
    description: 'Solution complète pour entreprises',
    price: 490,
    interval: 'year',
    features: [
      'Tous les avantages Pro',
      'Stockage illimité',
      'Support dédié 24/7',
      'Formations personnalisées',
      'API personnalisée',
      '2 mois offerts'
    ],
    icon: Crown,
    color: 'purple'
  }
];

export default function PaymentView({ projectId }: PaymentViewProps) {
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handlePayment = async (plan?: PricingPlan) => {
    setLoading(true);
    setMessage(null);

    try {
      let amountNum: number;
      let paymentDescription: string;

      if (plan) {
        amountNum = plan.price;
        paymentDescription = `${plan.name} - ${plan.description}`;
      } else {
        amountNum = parseFloat(customAmount);
        if (isNaN(amountNum) || amountNum <= 0) {
          throw new Error('Montant invalide');
        }
        paymentDescription = description || `Paiement pour projet ${projectId}`;
      }

      const stripe = await stripePromise;
      if (!stripe) {
        throw new Error('Stripe n\'a pas pu être chargé');
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-payment-intent`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountNum,
            currency: 'usd',
            description: paymentDescription,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la création du paiement');
      }

      const { clientSecret } = await response.json();

      const { error: stripeError } = await stripe.confirmPayment({
        clientSecret,
        confirmParams: {
          return_url: window.location.origin,
        },
        redirect: 'if_required',
      });

      if (stripeError) {
        throw new Error(stripeError.message);
      }

      setMessage({ type: 'success', text: 'Paiement effectué avec succès!' });
      setCustomAmount('');
      setDescription('');
      setSelectedPlan(null);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Erreur inconnue',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Choisissez votre formule</h1>
        <p className="text-lg text-slate-600">Plans flexibles adaptés à vos besoins de gestion immobilière</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8 max-w-4xl mx-auto">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Mode Test Stripe</p>
            <p>Utilisez la carte de test: <code className="bg-blue-100 px-2 py-0.5 rounded">4242 4242 4242 4242</code></p>
            <p className="text-xs mt-1">Date d'expiration: n'importe quelle date future | CVC: n'importe quel 3 chiffres</p>
          </div>
        </div>
      </div>

      {message && (
        <div
          className={`mb-8 p-4 rounded-lg flex items-start gap-3 max-w-4xl mx-auto ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200'
              : 'bg-red-50 border border-red-200'
          }`}
        >
          {message.type === 'success' ? (
            <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          )}
          <p className={`text-sm ${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
            {message.text}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {pricingPlans.map((plan) => {
          const Icon = plan.icon;
          const colorClasses = {
            blue: 'bg-blue-100 text-blue-600 border-blue-200 hover:border-blue-400',
            green: 'bg-green-100 text-green-600 border-green-200 hover:border-green-400',
            purple: 'bg-purple-100 text-purple-600 border-purple-200 hover:border-purple-400'
          };
          const buttonClasses = {
            blue: 'bg-blue-600 hover:bg-blue-700',
            green: 'bg-green-600 hover:bg-green-700',
            purple: 'bg-purple-600 hover:bg-purple-700'
          };

          return (
            <div
              key={plan.id}
              className={`bg-white rounded-2xl shadow-lg border-2 p-8 relative transition-all hover:shadow-xl ${
                plan.popular ? 'ring-2 ring-green-500 scale-105' : 'border-slate-200'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                  <Star className="w-4 h-4" /> Populaire
                </div>
              )}

              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 ${colorClasses[plan.color as keyof typeof colorClasses].split(' ')[0]} ${colorClasses[plan.color as keyof typeof colorClasses].split(' ')[1]}`}>
                <Icon className="w-7 h-7" />
              </div>

              <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h3>
              <p className="text-slate-600 mb-6">{plan.description}</p>

              <div className="mb-6">
                {plan.id === 'basic' ? (
                  <div className="text-3xl font-bold text-slate-900">Flexible</div>
                ) : (
                  <>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-slate-900">${plan.price}</span>
                      <span className="text-slate-600">/{plan.interval === 'month' ? 'mois' : 'an'}</span>
                    </div>
                    {plan.interval === 'year' && (
                      <p className="text-sm text-green-600 font-medium mt-1">Économisez $98/an</p>
                    )}
                  </>
                )}
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => {
                  if (plan.id === 'basic') {
                    setSelectedPlan(plan);
                  } else {
                    handlePayment(plan);
                  }
                }}
                disabled={loading}
                className={`w-full py-3 text-white rounded-lg font-semibold transition-all disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                  buttonClasses[plan.color as keyof typeof buttonClasses]
                }`}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    {plan.id === 'basic' ? 'Personnaliser' : 'Choisir ce plan'}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {selectedPlan?.id === 'basic' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Paiement Personnalisé</h2>
              <p className="text-sm text-slate-600">Entrez le montant souhaité</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label htmlFor="customAmount" className="block text-sm font-medium text-slate-700 mb-2">
                Montant (USD)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  id="customAmount"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="100.00"
                  step="0.01"
                  min="0.50"
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-2">
                Description (optionnel)
              </label>
              <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Paiement pour travaux de rénovation"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedPlan(null)}
                className="flex-1 py-3 border-2 border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => handlePayment()}
                disabled={loading || !customAmount}
                className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Traitement...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    Payer maintenant
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="text-center mt-12 pt-8 border-t border-slate-200">
        <p className="text-sm text-slate-500">
          🔒 Paiements sécurisés par Stripe • Vos informations sont protégées
        </p>
      </div>
    </div>
  );
}
