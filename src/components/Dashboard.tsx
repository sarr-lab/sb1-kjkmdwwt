import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Home, Clock, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];

interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalInvestment: number;
  totalBudget: number;
  totalSpent: number;
  expectedProfit: number;
}

interface ProjectWithStats extends Project {
  budgetTotal: number;
  spentTotal: number;
  tasksCompleted: number;
  tasksTotal: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalInvestment: 0,
    totalBudget: 0,
    totalSpent: 0,
    expectedProfit: 0,
  });
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    const { data: projectsData } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (!projectsData) return;

    const projectsWithStats: ProjectWithStats[] = await Promise.all(
      projectsData.map(async (project) => {
        const [budgetRes, tasksRes] = await Promise.all([
          supabase.from('budget_items').select('planned_cost, actual_cost').eq('project_id', project.id),
          supabase.from('timeline_tasks').select('status').eq('project_id', project.id),
        ]);

        const budgetTotal = budgetRes.data?.reduce((sum, item) => sum + item.planned_cost, 0) || 0;
        const spentTotal = budgetRes.data?.reduce((sum, item) => sum + item.actual_cost, 0) || 0;
        const tasksTotal = tasksRes.data?.length || 0;
        const tasksCompleted = tasksRes.data?.filter(t => t.status === 'completed').length || 0;

        return {
          ...project,
          budgetTotal,
          spentTotal,
          tasksCompleted,
          tasksTotal,
        };
      })
    );

    setProjects(projectsWithStats);

    const totalProjects = projectsData.length;
    const activeProjects = projectsData.filter(p => p.status === 'in_progress').length;
    const completedProjects = projectsData.filter(p => p.status === 'completed').length;
    const totalInvestment = projectsWithStats.reduce((sum, p) => sum + p.purchase_price, 0);
    const totalBudget = projectsWithStats.reduce((sum, p) => sum + p.budgetTotal, 0);
    const totalSpent = projectsWithStats.reduce((sum, p) => sum + p.spentTotal, 0);
    const expectedProfit = projectsWithStats.reduce(
      (sum, p) => sum + (p.target_sale_price - p.purchase_price - p.budgetTotal),
      0
    );

    setStats({
      totalProjects,
      activeProjects,
      completedProjects,
      totalInvestment,
      totalBudget,
      totalSpent,
      expectedProfit,
    });
    setLoading(false);
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-slate-200 h-32 rounded-xl"></div>
            ))}
          </div>
          <div className="bg-slate-200 h-96 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Tableau de bord</h2>
        <p className="text-slate-600">Vue d'ensemble de tous vos projets</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-semibold text-slate-900">Projets totaux</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats.totalProjects}</p>
          <div className="mt-2 flex gap-3 text-sm">
            <span className="text-blue-600">{stats.activeProjects} actifs</span>
            <span className="text-green-600">{stats.completedProjects} complétés</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-slate-600" />
            </div>
            <h3 className="font-semibold text-slate-900">Investissement</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900">
            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 }).format(stats.totalInvestment + stats.totalBudget)}
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Achat + Rénovations
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <h3 className="font-semibold text-slate-900">Dépenses</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900">
            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 }).format(stats.totalSpent)}
          </p>
          <div className="mt-2">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Budget</span>
              <span>{stats.totalBudget > 0 ? ((stats.totalSpent / stats.totalBudget) * 100).toFixed(0) : 0}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-all ${
                  stats.totalSpent > stats.totalBudget ? 'bg-red-500' : 'bg-orange-500'
                }`}
                style={{ width: `${Math.min((stats.totalSpent / stats.totalBudget) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className={`rounded-xl shadow-sm border p-6 ${
          stats.expectedProfit >= 0
            ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200'
            : 'bg-gradient-to-br from-red-50 to-red-100 border-red-200'
        }`}>
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              stats.expectedProfit >= 0 ? 'bg-green-200' : 'bg-red-200'
            }`}>
              <TrendingUp className={`w-5 h-5 ${
                stats.expectedProfit >= 0 ? 'text-green-700' : 'text-red-700'
              }`} />
            </div>
            <h3 className={`font-semibold ${
              stats.expectedProfit >= 0 ? 'text-green-900' : 'text-red-900'
            }`}>
              Profit estimé
            </h3>
          </div>
          <p className={`text-3xl font-bold ${
            stats.expectedProfit >= 0 ? 'text-green-900' : 'text-red-900'
          }`}>
            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 }).format(stats.expectedProfit)}
          </p>
          <p className={`text-sm mt-2 ${
            stats.expectedProfit >= 0 ? 'text-green-700' : 'text-red-700'
          }`}>
            Tous projets confondus
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-900">Aperçu des projets</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                  Projet
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                  Statut
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase">
                  Budget
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase">
                  Dépensé
                </th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 uppercase">
                  Tâches
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase">
                  Profit estimé
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    Aucun projet pour le moment
                  </td>
                </tr>
              ) : (
                projects.map((project) => {
                  const profit = project.target_sale_price - project.purchase_price - project.budgetTotal;
                  const budgetProgress = project.budgetTotal > 0 ? (project.spentTotal / project.budgetTotal) * 100 : 0;

                  return (
                    <tr key={project.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-slate-900">{project.name}</div>
                          {project.description && (
                            <div className="text-sm text-slate-500 truncate max-w-xs">
                              {project.description}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${
                          project.status === 'planning' ? 'bg-slate-100 text-slate-700' :
                          project.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {project.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                          {project.status === 'planning' ? 'Planification' :
                           project.status === 'in_progress' ? 'En cours' :
                           'Complété'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-medium text-slate-900">
                          {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 }).format(project.budgetTotal)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="space-y-1">
                          <div className={`font-medium ${
                            budgetProgress > 100 ? 'text-red-600' : 'text-slate-900'
                          }`}>
                            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 }).format(project.spentTotal)}
                          </div>
                          <div className="w-20 ml-auto bg-slate-200 rounded-full h-1">
                            <div
                              className={`h-1 rounded-full ${
                                budgetProgress > 100 ? 'bg-red-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(budgetProgress, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm text-slate-900">
                          {project.tasksCompleted}/{project.tasksTotal}
                        </div>
                        {project.tasksTotal > 0 && (
                          <div className="text-xs text-slate-500">
                            {((project.tasksCompleted / project.tasksTotal) * 100).toFixed(0)}%
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className={`font-semibold ${
                          profit >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 }).format(profit)}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
