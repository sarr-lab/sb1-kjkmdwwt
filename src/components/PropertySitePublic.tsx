import { useState, useEffect } from 'react';
import { Home, DollarSign, Maximize, MapPin, Mail, Phone, Star, Send, Check, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PropertySite {
  id: string;
  project_id: string;
  site_title: string;
  site_description: string;
  property_features: string[];
  contact_email: string;
  contact_phone: string;
  design_template: string;
  theme_color: string;
  seo_title: string;
  seo_description: string;
  enable_contact_form: boolean;
}

interface Project {
  id: string;
  name: string;
  address: string;
  purchase_price: number;
  target_sale_price: number;
  description?: string;
}

interface PropertySitePublicProps {
  slug: string;
}

export default function PropertySitePublic({ slug }: PropertySitePublicProps) {
  const [site, setSite] = useState<PropertySite | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    loadSiteData();
    recordVisit();
  }, [slug]);

  useEffect(() => {
    if (site) {
      document.title = site.seo_title || site.site_title;

      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', site.seo_description || site.site_description);
      } else {
        const meta = document.createElement('meta');
        meta.name = 'description';
        meta.content = site.seo_description || site.site_description;
        document.head.appendChild(meta);
      }

      const metaOgTitle = document.querySelector('meta[property="og:title"]');
      if (metaOgTitle) {
        metaOgTitle.setAttribute('content', site.seo_title || site.site_title);
      } else {
        const meta = document.createElement('meta');
        meta.setAttribute('property', 'og:title');
        meta.content = site.seo_title || site.site_title;
        document.head.appendChild(meta);
      }

      const metaOgDescription = document.querySelector('meta[property="og:description"]');
      if (metaOgDescription) {
        metaOgDescription.setAttribute('content', site.seo_description || site.site_description);
      } else {
        const meta = document.createElement('meta');
        meta.setAttribute('property', 'og:description');
        meta.content = site.seo_description || site.site_description;
        document.head.appendChild(meta);
      }
    }
  }, [site]);

  const loadSiteData = async () => {
    const { data: siteData } = await supabase
      .from('property_sites')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    if (siteData) {
      setSite(siteData as PropertySite);

      const { data: projectData } = await supabase
        .from('projects')
        .select('*')
        .eq('id', siteData.project_id)
        .maybeSingle();

      if (projectData) setProject(projectData);

      const { data: photosData } = await supabase
        .from('project_photos')
        .select('file_url')
        .eq('project_id', siteData.project_id)
        .limit(6);

      if (photosData) setPhotos(photosData.map(p => p.file_url));
    }

    setLoading(false);
  };

  const recordVisit = async () => {
    const { data: siteData } = await supabase
      .from('property_sites')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (siteData) {
      await supabase.from('property_site_visits').insert({
        site_id: siteData.id,
        visitor_ip: '',
        user_agent: navigator.userAgent,
        referrer: document.referrer,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!site) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const { error } = await supabase.from('property_contact_submissions').insert({
        site_id: site.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
      });

      if (error) throw error;

      setSubmitSuccess(true);
      setFormData({ name: '', email: '', phone: '', message: '' });
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (err) {
      setSubmitError('Erreur lors de l\'envoi du message');
    } finally {
      setSubmitting(false);
    }
  };

  const getTemplateStyles = () => {
    const templates = {
      modern: 'bg-gradient-to-br from-slate-800 to-slate-600',
      elegant: 'bg-gradient-to-br from-slate-900 to-slate-700',
      minimal: 'bg-slate-800',
      luxury: 'bg-gradient-to-br from-amber-900 to-slate-900',
    };
    return templates[site?.design_template as keyof typeof templates] || templates.modern;
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="animate-pulse text-slate-600">Chargement...</div>
    </div>;
  }

  if (!site || !project) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <Home className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-900">Propriété introuvable</h3>
      </div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white shadow-xl overflow-hidden">
          <div className={`relative h-96 ${getTemplateStyles()}`}>
            {photos.length > 0 ? (
              <img src={photos[0]} alt="Property" className="w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Home className="w-24 h-24 text-white/20" />
              </div>
            )}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-8">
              <h1 className="text-5xl font-bold text-white mb-3">{site.site_title}</h1>
              <div className="flex items-center gap-2 text-white/90">
                <MapPin className="w-6 h-6" />
                <span className="text-xl">{project.address}</span>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 p-8">
            <div className="lg:col-span-2 space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4">À propos</h2>
                <p className="text-slate-700 leading-relaxed text-lg">{site.site_description}</p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Caractéristiques</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {site.property_features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 p-4 rounded-lg border-2 transition-colors" style={{ borderColor: site.theme_color + '40', backgroundColor: site.theme_color + '10' }}>
                      <Star className="w-5 h-5 flex-shrink-0" style={{ color: site.theme_color }} />
                      <span className="text-slate-800 font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {photos.length > 0 && (
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">Galerie photos</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {photos.map((photo, index) => (
                      <img
                        key={index}
                        src={photo}
                        alt={`Photo ${index + 1}`}
                        className="w-full aspect-video object-cover rounded-lg shadow-md hover:shadow-xl transition-shadow cursor-pointer"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl p-6 text-white shadow-lg sticky top-6" style={{ background: `linear-gradient(135deg, ${site.theme_color}, ${site.theme_color}dd)` }}>
                <div className="flex items-center gap-2 mb-6">
                  <DollarSign className="w-7 h-7" />
                  <h3 className="text-xl font-semibold">Prix</h3>
                </div>
                <p className="text-5xl font-bold mb-6">
                  {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 }).format(project.target_sale_price)}
                </p>

                {site.enable_contact_form && (
                  <div className="space-y-4 border-t border-white/20 pt-6">
                    <h4 className="font-semibold text-lg">Contactez-nous</h4>
                    {submitSuccess ? (
                      <div className="bg-white/20 p-4 rounded-lg flex items-center gap-3">
                        <Check className="w-6 h-6" />
                        <span>Message envoyé avec succès!</span>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-3">
                        <input
                          type="text"
                          placeholder="Votre nom"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                          className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:bg-white/30 focus:outline-none"
                        />
                        <input
                          type="email"
                          placeholder="Votre email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                          className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:bg-white/30 focus:outline-none"
                        />
                        <input
                          type="tel"
                          placeholder="Téléphone (optionnel)"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:bg-white/30 focus:outline-none"
                        />
                        <textarea
                          placeholder="Votre message"
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          required
                          rows={3}
                          className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:bg-white/30 focus:outline-none resize-none"
                        />
                        {submitError && (
                          <div className="bg-red-100 text-red-800 p-2 rounded text-sm flex items-center gap-2">
                            <X className="w-4 h-4" />
                            {submitError}
                          </div>
                        )}
                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full py-3 bg-white text-slate-900 font-semibold rounded-lg hover:bg-white/95 transition-colors shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          <Send className="w-5 h-5" />
                          {submitting ? 'Envoi...' : 'Envoyer'}
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {(site.contact_email || site.contact_phone) && (
                  <div className="space-y-3 border-t border-white/20 pt-6 mt-6">
                    {site.contact_email && (
                      <a href={`mailto:${site.contact_email}`} className="flex items-center gap-3 p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
                        <Mail className="w-5 h-5" />
                        <span className="text-sm">{site.contact_email}</span>
                      </a>
                    )}
                    {site.contact_phone && (
                      <a href={`tel:${site.contact_phone}`} className="flex items-center gap-3 p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
                        <Phone className="w-5 h-5" />
                        <span className="text-sm">{site.contact_phone}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center py-8 text-slate-500 text-sm">
          <p>Propulsé par PropFlip Pro</p>
        </div>
      </div>
    </div>
  );
}
