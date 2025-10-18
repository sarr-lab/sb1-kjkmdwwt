import { X, CheckCircle, Copy, ExternalLink, AlertCircle } from 'lucide-react';
import { useState } from 'react';

interface DomainSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  domain: string;
  verified: boolean;
}

export default function DomainSetupModal({ isOpen, onClose, domain, verified }: DomainSetupModalProps) {
  const [copiedField, setCopiedField] = useState('');

  if (!isOpen) return null;

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(''), 2000);
  };

  const targetIP = window.location.hostname;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Configuration du Domaine</h2>
            <p className="text-sm text-slate-600 mt-1">Configurez votre DNS pour utiliser {domain}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {verified ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-green-900 mb-1">Domaine vérifié et actif!</h3>
                <p className="text-sm text-green-700">
                  Votre domaine <span className="font-mono font-semibold">{domain}</span> est correctement configuré et accessible.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-1">Configuration DNS en attente</h3>
                <p className="text-sm text-amber-700">
                  Suivez les étapes ci-dessous pour configurer votre domaine. La propagation DNS peut prendre jusqu'à 48 heures.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">Étapes de Configuration</h3>

            <div className="space-y-4">
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">1</div>
                  <h4 className="font-semibold text-slate-900">Accédez à votre registraire de domaine</h4>
                </div>
                <p className="text-sm text-slate-600 ml-8">
                  Connectez-vous au site où vous avez acheté votre domaine (ex: GoDaddy, Namecheap, Google Domains)
                </p>
              </div>

              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">2</div>
                  <h4 className="font-semibold text-slate-900">Trouvez la section DNS</h4>
                </div>
                <p className="text-sm text-slate-600 ml-8">
                  Cherchez "DNS Management", "DNS Settings", "Zone File Settings" ou "Advanced DNS"
                </p>
              </div>

              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">3</div>
                  <h4 className="font-semibold text-slate-900">Ajoutez un enregistrement A</h4>
                </div>
                <div className="ml-8 space-y-3">
                  <p className="text-sm text-slate-600">
                    Créez un nouvel enregistrement DNS de type A avec les valeurs suivantes:
                  </p>

                  <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                    <div className="grid grid-cols-3 gap-4 p-3 bg-slate-100 border-b border-slate-200 text-xs font-semibold text-slate-700">
                      <div>Type</div>
                      <div>Nom/Hôte</div>
                      <div>Valeur/Pointe vers</div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 p-3 items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm">A</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm">@</span>
                        <button
                          onClick={() => copyToClipboard('@', 'host')}
                          className="p-1 hover:bg-slate-100 rounded transition-colors"
                        >
                          {copiedField === 'host' ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm">{targetIP}</span>
                        <button
                          onClick={() => copyToClipboard(targetIP, 'value')}
                          className="p-1 hover:bg-slate-100 rounded transition-colors"
                        >
                          {copiedField === 'value' ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {domain.startsWith('www.') && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-800 mb-2 font-medium">Pour www.{domain.replace('www.', '')}:</p>
                      <p className="text-xs text-blue-700">
                        Utilisez "www" comme nom/hôte au lieu de "@"
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">4</div>
                  <h4 className="font-semibold text-slate-900">Sauvegardez et attendez</h4>
                </div>
                <p className="text-sm text-slate-600 ml-8">
                  La propagation DNS peut prendre de quelques minutes à 48 heures. Vous recevrez une confirmation quand votre domaine sera actif.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-3">Ressources Utiles</h3>
            <div className="space-y-2">
              <a
                href="https://www.whatsmydns.net"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Vérifier la propagation DNS
              </a>
              <p className="text-xs text-slate-500">
                Utilisez cet outil pour voir si vos changements DNS se sont propagés dans le monde entier
              </p>
            </div>
          </div>

          <div className="bg-slate-100 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-slate-900 mb-2">Besoin d'aide?</h4>
            <p className="text-sm text-slate-600">
              Si vous rencontrez des difficultés, contactez le support de votre registraire de domaine.
              Chaque fournisseur a une interface légèrement différente.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
