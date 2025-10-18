import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X, Filter, ArrowUpDown, Download } from 'lucide-react';
import { exportBudgetToCSV } from '../utils/export';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type BudgetItem = Database['public']['Tables']['budget_items']['Row'];

interface BudgetViewProps {
  projectId: string;
}

const CATEGORIES = [
  'Plomberie',
  'Électricité',
  'Cuisine',
  'Salle de bain',
  'Planchers',
  'Peinture',
  'Toiture',
  'Fenêtres',
  'Portes',
  'HVAC',
  'Aménagement paysager',
  'Autre',
];

export default function BudgetView({ projectId }: BudgetViewProps) {
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<BudgetItem[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'category' | 'planned' | 'actual' | 'variance'>('category');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [formData, setFormData] = useState({
    category: CATEGORIES[0],
    description: '',
    planned_cost: 0,
    actual_cost: 0,
    status: 'planned',
  });

  useEffect(() => {
    loadItems();
  }, [projectId]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [items, filterCategory, filterStatus, sortBy, sortOrder]);

  const applyFiltersAndSort = () => {
    let filtered = [...items];

    if (filterCategory !== 'all') {
      filtered = filtered.filter(item => item.category === filterCategory);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(item => item.status === filterStatus);
    }

    filtered.sort((a, b) => {
      let compareValue = 0;
      switch (sortBy) {
        case 'category':
          compareValue = a.category.localeCompare(b.category);
          break;
        case 'planned':
          compareValue = a.planned_cost - b.planned_cost;
          break;
        case 'actual':
          compareValue = a.actual_cost - b.actual_cost;
          break;
        case 'variance':
          compareValue = (a.actual_cost - a.planned_cost) - (b.actual_cost - b.planned_cost);
          break;
      }
      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

    setFilteredItems(filtered);
  };

  const toggleSort = (field: 'category' | 'planned' | 'actual' | 'variance') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const loadItems = async () => {
    const { data, error } = await supabase
      .from('budget_items')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error loading budget items:', error);
    } else if (data) {
      setItems(data);
    }
  };

  const handleAdd = async () => {
    const { error } = await supabase
      .from('budget_items')
      .insert({
        project_id: projectId,
        ...formData,
      });

    if (error) {
      console.error('Error adding budget item:', error);
    } else {
      setIsAdding(false);
      setFormData({
        category: CATEGORIES[0],
        description: '',
        planned_cost: 0,
        actual_cost: 0,
        status: 'planned',
      });
      loadItems();
    }
  };

  const handleUpdate = async (id: string) => {
    const { error } = await supabase
      .from('budget_items')
      .update(formData)
      .eq('id', id);

    if (error) {
      console.error('Error updating budget item:', error);
    } else {
      setEditingId(null);
      loadItems();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('budget_items')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting budget item:', error);
    } else {
      loadItems();
    }
  };

  const toggleSelectItem = (id: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedItems(newSelected);
    setShowBulkActions(newSelected.size > 0);
  };

  const toggleSelectAll = () => {
    if (selectedItems.size === filteredItems.length) {
      setSelectedItems(new Set());
      setShowBulkActions(false);
    } else {
      setSelectedItems(new Set(filteredItems.map(item => item.id)));
      setShowBulkActions(true);
    }
  };

  const handleBulkStatusUpdate = async (status: string) => {
    const updates = Array.from(selectedItems).map(id =>
      supabase.from('budget_items').update({ status }).eq('id', id)
    );

    await Promise.all(updates);
    setSelectedItems(new Set());
    setShowBulkActions(false);
    loadItems();
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Supprimer ${selectedItems.size} poste(s) sélectionné(s) ?`)) return;

    const deletes = Array.from(selectedItems).map(id =>
      supabase.from('budget_items').delete().eq('id', id)
    );

    await Promise.all(deletes);
    setSelectedItems(new Set());
    setShowBulkActions(false);
    loadItems();
  };

  const startEdit = (item: BudgetItem) => {
    setEditingId(item.id);
    setFormData({
      category: item.category,
      description: item.description,
      planned_cost: item.planned_cost,
      actual_cost: item.actual_cost,
      status: item.status,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      category: CATEGORIES[0],
      description: '',
      planned_cost: 0,
      actual_cost: 0,
      status: 'planned',
    });
  };

  const totalPlanned = filteredItems.reduce((sum, item) => sum + item.planned_cost, 0);
  const totalActual = filteredItems.reduce((sum, item) => sum + item.actual_cost, 0);
  const variance = totalActual - totalPlanned;
  const variancePercent = totalPlanned > 0 ? ((variance / totalPlanned) * 100).toFixed(1) : '0';
  const budgetProgress = totalPlanned > 0 ? (totalActual / totalPlanned) * 100 : 0;

  const categoryTotals = filteredItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = { planned: 0, actual: 0, count: 0 };
    }
    acc[item.category].planned += item.planned_cost;
    acc[item.category].actual += item.actual_cost;
    acc[item.category].count += 1;
    return acc;
  }, {} as Record<string, { planned: number; actual: number; count: number }>);

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Budget</h3>
          {selectedItems.size > 0 && (
            <p className="text-sm text-blue-600 mt-1">{selectedItems.size} poste(s) sélectionné(s)</p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportBudgetToCSV(filteredItems, 'Projet')}
            disabled={filteredItems.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            Exporter CSV
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Ajouter un poste
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-slate-600" />
          <h4 className="font-medium text-slate-900">Filtres et tri</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Catégorie
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Toutes les catégories</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Statut
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tous les statuts</option>
              <option value="planned">Planifié</option>
              <option value="in_progress">En cours</option>
              <option value="completed">Complété</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Trier par
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="category">Catégorie</option>
              <option value="planned">Coût prévu</option>
              <option value="actual">Coût réel</option>
              <option value="variance">Écart</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <p className="text-sm text-slate-600">
              {filteredItems.length} poste{filteredItems.length !== 1 ? 's' : ''} affiché{filteredItems.length !== 1 ? 's' : ''}
            </p>
            {filteredItems.length > 0 && (
              <button
                onClick={toggleSelectAll}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                {selectedItems.size === filteredItems.length ? 'Tout désélectionner' : 'Tout sélectionner'}
              </button>
            )}
          </div>
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="flex items-center gap-1 px-3 py-1 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
          >
            <ArrowUpDown className="w-3 h-3" />
            {sortOrder === 'asc' ? 'Croissant' : 'Décroissant'}
          </button>
        </div>
      </div>

      {showBulkActions && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <p className="font-medium text-blue-900">Actions groupées sur {selectedItems.size} poste(s)</p>
            <div className="flex gap-2">
              <button
                onClick={() => handleBulkStatusUpdate('planned')}
                className="px-3 py-1 text-sm bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                Marquer Planifié
              </button>
              <button
                onClick={() => handleBulkStatusUpdate('in_progress')}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Marquer En cours
              </button>
              <button
                onClick={() => handleBulkStatusUpdate('completed')}
                className="px-3 py-1 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Marquer Complété
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h4 className="text-sm font-medium text-slate-600 mb-2">Budget prévu</h4>
          <p className="text-2xl font-bold text-slate-900">
            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(totalPlanned)}
          </p>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Progression</span>
              <span>{budgetProgress.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  budgetProgress > 100 ? 'bg-red-600' : budgetProgress > 90 ? 'bg-orange-500' : 'bg-green-600'
                }`}
                style={{ width: `${Math.min(budgetProgress, 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h4 className="text-sm font-medium text-slate-600 mb-2">Coût réel</h4>
          <p className="text-2xl font-bold text-slate-900">
            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(totalActual)}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {items.filter(i => i.status === 'completed').length} / {items.length} postes complétés
          </p>
        </div>

        <div className={`rounded-xl shadow-sm border p-6 ${
          variance > 0 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
        }`}>
          <h4 className={`text-sm font-medium mb-2 ${
            variance > 0 ? 'text-red-700' : 'text-green-700'
          }`}>
            Écart
          </h4>
          <p className={`text-2xl font-bold ${
            variance > 0 ? 'text-red-900' : 'text-green-900'
          }`}>
            {variance >= 0 ? '+' : ''}
            {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(variance)}
          </p>
          <p className={`text-sm mt-1 ${
            variance > 0 ? 'text-red-700' : 'text-green-700'
          }`}>
            {variance >= 0 ? '+' : ''}{variancePercent}%
          </p>
        </div>
      </div>

      {Object.keys(categoryTotals).length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h4 className="font-semibold text-slate-900 mb-4">Répartition par catégorie</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(categoryTotals)
              .sort((a, b) => b[1].planned - a[1].planned)
              .map(([category, totals]) => {
                const categoryProgress = totals.planned > 0 ? (totals.actual / totals.planned) * 100 : 0;
                return (
                  <div key={category} className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="font-medium text-slate-900">{category}</h5>
                      <span className="text-xs text-slate-500">{totals.count} postes</span>
                    </div>
                    <div className="space-y-1 mb-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Prévu:</span>
                        <span className="font-medium text-slate-900">
                          {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 }).format(totals.planned)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Réel:</span>
                        <span className="font-medium text-slate-900">
                          {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0 }).format(totals.actual)}
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          categoryProgress > 100 ? 'bg-red-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${Math.min(categoryProgress, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 text-right">
                      {categoryProgress.toFixed(0)}%
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {isAdding && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h4 className="font-semibold text-slate-900 mb-4">Nouveau poste budgétaire</h4>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Catégorie
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Statut
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="planned">Planifié</option>
                <option value="in_progress">En cours</option>
                <option value="completed">Complété</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Description..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Coût prévu
              </label>
              <input
                type="number"
                value={formData.planned_cost}
                onChange={(e) => setFormData({ ...formData, planned_cost: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Coût réel
              </label>
              <input
                type="number"
                value={formData.actual_cost}
                onChange={(e) => setFormData({ ...formData, actual_cost: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              <Check className="w-4 h-4" />
              Ajouter
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                setFormData({
                  category: CATEGORIES[0],
                  description: '',
                  planned_cost: 0,
                  actual_cost: 0,
                  status: 'planned',
                });
              }}
              className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
            >
              <X className="w-4 h-4" />
              Annuler
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider w-12">
                  <input
                    type="checkbox"
                    checked={selectedItems.size === filteredItems.length && filteredItems.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Catégorie
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Prévu
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Réel
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Écart
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    {items.length === 0 ? 'Aucun poste budgétaire pour le moment' : 'Aucun résultat pour ces filtres'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className={`hover:bg-slate-50 ${selectedItems.has(item.id) ? 'bg-blue-50' : ''}`}>
                    {editingId === item.id ? (
                      <>
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedItems.has(item.id)}
                            onChange={() => toggleSelectItem(item.id)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="text"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                          >
                            <option value="planned">Planifié</option>
                            <option value="in_progress">En cours</option>
                            <option value="completed">Complété</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <input
                            type="number"
                            value={formData.planned_cost}
                            onChange={(e) => setFormData({ ...formData, planned_cost: parseFloat(e.target.value) || 0 })}
                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm text-right"
                          />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <input
                            type="number"
                            value={formData.actual_cost}
                            onChange={(e) => setFormData({ ...formData, actual_cost: parseFloat(e.target.value) || 0 })}
                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm text-right"
                          />
                        </td>
                        <td className="px-6 py-4"></td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleUpdate(item.id)}
                              className="p-1 text-green-600 hover:bg-green-50 rounded"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="p-1 text-slate-600 hover:bg-slate-100 rounded"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedItems.has(item.id)}
                            onChange={() => toggleSelectItem(item.id)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-slate-900">{item.category}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {item.description || '-'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                            item.status === 'planned' ? 'bg-slate-100 text-slate-700' :
                            item.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {item.status === 'planned' ? 'Planifié' :
                             item.status === 'in_progress' ? 'En cours' :
                             'Complété'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-medium text-slate-900">
                          {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(item.planned_cost)}
                        </td>
                        <td className="px-6 py-4 text-right font-medium text-slate-900">
                          {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(item.actual_cost)}
                        </td>
                        <td className={`px-6 py-4 text-right font-medium ${
                          item.actual_cost > item.planned_cost ? 'text-red-600' :
                          item.actual_cost < item.planned_cost ? 'text-green-600' :
                          'text-slate-600'
                        }`}>
                          {item.actual_cost >= item.planned_cost ? '+' : ''}
                          {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(item.actual_cost - item.planned_cost)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => startEdit(item)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
