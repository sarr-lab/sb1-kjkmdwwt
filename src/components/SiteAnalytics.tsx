import { useState, useEffect } from 'react';
import { BarChart3, Users, Eye, MessageSquare, TrendingUp, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SiteAnalytics {
  totalVisits: number;
  uniqueVisitors: number;
  contactSubmissions: number;
  avgVisitsPerDay: number;
  recentVisits: Array<{ date: string; count: number }>;
}

interface SiteAnalyticsProps {
  siteId: string;
}

export default function SiteAnalytics({ siteId }: SiteAnalyticsProps) {
  const [analytics, setAnalytics] = useState<SiteAnalytics>({
    totalVisits: 0,
    uniqueVisitors: 0,
    contactSubmissions: 0,
    avgVisitsPerDay: 0,
    recentVisits: [],
  });
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState<any[]>([]);

  useEffect(() => {
    loadAnalytics();
  }, [siteId]);

  const loadAnalytics = async () => {
    const [visitsRes, contactsRes] = await Promise.all([
      supabase.from('property_site_visits').select('*').eq('site_id', siteId),
      supabase.from('property_contact_submissions').select('*').eq('site_id', siteId).order('submitted_at', { ascending: false }),
    ]);

    if (visitsRes.data) {
      const totalVisits = visitsRes.data.length;
      const uniqueIPs = new Set(visitsRes.data.map(v => v.visitor_ip)).size;

      const last7Days = new Date();
      last7Days.setDate(last7Days.getDate() - 7);
      const recentVisitsData = visitsRes.data.filter(v => new Date(v.visited_at) > last7Days);

      const visitsByDate = recentVisitsData.reduce((acc, visit) => {
        const date = new Date(visit.visited_at).toLocaleDateString('fr-CA');
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const recentVisits = Object.entries(visitsByDate).map(([date, count]) => ({ date, count }));

      setAnalytics({
        totalVisits,
        uniqueVisitors: uniqueIPs,
        contactSubmissions: contactsRes.data?.length || 0,
        avgVisitsPerDay: recentVisitsData.length / 7,
        recentVisits,
      });
    }

    if (contactsRes.data) {
      setContacts(contactsRes.data);
    }

    setLoading(false);
  };

  if (loading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-32 bg-slate-200 rounded-xl"></div>
      <div className="h-64 bg-slate-200 rounded-xl"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-slate-900">Visites totales</h3>
          </div>
          <p className="text-4xl font-bold text-slate-900">{analytics.totalVisits}</p>
          <p className="text-sm text-slate-500 mt-2">Depuis la création</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-slate-900">Visiteurs uniques</h3>
          </div>
          <p className="text-4xl font-bold text-slate-900">{analytics.uniqueVisitors}</p>
          <p className="text-sm text-slate-500 mt-2">Adresses IP différentes</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-slate-900">Messages reçus</h3>
          </div>
          <p className="text-4xl font-bold text-slate-900">{analytics.contactSubmissions}</p>
          <p className="text-sm text-slate-500 mt-2">Formulaires soumis</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-semibold text-slate-900">Moy. par jour</h3>
          </div>
          <p className="text-4xl font-bold text-slate-900">{analytics.avgVisitsPerDay.toFixed(1)}</p>
          <p className="text-sm text-slate-500 mt-2">7 derniers jours</p>
        </div>
      </div>

      {analytics.recentVisits.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="w-6 h-6 text-slate-600" />
            <h3 className="text-lg font-semibold text-slate-900">Visites récentes (7 derniers jours)</h3>
          </div>
          <div className="flex items-end gap-2 h-48">
            {analytics.recentVisits.map((visit, index) => {
              const maxCount = Math.max(...analytics.recentVisits.map(v => v.count));
              const height = (visit.count / maxCount) * 100;
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-xs font-semibold text-slate-900">{visit.count}</div>
                  <div
                    className="w-full bg-blue-500 rounded-t transition-all hover:bg-blue-600"
                    style={{ height: `${height}%` }}
                  />
                  <div className="text-xs text-slate-500 text-center">
                    {new Date(visit.date).toLocaleDateString('fr-CA', { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {contacts.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <MessageSquare className="w-6 h-6 text-slate-600" />
            <h3 className="text-lg font-semibold text-slate-900">Messages de contact</h3>
          </div>
          <div className="space-y-4">
            {contacts.map((contact) => (
              <div key={contact.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-slate-900">{contact.name}</h4>
                    <p className="text-sm text-slate-600">{contact.email}</p>
                    {contact.phone && (
                      <p className="text-sm text-slate-600">{contact.phone}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="w-4 h-4" />
                    {new Date(contact.submitted_at).toLocaleDateString('fr-CA')}
                  </div>
                </div>
                <p className="text-slate-700 text-sm">{contact.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
