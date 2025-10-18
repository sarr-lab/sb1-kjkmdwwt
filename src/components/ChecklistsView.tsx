import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { CheckSquare, Plus, Trash2, Square } from 'lucide-react';
import { Database } from '../lib/database.types';
import ErrorMessage from './ErrorMessage';

type Checklist = Database['public']['Tables']['checklists']['Row'];
type ChecklistItem = Database['public']['Tables']['checklist_items']['Row'];

interface ChecklistWithItems extends Checklist {
  items: ChecklistItem[];
}

interface ChecklistsViewProps {
  projectId: string;
}

export default function ChecklistsView({ projectId }: ChecklistsViewProps) {
  const [checklists, setChecklists] = useState<ChecklistWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [checklistForm, setChecklistForm] = useState({
    phase: 'acquisition',
    title: '',
  });

  useEffect(() => {
    loadChecklists();
  }, [projectId]);

  const loadChecklists = async () => {
    try {
      setError(null);
      const { data: checklistsData, error: checklistsError } = await supabase
        .from('checklists')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at');

      if (checklistsError) throw checklistsError;

      const checklistsWithItems = await Promise.all(
        (checklistsData || []).map(async (checklist) => {
          const { data: items, error: itemsError } = await supabase
            .from('checklist_items')
            .select('*')
            .eq('checklist_id', checklist.id)
            .order('order_index');

          if (itemsError) throw itemsError;

          return { ...checklist, items: items || [] };
        })
      );

      setChecklists(checklistsWithItems);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load checklists');
    } finally {
      setLoading(false);
    }
  };

  const handleAddChecklist = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const { data, error: insertError } = await supabase
        .from('checklists')
        .insert({
          project_id: projectId,
          phase: checklistForm.phase,
          title: checklistForm.title,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const defaultItems = getDefaultItems(checklistForm.phase);
      if (defaultItems.length > 0) {
        const { error: itemsError } = await supabase
          .from('checklist_items')
          .insert(
            defaultItems.map((item, index) => ({
              checklist_id: data.id,
              description: item,
              order_index: index,
            }))
          );

        if (itemsError) throw itemsError;
      }

      await loadChecklists();
      setShowAddModal(false);
      setChecklistForm({ phase: 'acquisition', title: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add checklist');
    }
  };

  const handleToggleItem = async (item: ChecklistItem) => {
    try {
      const { error: updateError } = await supabase
        .from('checklist_items')
        .update({
          is_completed: !item.is_completed,
          completed_at: !item.is_completed ? new Date().toISOString() : null,
        })
        .eq('id', item.id);

      if (updateError) throw updateError;
      await loadChecklists();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update item');
    }
  };

  const handleDeleteChecklist = async (id: string) => {
    if (!confirm('Delete this checklist?')) return;

    try {
      const { error: deleteError } = await supabase
        .from('checklists')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await loadChecklists();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete checklist');
    }
  };

  const getDefaultItems = (phase: string): string[] => {
    const defaults: Record<string, string[]> = {
      acquisition: [
        'Property inspection completed',
        'Title search completed',
        'Purchase agreement signed',
        'Financing secured',
        'Insurance obtained',
        'Closing completed',
      ],
      renovation: [
        'Permits obtained',
        'Contractors hired',
        'Materials ordered',
        'Demolition completed',
        'Rough-in inspections passed',
        'Final inspections passed',
      ],
      listing: [
        'Property cleaned',
        'Professional photos taken',
        'Listing created',
        'Open houses scheduled',
        'Marketing materials prepared',
      ],
      closing: [
        'Offer accepted',
        'Home inspection completed',
        'Appraisal completed',
        'Final walkthrough scheduled',
        'Closing documents signed',
      ],
    };
    return defaults[phase] || [];
  };

  const getPhaseColor = (phase: string): string => {
    const colors: Record<string, string> = {
      acquisition: 'bg-blue-100 text-blue-700 border-blue-300',
      renovation: 'bg-orange-100 text-orange-700 border-orange-300',
      listing: 'bg-green-100 text-green-700 border-green-300',
      closing: 'bg-purple-100 text-purple-700 border-purple-300',
    };
    return colors[phase] || 'bg-gray-100 text-gray-700 border-gray-300';
  };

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
        <h2 className="text-2xl font-bold text-gray-800">Checklists</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Checklist
        </button>
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

      {checklists.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <CheckSquare className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-600">No checklists yet</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {checklists.map((checklist) => {
            const completedCount = checklist.items.filter(i => i.is_completed).length;
            const totalCount = checklist.items.length;
            const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

            return (
              <div key={checklist.id} className={`bg-white border-2 rounded-lg p-6 ${getPhaseColor(checklist.phase)}`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-xl font-bold text-gray-800">{checklist.title}</h3>
                      <span className={`text-xs px-2 py-1 rounded font-medium ${getPhaseColor(checklist.phase)}`}>
                        {checklist.phase}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {completedCount} of {totalCount} completed ({Math.round(progress)}%)
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteChecklist(checklist.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="space-y-2">
                  {checklist.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 p-3 bg-white/50 rounded-lg hover:bg-white/80 transition-colors"
                    >
                      <button
                        onClick={() => handleToggleItem(item)}
                        className="mt-0.5 flex-shrink-0"
                      >
                        {item.is_completed ? (
                          <CheckSquare className="w-5 h-5 text-green-600" />
                        ) : (
                          <Square className="w-5 h-5 text-gray-400" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${item.is_completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                          {item.description}
                        </p>
                        {item.is_completed && item.completed_at && (
                          <p className="text-xs text-gray-500 mt-1">
                            Completed {new Date(item.completed_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-800 mb-4">New Checklist</h3>

            <form onSubmit={handleAddChecklist} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phase</label>
                <select
                  value={checklistForm.phase}
                  onChange={(e) => setChecklistForm({ ...checklistForm, phase: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="acquisition">Acquisition</option>
                  <option value="renovation">Renovation</option>
                  <option value="listing">Listing</option>
                  <option value="closing">Closing</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={checklistForm.title}
                  onChange={(e) => setChecklistForm({ ...checklistForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Checklist title"
                  required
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
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
