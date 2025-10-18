import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Package, Plus, Trash2, TrendingUp, Search } from 'lucide-react';
import ErrorMessage from './ErrorMessage';

interface Material {
  id: string;
  name: string;
  category: string;
  unit: string;
  average_cost: number;
  description: string;
  notes: string;
  created_at: string;
}

export default function MaterialsView() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: '',
    unit: '',
    average_cost: '',
    description: '',
    notes: '',
  });

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('materials')
        .select('*')
        .order('name');

      if (fetchError) throw fetchError;
      setMaterials(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error: insertError } = await supabase.from('materials').insert({
        name: form.name,
        category: form.category,
        unit: form.unit,
        average_cost: parseFloat(form.average_cost),
        description: form.description,
        notes: form.notes,
      });

      if (insertError) throw insertError;
      await loadMaterials();
      setShowAddModal(false);
      setForm({ name: '', category: '', unit: '', average_cost: '', description: '', notes: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add material');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this material?')) return;
    try {
      const { error: deleteError } = await supabase.from('materials').delete().eq('id', id);
      if (deleteError) throw deleteError;
      await loadMaterials();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete material');
    }
  };

  const filteredMaterials = materials.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Materials Library</h2>
        <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" />
          Add Material
        </button>
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search materials..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Category</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Unit</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Avg Cost</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Description</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredMaterials.map((material) => (
              <tr key={material.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{material.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{material.category}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{material.unit}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-800">${material.average_cost.toFixed(2)}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{material.description}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => handleDelete(material.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Add Material</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Material name" className="w-full px-3 py-2 border border-gray-300 rounded-lg" required />
              <div className="grid grid-cols-2 gap-4">
                <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category" className="w-full px-3 py-2 border border-gray-300 rounded-lg" required />
                <input type="text" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="Unit (e.g., sq ft, each)" className="w-full px-3 py-2 border border-gray-300 rounded-lg" required />
              </div>
              <input type="number" step="0.01" value={form.average_cost} onChange={(e) => setForm({ ...form, average_cost: e.target.value })} placeholder="Average cost" className="w-full px-3 py-2 border border-gray-300 rounded-lg" required />
              <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes" className="w-full px-3 py-2 border border-gray-300 rounded-lg" rows={3} />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
