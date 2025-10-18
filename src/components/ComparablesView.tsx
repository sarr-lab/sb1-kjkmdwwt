import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Home, Plus, Trash2, TrendingUp } from 'lucide-react';
import { Database } from '../lib/database.types';
import ErrorMessage from './ErrorMessage';

type Comparable = Database['public']['Tables']['comparables']['Row'];

interface ComparablesViewProps {
  projectId: string;
}

export default function ComparablesView({ projectId }: ComparablesViewProps) {
  const [comparables, setComparables] = useState<Comparable[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    address: '',
    sale_price: '',
    sale_date: '',
    square_feet: '',
    bedrooms: '',
    bathrooms: '',
    distance_miles: '',
    notes: '',
  });

  useEffect(() => {
    loadComparables();
  }, [projectId]);

  const loadComparables = async () => {
    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('comparables')
        .select('*')
        .eq('project_id', projectId)
        .order('sale_date', { ascending: false });

      if (fetchError) throw fetchError;
      setComparables(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comparables');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const { error: insertError } = await supabase
        .from('comparables')
        .insert({
          project_id: projectId,
          address: form.address,
          sale_price: parseFloat(form.sale_price),
          sale_date: form.sale_date,
          square_feet: parseInt(form.square_feet) || 0,
          bedrooms: parseInt(form.bedrooms) || 0,
          bathrooms: parseFloat(form.bathrooms) || 0,
          distance_miles: parseFloat(form.distance_miles) || 0,
          notes: form.notes,
        });

      if (insertError) throw insertError;

      await loadComparables();
      setShowAddModal(false);
      setForm({
        address: '',
        sale_price: '',
        sale_date: '',
        square_feet: '',
        bedrooms: '',
        bathrooms: '',
        distance_miles: '',
        notes: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add comparable');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this comparable?')) return;

    try {
      const { error: deleteError } = await supabase
        .from('comparables')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await loadComparables();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete comparable');
    }
  };

  const averagePricePerSqFt = comparables.length > 0
    ? comparables.reduce((sum, c) => sum + (c.square_feet > 0 ? c.sale_price / c.square_feet : 0), 0) / comparables.filter(c => c.square_feet > 0).length
    : 0;

  const averageSalePrice = comparables.length > 0
    ? comparables.reduce((sum, c) => sum + c.sale_price, 0) / comparables.length
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Market Comparables</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Comparable
        </button>
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

      {comparables.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-700">Average Sale Price</span>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-800">${averageSalePrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-green-700">Avg Price per Sq Ft</span>
              <Home className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-green-800">${averagePricePerSqFt.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
          </div>
        </div>
      )}

      {comparables.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Home className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-600">No comparables added yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Address</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Sale Price</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Sale Date</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Beds</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Baths</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Sq Ft</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">$/Sq Ft</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Distance</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {comparables.map((comp) => (
                  <tr key={comp.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-gray-800">{comp.address}</div>
                        {comp.notes && (
                          <div className="text-xs text-gray-500 mt-1">{comp.notes}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-800">
                      ${comp.sale_price.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(comp.sale_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-gray-600">
                      {comp.bedrooms}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-gray-600">
                      {comp.bathrooms}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-gray-600">
                      {comp.square_feet.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-gray-800">
                      ${comp.square_feet > 0 ? (comp.sale_price / comp.square_feet).toFixed(2) : '-'}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-gray-600">
                      {comp.distance_miles} mi
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(comp.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Add Comparable</h3>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sale Price</label>
                  <input
                    type="number"
                    value={form.sale_price}
                    onChange={(e) => setForm({ ...form, sale_price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sale Date</label>
                  <input
                    type="date"
                    value={form.sale_date}
                    onChange={(e) => setForm({ ...form, sale_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Square Feet</label>
                  <input
                    type="number"
                    value={form.square_feet}
                    onChange={(e) => setForm({ ...form, square_feet: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
                  <input
                    type="number"
                    value={form.bedrooms}
                    onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms</label>
                  <input
                    type="number"
                    step="0.5"
                    value={form.bathrooms}
                    onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Distance (miles)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.distance_miles}
                  onChange={(e) => setForm({ ...form, distance_miles: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Comparable
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
