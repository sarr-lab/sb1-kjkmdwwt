import { useState, useEffect } from 'react';
import { Home, DollarSign, Maximize, MapPin, Mail, Phone, Image as ImageIcon, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Project {
  id: string;
  name: string;
  address: string;
  purchase_price: number;
  target_sale_price: number;
  description?: string;
}

interface PropertySite {
  id: string;
  project_id: string;
  site_title: string;
  site_description: string;
  property_features: string[];
  contact_email: string;
  contact_phone: string;
  is_published: boolean;
}

export default function WebDemoView() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [sites, setSites] = useState<PropertySite[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [projectsRes, sitesRes] = await Promise.all([
      supabase.from('projects').select('*').eq('status', 'completed').order('created_at', { ascending: false }),
      supabase.from('property_sites').select('*').eq('is_published', true),
    ]);

    if (projectsRes.data) setProjects(projectsRes.data);
    if (sitesRes.data) setSites(sitesRes.data as PropertySite[]);

    if (projectsRes.data && projectsRes.data.length > 0) {
      setSelectedProject(projectsRes.data[0].id);
    }

    setLoading(false);
  };

  const currentProject = projects.find(p => p.id === selectedProject);
  const currentSite = sites.find(s => s.project_id === selectedProject);

  if (loading) {
    return <div className="animate-pulse h-screen bg-slate-100"></div>;
  }

  if (!currentProject) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-center">
          <Home className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">Aucun projet à afficher</h3>
          <p className="text-slate-600">Complétez un projet et créez un site web pour le visualiser ici</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-b-2xl shadow-lg mb-8 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Aperçu du site web</h2>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="relative h-80 bg-gradient-to-br from-slate-800 to-slate-600">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <ImageIcon className="w-20 h-20 text-white/30 mx-auto mb-4" />
                <p className="text-white/50 text-sm">Photo de couverture</p>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-8">
              <h1 className="text-4xl font-bold text-white mb-2">
                {currentSite?.site_title || currentProject.name}
              </h1>
              <div className="flex items-center gap-2 text-white/90">
                <MapPin className="w-5 h-5" />
                <span className="text-lg">{currentProject.address}</span>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 p-8">
            <div className="lg:col-span-2 space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">À propos de cette propriété</h2>
                <p className="text-slate-700 leading-relaxed text-lg">
                  {currentSite?.site_description || currentProject.description ||
                    "Magnifique propriété entièrement rénovée avec des finitions haut de gamme. Située dans un quartier recherché, cette maison offre un cadre de vie exceptionnel alliant confort moderne et charme authentique."}
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Caractéristiques principales</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {(currentSite?.property_features || [
                    'Cuisine rénovée moderne',
                    'Salles de bain refaites à neuf',
                    'Système électrique aux normes',
                    'Planchers de bois franc',
                    'Fenêtres écoénergétiques',
                    'Jardin aménagé'
                  ]).map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                      <Star className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <span className="text-slate-800">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Home className="w-7 h-7 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Type</p>
                    <p className="text-lg font-semibold text-slate-900">Maison</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                    <Maximize className="w-7 h-7 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Surface</p>
                    <p className="text-lg font-semibold text-slate-900">À venir</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-8">
                <h3 className="text-xl font-bold text-slate-900 mb-4">Galerie photos</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200">
                      <ImageIcon className="w-8 h-8 text-slate-300" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg sticky top-6">
                <div className="flex items-center gap-2 mb-6">
                  <DollarSign className="w-6 h-6" />
                  <h3 className="text-lg font-semibold">Prix de vente</h3>
                </div>
                <p className="text-4xl font-bold mb-6">
                  {new Intl.NumberFormat('fr-CA', {
                    style: 'currency',
                    currency: 'CAD',
                    minimumFractionDigits: 0
                  }).format(currentProject.target_sale_price)}
                </p>

                <div className="space-y-4 border-t border-white/20 pt-6">
                  <h4 className="font-semibold text-lg">Intéressé par cette propriété?</h4>
                  <p className="text-white/90 text-sm">
                    Contactez-nous pour plus d'informations ou pour planifier une visite.
                  </p>

                  {currentSite?.contact_email && (
                    <a
                      href={`mailto:${currentSite.contact_email}`}
                      className="flex items-center gap-3 p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <Mail className="w-5 h-5" />
                      <span className="text-sm">{currentSite.contact_email}</span>
                    </a>
                  )}

                  {currentSite?.contact_phone && (
                    <a
                      href={`tel:${currentSite.contact_phone}`}
                      className="flex items-center gap-3 p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <Phone className="w-5 h-5" />
                      <span className="text-sm">{currentSite.contact_phone}</span>
                    </a>
                  )}

                  <button className="w-full py-3 bg-white text-green-600 font-semibold rounded-lg hover:bg-white/95 transition-colors shadow-lg">
                    Demander une visite
                  </button>
                </div>
              </div>

              <div className="bg-slate-100 rounded-xl p-6 border border-slate-200">
                <h4 className="font-semibold text-slate-900 mb-3">Investissement total</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Prix d'achat</span>
                    <span className="font-medium text-slate-900">
                      {new Intl.NumberFormat('fr-CA', {
                        style: 'currency',
                        currency: 'CAD',
                        minimumFractionDigits: 0
                      }).format(currentProject.purchase_price)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-300">
                    <span className="text-slate-600">Valeur ajoutée</span>
                    <span className="font-semibold text-green-600">
                      +{new Intl.NumberFormat('fr-CA', {
                        style: 'currency',
                        currency: 'CAD',
                        minimumFractionDigits: 0
                      }).format(currentProject.target_sale_price - currentProject.purchase_price)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center py-12 text-slate-500 text-sm">
          <p>Site généré automatiquement • PropFlip Pro</p>
        </div>
      </div>
    </div>
  );
}
