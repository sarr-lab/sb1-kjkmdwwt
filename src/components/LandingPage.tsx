import { Home, BarChart3, DollarSign, Users, Camera, FileText, TrendingUp, Globe, CheckCircle, ArrowRight, Smartphone, Zap, Shield } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <nav className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Home className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">FlipManager</span>
            </div>
            <button
              onClick={onGetStarted}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Commencer
            </button>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-blue-600/10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Application de gestion immobilière professionnelle
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold text-slate-900 mb-6 leading-tight">
              Gérez vos projets de
              <span className="bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent"> flipping immobilier</span>
            </h1>
            <p className="text-xl text-slate-600 mb-10 leading-relaxed">
              Une solution complète pour suivre vos budgets, travaux, entrepreneurs et maximiser vos profits.
              Disponible sur mobile et desktop.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={onGetStarted}
                className="group px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-semibold text-lg shadow-xl hover:shadow-2xl hover:scale-105 flex items-center justify-center gap-2"
              >
                Démarrer gratuitement
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 bg-white text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-lg border-2 border-slate-200"
              >
                Découvrir les fonctionnalités
              </button>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">100%</div>
                <div className="text-sm text-slate-600">Gratuit</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">PWA</div>
                <div className="text-sm text-slate-600">Installable</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">Cloud</div>
                <div className="text-sm text-slate-600">Synchronisé</div>
              </div>
            </div>

            <div className="mt-20">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1200"
                  alt="Modern house renovation"
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Une suite complète d'outils pour gérer efficacement vos projets immobiliers
            </p>
          </div>

          <div className="mb-16">
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="rounded-2xl overflow-hidden shadow-xl">
                <img
                  src="https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=800"
                  alt="Budget planning and financial management"
                  className="w-full h-64 object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden shadow-xl">
                <img
                  src="https://images.pexels.com/photos/7642083/pexels-photo-7642083.jpeg?auto=compress&cs=tinysrgb&w=800"
                  alt="Construction workers and contractors"
                  className="w-full h-64 object-cover"
                />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="group p-8 bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100 hover:shadow-xl transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <DollarSign className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Gestion budgétaire</h3>
              <p className="text-slate-600">
                Suivez vos dépenses, estimations et profits en temps réel avec des rapports détaillés
              </p>
            </div>

            <div className="group p-8 bg-gradient-to-br from-green-50 to-white rounded-2xl border border-green-100 hover:shadow-xl transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Entrepreneurs</h3>
              <p className="text-slate-600">
                Gérez vos contacts, devis et évaluations pour trouver les meilleurs partenaires
              </p>
            </div>

            <div className="group p-8 bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-100 hover:shadow-xl transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Camera className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Photos & Documents</h3>
              <p className="text-slate-600">
                Centralisez toutes vos photos avant/après et documents importants
              </p>
            </div>

            <div className="group p-8 bg-gradient-to-br from-orange-50 to-white rounded-2xl border border-orange-100 hover:shadow-xl transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Analytics avancés</h3>
              <p className="text-slate-600">
                Visualisez vos performances et KPIs avec des tableaux de bord interactifs
              </p>
            </div>

            <div className="group p-8 bg-gradient-to-br from-pink-50 to-white rounded-2xl border border-pink-100 hover:shadow-xl transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-pink-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">ROI Calculator</h3>
              <p className="text-slate-600">
                Calculez votre retour sur investissement et planifiez vos stratégies
              </p>
            </div>

            <div className="group p-8 bg-gradient-to-br from-cyan-50 to-white rounded-2xl border border-cyan-100 hover:shadow-xl transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-cyan-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Globe className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Sites web propriétés</h3>
              <p className="text-slate-600">
                Créez des pages web professionnelles pour présenter vos propriétés à vendre
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">
                Disponible partout, à tout moment
              </h2>
              <p className="text-lg text-slate-300 mb-8">
                FlipManager est une Progressive Web App. Installez-la sur votre téléphone, tablette ou ordinateur pour y accéder instantanément, même hors ligne.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Installation en un clic</h4>
                    <p className="text-slate-400">Ajoutez l'app à votre écran d'accueil comme une application native</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Mode hors ligne</h4>
                    <p className="text-slate-400">Accédez à vos données même sans connexion internet</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Sécurisé et privé</h4>
                    <p className="text-slate-400">Vos données sont cryptées et stockées en toute sécurité</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-blue-600 to-blue-500 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                      <Home className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">FlipManager</div>
                      <div className="text-xs text-slate-500">Tableau de bord</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium text-slate-700">Projets actifs</span>
                      <span className="text-lg font-bold text-blue-600">8</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium text-slate-700">Profit ce mois</span>
                      <span className="text-lg font-bold text-green-600">$45,230</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium text-slate-700">Tâches à faire</span>
                      <span className="text-lg font-bold text-orange-600">12</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-slate-50 to-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <img
            src="https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Background pattern"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Prêt à transformer votre activité?
          </h2>
          <p className="text-xl text-slate-600 mb-10">
            Rejoignez les professionnels qui utilisent FlipManager pour optimiser leurs projets immobiliers
          </p>

          <div className="flex flex-wrap gap-6 justify-center mb-12">
            <div className="flex items-center gap-2 text-slate-700">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span>Gratuit pour toujours</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span>Pas de carte bancaire</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span>Configuration en 2 minutes</span>
            </div>
          </div>

          <button
            onClick={onGetStarted}
            className="group px-10 py-5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-bold text-xl shadow-2xl hover:shadow-blue-600/50 hover:scale-105 inline-flex items-center gap-3"
          >
            Commencer maintenant
            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
          </button>
        </div>
      </section>

      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-bold">FlipManager</div>
                <div className="text-sm text-slate-400">Gestion de projets immobiliers</div>
              </div>
            </div>

            <div className="text-sm text-slate-400">
              © 2025 FlipManager. Tous droits réservés.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
