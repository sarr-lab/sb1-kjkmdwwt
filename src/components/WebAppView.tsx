import { useState, useEffect } from 'react';
import { Globe, ExternalLink, Edit2, Save, Eye, Copy, CheckCircle, BarChart3, FileDown, Lock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthProvider';
import { useSubscription } from '../hooks/useSubscription';
import ErrorMessage from './ErrorMessage';
import SiteAnalytics from './SiteAnalytics';
import UpgradeModal from './UpgradeModal';
import DomainSetupModal from './DomainSetupModal';
import { exportSiteToPDF } from '../utils/pdfExport';

interface PropertySite {
  id: string;
  project_id: string;
  site_title: string;
  site_description: string;
  property_features: string[];
  contact_email: string;
  contact_phone: string;
  is_published: boolean;
  slug: string;
  design_template: string;
  theme_color: string;
  seo_title: string;
  seo_description: string;
  enable_contact_form: boolean;
  custom_domain: string | null;
  domain_verified: boolean;
  domain_verified_at: string | null;
  created_at: string;
}

interface Project {
  id: string;
  name: string;
  address: string;
  purchase_price: number;
  target_sale_price: number;
}

export default function WebAppView() {
  const { user } = useAuth();
  const { featureAccess } = useSubscription();
  const [projects, setProjects] = useState<Project[]>([]);
  const [sites, setSites] = useState<PropertySite[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [editingSite, setEditingSite] = useState<PropertySite | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [copiedSlug, setCopiedSlug] = useState('');
  const [viewingAnalytics, setViewingAnalytics] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showDomainSetup, setShowDomainSetup] = useState<{ domain: string; verified: boolean } | null>(null);

  const [formData, setFormData] = useState({
    site_title: '',
    site_description: '',
    property_features: [''],
    contact_email: '',
    contact_phone: '',
    is_published: false,
    design_template: 'modern',
    theme_color: '#3b82f6',
    seo_title: '',
    seo_description: '',
    enable_contact_form: true,
    custom_domain: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [projectsRes, sitesRes] = await Promise.all([
        supabase.from('projects').select('id, name, address, purchase_price, target_sale_price').order('created_at', { ascending: false }),
        supabase.from('property_sites').select('*').order('created_at', { ascending: false }),
      ]);

      if (projectsRes.data) setProjects(projectsRes.data);
      if (sitesRes.data) setSites(sitesRes.data as PropertySite[]);
    } catch (err) {
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!featureAccess.hasPropertySites) {
      setShowUpgradeModal(true);
      return;
    }

    if (!selectedProject) {
      setError('Veuillez sélectionner un projet');
      return;
    }

    if (!user) {
      setError('Vous devez être connecté');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const slug = formData.site_title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const features = formData.property_features.filter(f => f.trim() !== '');

      const siteData = {
        project_id: editingSite?.project_id || selectedProject,
        user_id: user.id,
        site_title: formData.site_title,
        site_description: formData.site_description,
        property_features: features,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
        is_published: formData.is_published,
        slug: editingSite?.slug || slug,
        design_template: formData.design_template,
        theme_color: formData.theme_color,
        seo_title: formData.seo_title || formData.site_title,
        seo_description: formData.seo_description || formData.site_description,
        enable_contact_form: formData.enable_contact_form,
        custom_domain: formData.custom_domain.trim() ? formData.custom_domain.toLowerCase().trim() : null,
      };

      if (editingSite) {
        await supabase.from('property_sites').update(siteData).eq('id', editingSite.id);
      } else {
        await supabase.from('property_sites').insert(siteData);
      }

      await loadData();
      resetForm();
    } catch (err) {
      setError('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (site: PropertySite) => {
    setEditingSite(site);
    setSelectedProject(site.project_id);
    setFormData({
      site_title: site.site_title,
      site_description: site.site_description,
      property_features: site.property_features.length > 0 ? site.property_features : [''],
      contact_email: site.contact_email,
      contact_phone: site.contact_phone,
      is_published: site.is_published,
      design_template: site.design_template || 'modern',
      theme_color: site.theme_color || '#3b82f6',
      seo_title: site.seo_title || '',
      seo_description: site.seo_description || '',
      enable_contact_form: site.enable_contact_form,
      custom_domain: site.custom_domain || '',
    });
  };

  const resetForm = () => {
    setEditingSite(null);
    setSelectedProject('');
    setFormData({
      site_title: '',
      site_description: '',
      property_features: [''],
      contact_email: '',
      contact_phone: '',
      is_published: false,
      design_template: 'modern',
      theme_color: '#3b82f6',
      seo_title: '',
      seo_description: '',
      enable_contact_form: true,
      custom_domain: '',
    });
  };

  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...formData.property_features];
    newFeatures[index] = value;
    setFormData({ ...formData, property_features: newFeatures });
  };

  const addFeature = () => {
    setFormData({ ...formData, property_features: [...formData.property_features, ''] });
  };

  const removeFeature = (index: number) => {
    const newFeatures = formData.property_features.filter((_, i) => i !== index);
    setFormData({ ...formData, property_features: newFeatures.length > 0 ? newFeatures : [''] });
  };

  const copyToClipboard = (slug: string) => {
    const url = `${window.location.origin}/property/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(''), 2000);
  };

  if (loading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-8 bg-slate-200 rounded w-1/4"></div>
      <div className="h-64 bg-slate-200 rounded-xl"></div>
    </div>;
  }

  if (viewingAnalytics) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Statistiques du site</h2>
            <p className="text-slate-600 mt-1">Analyse des visites et des contacts</p>
          </div>
          <button
            onClick={() => setViewingAnalytics(null)}
            className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Retour
          </button>
        </div>
        <SiteAnalytics siteId={viewingAnalytics} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Sites Web de Propriétés</h2>
          <p className="text-slate-600 mt-1">Créez des pages web professionnelles pour vos propriétés</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
          <Globe className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-medium text-blue-900">{sites.length} site{sites.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError('')} />}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">
            {editingSite ? 'Modifier le site' : 'Créer un nouveau site'}
          </h3>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Projet
            </label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              disabled={!!editingSite}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Sélectionner un projet</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name} - {project.address}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Titre du site
            </label>
            <input
              type="text"
              value={formData.site_title}
              onChange={(e) => setFormData({ ...formData, site_title: e.target.value })}
              placeholder="Belle propriété rénovée"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.site_description}
              onChange={(e) => setFormData({ ...formData, site_description: e.target.value })}
              placeholder="Description détaillée de la propriété..."
              rows={4}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Caractéristiques
            </label>
            <div className="space-y-2">
              {formData.property_features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={feature}
                    onChange={(e) => handleFeatureChange(index, e.target.value)}
                    placeholder="Ex: 3 chambres"
                    className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {formData.property_features.length > 1 && (
                    <button
                      onClick={() => removeFeature(index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={addFeature}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                + Ajouter une caractéristique
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Template de design
            </label>
            <select
              value={formData.design_template}
              onChange={(e) => setFormData({ ...formData, design_template: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="modern">Moderne</option>
              <option value="elegant">Élégant</option>
              <option value="minimal">Minimal</option>
              <option value="luxury">Luxe</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Couleur du thème
            </label>
            <div className="flex gap-3">
              {['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#6366f1'].map((color) => (
                <button
                  key={color}
                  onClick={() => setFormData({ ...formData, theme_color: color })}
                  className={`w-10 h-10 rounded-lg border-2 transition-all ${
                    formData.theme_color === color ? 'border-slate-900 scale-110' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email de contact
              </label>
              <input
                type="email"
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                placeholder="contact@exemple.com"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Téléphone
              </label>
              <input
                type="tel"
                value={formData.contact_phone}
                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                placeholder="(555) 123-4567"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">Domaine Personnalisé</h4>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nom de domaine (optionnel)
              </label>
              <input
                type="text"
                value={formData.custom_domain}
                onChange={(e) => setFormData({ ...formData, custom_domain: e.target.value })}
                placeholder="www.mapropriete.com"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-xs text-slate-500 mt-1">
                Configurez votre DNS pour pointer vers notre serveur après la création
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">SEO et Réseaux Sociaux</h4>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Titre SEO (optionnel)
              </label>
              <input
                type="text"
                value={formData.seo_title}
                onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                placeholder="Titre optimisé pour Google"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Description SEO (optionnel)
              </label>
              <textarea
                value={formData.seo_description}
                onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                placeholder="Description pour les résultats de recherche"
                rows={2}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.enable_contact_form}
                onChange={(e) => setFormData({ ...formData, enable_contact_form: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-slate-700">Activer le formulaire de contact</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_published}
                onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-slate-700">Publier le site</span>
            </label>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Enregistrement...' : editingSite ? 'Mettre à jour' : 'Créer le site'}
            </button>
            {editingSite && (
              <button
                onClick={resetForm}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Annuler
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">Sites existants</h3>
          {sites.length === 0 ? (
            <div className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 p-8 text-center">
              <Globe className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-600">Aucun site créé pour le moment</p>
              <p className="text-sm text-slate-500 mt-1">Créez votre premier site web de propriété</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sites.map((site) => {
                const project = projects.find(p => p.id === site.project_id);
                return (
                  <div key={site.id} className="bg-white rounded-lg border border-slate-200 p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-slate-900">{site.site_title}</h4>
                          {site.is_published ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                              <CheckCircle className="w-3 h-3" />
                              Publié
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-medium rounded">
                              Brouillon
                            </span>
                          )}
                        </div>
                        {project && (
                          <p className="text-sm text-slate-600 mt-1">{project.name}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleEdit(site)}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 mb-3 line-clamp-2">{site.site_description}</p>
                    {site.custom_domain && (
                      <div className="mb-2 flex items-center gap-2">
                        <Globe className="w-4 h-4 text-slate-400" />
                        <span className="text-xs text-slate-600 font-mono">{site.custom_domain}</span>
                        {site.domain_verified ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                            <CheckCircle2 className="w-3 h-3" />
                            Vérifié
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded">
                            <AlertTriangle className="w-3 h-3" />
                            DNS en attente
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-2 flex-wrap">
                      {site.custom_domain && (
                        <button
                          onClick={() => setShowDomainSetup({ domain: site.custom_domain!, verified: site.domain_verified })}
                          className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Globe className="w-4 h-4" />
                          Config DNS
                        </button>
                      )}
                      <button
                        onClick={() => copyToClipboard(site.slug)}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        {copiedSlug === site.slug ? (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            Copié!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copier le lien
                          </>
                        )}
                      </button>
                      {site.is_published && (
                        <>
                          <a
                            href={`/property/${site.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                            Voir
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <button
                            onClick={() => setViewingAnalytics(site.id)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm text-purple-600 hover:text-purple-700 transition-colors"
                          >
                            <BarChart3 className="w-4 h-4" />
                            Stats
                          </button>
                          <button
                            onClick={() => exportSiteToPDF(site.slug)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm text-green-600 hover:text-green-700 transition-colors"
                          >
                            <FileDown className="w-4 h-4" />
                            PDF
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {!featureAccess.hasPropertySites && (
        <div className="fixed bottom-8 right-8 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-xl shadow-2xl max-w-sm animate-bounce">
          <div className="flex items-start gap-3">
            <Lock className="w-6 h-6 flex-shrink-0 mt-1" />
            <div>
              <p className="font-bold text-lg mb-1">Fonctionnalité Pro</p>
              <p className="text-sm text-green-50 mb-3">
                Les sites web de propriétés sont réservés aux abonnés Pro et Enterprise.
              </p>
              <button
                onClick={() => setShowUpgradeModal(true)}
                className="bg-white text-green-600 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-green-50 transition-colors"
              >
                Découvrir Pro
              </button>
            </div>
          </div>
        </div>
      )}

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        reason="Les sites web de propriétés sont une fonctionnalité Pro. Passez à Pro pour créer des sites web professionnels pour vos biens!"
      />

      {showDomainSetup && (
        <DomainSetupModal
          isOpen={true}
          onClose={() => setShowDomainSetup(null)}
          domain={showDomainSetup.domain}
          verified={showDomainSetup.verified}
        />
      )}
    </div>
  );
}
