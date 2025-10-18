import { useState, useEffect } from 'react';
import { DollarSign, Calendar, Edit2, Check, X, TrendingUp, Clock, Hammer, FileText } from 'lucide-react';
import { exportProjectSummary } from '../utils/projectExport';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];

interface ProjectOverviewProps {
  project: Project;
  onProjectUpdate: () => void;
}

interface ProjectStats {
  totalBudget: number;
  totalSpent: number;
  tasksTotal: number;
  tasksCompleted: number;
  submissionsCount: number;
}

export default function ProjectOverview({ project, onProjectUpdate }: ProjectOverviewProps) {
  const [stats, setStats] = useState<ProjectStats>({
    totalBudget: 0,
    totalSpent: 0,
    tasksTotal: 0,
    tasksCompleted: 0,
    submissionsCount: 0,
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadProjectStats();
  }, [project.id]);

  const loadProjectStats = async () => {
    const [budgetRes, tasksRes, submissionsRes] = await Promise.all([
      supabase.from('budget_items').select('planned_cost, actual_cost').eq('project_id', project.id),
      supabase.from('timeline_tasks').select('status').eq('project_id', project.id),
      supabase.from('contractor_submissions').select('id').eq('project_id', project.id),
    ]);

    const totalBudget = budgetRes.data?.reduce((sum, item) => sum + item.planned_cost, 0) || 0;
    const totalSpent = budgetRes.data?.reduce((sum, item) => sum + item.actual_cost, 0) || 0;
    const tasksTotal = tasksRes.data?.length || 0;
    const tasksCompleted = tasksRes.data?.filter(t => t.status === 'completed').length || 0;
    const submissionsCount = submissionsRes.data?.length || 0;

    setStats({
      totalBudget,
      totalSpent,
      tasksTotal,
      tasksCompleted,
      submissionsCount,
    });
  };
  const [formData, setFormData] = useState({
    description: project.description,
    purchase_price: project.purchase_price,
    target_sale_price: project.target_sale_price,
    start_date: project.start_date || '',
    target_end_date: project.target_end_date || '',
    status: project.status,
  });

  const handleSave = async () => {
    const { error } = await supabase
      .from('projects')
      .update({
        description: formData.description,
        purchase_price: formData.purchase_price,
        target_sale_price: formData.target_sale_price,
        start_date: formData.start_date || null,
        target_end_date: formData.target_end_date || null,
        status: formData.status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', project.id);

    if (error) {
      console.error('Error updating project:', error);
    } else {
      setIsEditing(false);
      onProjectUpdate();
    }
  };

  const handleCancel = () => {
    setFormData({
      description: project.description,
      purchase_price: project.purchase_price,
      target_sale_price: project.target_sale_price,
      start_date: project.start_date || '',
      target_end_date: project.target_end_date || '',
      status: project.status,
    });
    setIsEditing(false);
  };

  const potentialProfit = formData.target_sale_price - formData.purchase_price - stats.totalBudget;
  const totalInvestment = formData.purchase_price + stats.totalBudget;
  const roi = totalInvestment > 0
    ? ((potentialProfit / totalInvestment) * 100).toFixed(1)
    : '0';
  const budgetProgress = stats.totalBudget > 0 ? (stats.totalSpent / stats.totalBudget) * 100 : 0;
  const tasksProgress = stats.tasksTotal > 0 ? (stats.tasksCompleted / stats.tasksTotal) * 100 : 0;

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex justify-between items-start">
        <h3 className="text-xl font-bold text-slate-900">Aperçu du Projet</h3>
        <div className="flex gap-2">
          <button
            onClick={() => exportProjectSummary(project.id, project.name)}
            className="flex items-center gap-2 px-4 py-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors font-medium"
          >
            <FileText className="w-4 h-4" />
            Exporter rapport
          </button>
          {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium"
          >
            <Edit2 className="w-4 h-4" />
            Modifier
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              <Check className="w-4 h-4" />
              Enregistrer
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
            >
              <X className="w-4 h-4" />
              Annuler
            </button>
          </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Description
          </label>
          {isEditing ? (
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Description du projet..."
            />
          ) : (
            <p className="text-slate-600">
              {project.description || 'Aucune description'}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Statut
          </label>
          {isEditing ? (
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="planning">Planification</option>
              <option value="in_progress">En cours</option>
              <option value="completed">Complété</option>
            </select>
          ) : (
            <span className={`inline-block px-3 py-1 text-sm font-medium rounded ${
              project.status === 'planning' ? 'bg-slate-100 text-slate-700' :
              project.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
              'bg-green-100 text-green-700'
            }`}>
              {project.status === 'planning' ? 'Planification' :
               project.status === 'in_progress' ? 'En cours' :
               'Complété'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Date de début
            </label>
            {isEditing ? (
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-4 h-4" />
                {project.start_date || 'Non défini'}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Date de fin cible
            </label>
            {isEditing ? (
              <input
                type="date"
                value={formData.target_end_date}
                onChange={(e) => setFormData({ ...formData, target_end_date: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-4 h-4" />
                {project.target_end_date || 'Non défini'}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Hammer className="w-5 h-5 text-blue-600" />
            </div>
            <h4 className="font-semibold text-slate-900">Avancement</h4>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">Tâches</span>
                <span className="font-medium text-slate-900">{stats.tasksCompleted}/{stats.tasksTotal}</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(tasksProgress, 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">Budget</span>
                <span className="font-medium text-slate-900">{budgetProgress.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    budgetProgress > 100 ? 'bg-red-600' : 'bg-green-600'
                  }`}
                  style={{ width: `${Math.min(budgetProgress, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <h4 className="font-semibold text-slate-900">Budget total</h4>
          </div>
          <p className="text-2xl font-bold text-slate-900 mb-1">
            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(stats.totalBudget)}
          </p>
          <p className="text-sm text-slate-600">
            Dépensé: {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(stats.totalSpent)}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <h4 className="font-semibold text-slate-900">Soumissions</h4>
          </div>
          <p className="text-2xl font-bold text-slate-900 mb-1">
            {stats.submissionsCount}
          </p>
          <p className="text-sm text-slate-600">Reçues pour ce projet</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <h4 className="font-semibold text-slate-900">Prix d'achat</h4>
          </div>
          {isEditing ? (
            <input
              type="number"
              value={formData.purchase_price}
              onChange={(e) => setFormData({ ...formData, purchase_price: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          ) : (
            <p className="text-2xl font-bold text-slate-900">
              {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(project.purchase_price)}
            </p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <h4 className="font-semibold text-slate-900">Prix de vente cible</h4>
          </div>
          {isEditing ? (
            <input
              type="number"
              value={formData.target_sale_price}
              onChange={(e) => setFormData({ ...formData, target_sale_price: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          ) : (
            <p className="text-2xl font-bold text-slate-900">
              {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(project.target_sale_price)}
            </p>
          )}
        </div>

        <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl shadow-sm border border-slate-200 p-6">
          <h4 className="font-semibold text-slate-900 mb-2">Investissement total</h4>
          <p className="text-2xl font-bold text-slate-900">
            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(totalInvestment)}
          </p>
          <p className="text-xs text-slate-600 mt-1">Achat + Budget rénovation</p>
        </div>

        <div className={`bg-gradient-to-br rounded-xl shadow-sm border p-6 ${
          potentialProfit >= 0
            ? 'from-green-50 to-green-100 border-green-200'
            : 'from-red-50 to-red-100 border-red-200'
        }`}>
          <h4 className={`font-semibold mb-2 ${
            potentialProfit >= 0 ? 'text-green-900' : 'text-red-900'
          }`}>
            Profit net estimé
          </h4>
          <p className={`text-2xl font-bold ${
            potentialProfit >= 0 ? 'text-green-900' : 'text-red-900'
          }`}>
            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(potentialProfit)}
          </p>
          <p className="text-xs mt-1 opacity-75">Vente - Achat - Rénovation</p>
        </div>

        <div className={`bg-gradient-to-br rounded-xl shadow-sm border p-6 col-span-2 ${
          parseFloat(roi) >= 0
            ? 'from-green-50 to-green-100 border-green-200'
            : 'from-red-50 to-red-100 border-red-200'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h4 className={`font-semibold mb-2 ${
                parseFloat(roi) >= 0 ? 'text-green-900' : 'text-red-900'
              }`}>
                ROI estimé
              </h4>
              <p className={`text-2xl font-bold ${
                parseFloat(roi) >= 0 ? 'text-green-900' : 'text-red-900'
              }`}>
                {roi}%
              </p>
              <p className="text-xs mt-1 opacity-75">Retour sur investissement</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-slate-700 mb-1">Marge brute</p>
              <p className={`text-xl font-bold ${
                potentialProfit >= 0 ? 'text-green-700' : 'text-red-700'
              }`}>
                {totalInvestment > 0 ? ((potentialProfit / formData.target_sale_price) * 100).toFixed(1) : '0'}%
              </p>
              <p className="text-xs text-slate-600 mt-1">Sur prix de vente</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
