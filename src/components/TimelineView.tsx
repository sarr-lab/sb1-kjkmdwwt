import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X, Calendar, Filter, Download } from 'lucide-react';
import { exportTimelineToCSV } from '../utils/export';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type TimelineTask = Database['public']['Tables']['timeline_tasks']['Row'];

interface TimelineViewProps {
  projectId: string;
}

export default function TimelineView({ projectId }: TimelineViewProps) {
  const [tasks, setTasks] = useState<TimelineTask[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<TimelineTask[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<'all' | 'upcoming' | 'overdue' | 'current'>('all');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    start_date: '',
    end_date: '',
    status: 'not_started',
    depends_on: null as string | null,
  });

  useEffect(() => {
    loadTasks();
  }, [projectId]);

  useEffect(() => {
    applyFilters();
  }, [tasks, filterStatus, filterDateRange]);

  const applyFilters = () => {
    let filtered = [...tasks];

    if (filterStatus !== 'all') {
      filtered = filtered.filter(task => task.status === filterStatus);
    }

    const today = new Date().toISOString().split('T')[0];

    if (filterDateRange === 'upcoming') {
      filtered = filtered.filter(task => task.start_date && task.start_date > today);
    } else if (filterDateRange === 'overdue') {
      filtered = filtered.filter(task =>
        task.end_date && task.end_date < today && task.status !== 'completed'
      );
    } else if (filterDateRange === 'current') {
      filtered = filtered.filter(task =>
        task.start_date && task.end_date &&
        task.start_date <= today && task.end_date >= today
      );
    }

    setFilteredTasks(filtered);
  };

  const loadTasks = async () => {
    const { data, error } = await supabase
      .from('timeline_tasks')
      .select('*')
      .eq('project_id', projectId)
      .order('order_index', { ascending: true });

    if (error) {
      console.error('Error loading tasks:', error);
    } else if (data) {
      setTasks(data);
    }
  };

  const handleAdd = async () => {
    const { error } = await supabase
      .from('timeline_tasks')
      .insert({
        project_id: projectId,
        ...formData,
        order_index: tasks.length,
      });

    if (error) {
      console.error('Error adding task:', error);
    } else {
      setIsAdding(false);
      setFormData({
        name: '',
        description: '',
        start_date: '',
        end_date: '',
        status: 'not_started',
        depends_on: null,
      });
      loadTasks();
    }
  };

  const handleUpdate = async (id: string) => {
    const { error } = await supabase
      .from('timeline_tasks')
      .update(formData)
      .eq('id', id);

    if (error) {
      console.error('Error updating task:', error);
    } else {
      setEditingId(null);
      loadTasks();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('timeline_tasks')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting task:', error);
    } else {
      loadTasks();
    }
  };

  const startEdit = (task: TimelineTask) => {
    setEditingId(task.id);
    setFormData({
      name: task.name,
      description: task.description,
      start_date: task.start_date || '',
      end_date: task.end_date || '',
      status: task.status,
      depends_on: task.depends_on,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      start_date: '',
      end_date: '',
      status: 'not_started',
      depends_on: null,
    });
  };

  const getTaskDuration = (task: TimelineTask) => {
    if (!task.start_date || !task.end_date) return null;
    const start = new Date(task.start_date);
    const end = new Date(task.end_date);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const getTimelinePosition = (task: TimelineTask) => {
    if (!task.start_date || !task.end_date) return null;

    const allDates = tasks
      .filter(t => t.start_date && t.end_date)
      .flatMap(t => [new Date(t.start_date!), new Date(t.end_date!)]);

    if (allDates.length === 0) return null;

    const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));
    const totalDays = Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24)) || 1;

    const taskStart = new Date(task.start_date);
    const taskEnd = new Date(task.end_date);
    const startOffset = Math.ceil((taskStart.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
    const duration = Math.ceil((taskEnd.getTime() - taskStart.getTime()) / (1000 * 60 * 60 * 24)) || 1;

    const left = (startOffset / totalDays) * 100;
    const width = (duration / totalDays) * 100;

    return { left: `${left}%`, width: `${width}%` };
  };

  const getDependencyTask = (task: TimelineTask) => {
    if (!task.depends_on) return null;
    return tasks.find(t => t.id === task.depends_on);
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-xl font-bold text-slate-900">Chronologie des Travaux</h3>
        <div className="flex gap-2">
          <button
            onClick={() => exportTimelineToCSV(filteredTasks, 'Projet')}
            disabled={filteredTasks.length === 0}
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
            Ajouter une tâche
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-slate-600" />
          <h4 className="font-medium text-slate-900">Filtres</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <option value="not_started">Non démarré</option>
              <option value="in_progress">En cours</option>
              <option value="completed">Complété</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Période
            </label>
            <select
              value={filterDateRange}
              onChange={(e) => setFilterDateRange(e.target.value as any)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Toutes les dates</option>
              <option value="current">En cours actuellement</option>
              <option value="upcoming">À venir</option>
              <option value="overdue">En retard</option>
            </select>
          </div>
        </div>
        <p className="text-sm text-slate-600 mt-3">
          {filteredTasks.length} tâche{filteredTasks.length !== 1 ? 's' : ''} affichée{filteredTasks.length !== 1 ? 's' : ''}
        </p>
      </div>

      {isAdding && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h4 className="font-semibold text-slate-900 mb-4">Nouvelle tâche</h4>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Nom de la tâche
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: Installation de la plomberie"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Description..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Date de début
              </label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Date de fin
              </label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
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
                <option value="not_started">Non commencé</option>
                <option value="in_progress">En cours</option>
                <option value="completed">Complété</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Dépend de
              </label>
              <select
                value={formData.depends_on || ''}
                onChange={(e) => setFormData({ ...formData, depends_on: e.target.value || null })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Aucune dépendance</option>
                {tasks.map(task => (
                  <option key={task.id} value={task.id}>{task.name}</option>
                ))}
              </select>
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
                  name: '',
                  description: '',
                  start_date: '',
                  end_date: '',
                  status: 'not_started',
                  depends_on: null,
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

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold text-slate-900">Vue Gantt</h4>
          {filteredTasks.length > 0 && (
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-slate-200 rounded"></div>
                <span className="text-slate-600">Non démarré</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-slate-600">En cours</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span className="text-slate-600">Complété</span>
              </div>
            </div>
          )}
        </div>
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <p className="text-center text-slate-500 py-8">
              {tasks.length === 0 ? 'Aucune tâche pour le moment' : 'Aucune tâche pour ces filtres'}
            </p>
          ) : (
            filteredTasks.map((task) => {
              const position = getTimelinePosition(task);
              const duration = getTaskDuration(task);
              const dependsOn = getDependencyTask(task);

              return (
                <div key={task.id} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-slate-900">{task.name}</span>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                          task.status === 'not_started' ? 'bg-slate-100 text-slate-700' :
                          task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {task.status === 'not_started' ? 'Non commencé' :
                           task.status === 'in_progress' ? 'En cours' :
                           'Complété'}
                        </span>
                      </div>
                      {dependsOn && (
                        <p className="text-xs text-slate-500">
                          Dépend de: {dependsOn.name}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      {task.start_date && task.end_date && (
                        <>
                          <Calendar className="w-4 h-4" />
                          <span>
                            {new Date(task.start_date).toLocaleDateString('fr-CA')} - {new Date(task.end_date).toLocaleDateString('fr-CA')}
                          </span>
                          {duration && <span className="text-slate-500">({duration} jours)</span>}
                        </>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(task)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {position && (
                    <div className="h-8 bg-slate-100 rounded-lg relative overflow-hidden shadow-inner">
                      <div
                        className={`absolute top-1 bottom-1 rounded shadow-sm transition-all ${
                          task.status === 'completed' ? 'bg-gradient-to-r from-green-500 to-green-600' :
                          task.status === 'in_progress' ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
                          'bg-gradient-to-r from-slate-300 to-slate-400'
                        }`}
                        style={{
                          left: position.left,
                          width: position.width,
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {editingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6">
            <h4 className="font-semibold text-slate-900 mb-4">Modifier la tâche</h4>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nom de la tâche
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Date de début
                </label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Date de fin
                </label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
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
                  <option value="not_started">Non commencé</option>
                  <option value="in_progress">En cours</option>
                  <option value="completed">Complété</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Dépend de
                </label>
                <select
                  value={formData.depends_on || ''}
                  onChange={(e) => setFormData({ ...formData, depends_on: e.target.value || null })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Aucune dépendance</option>
                  {tasks.filter(t => t.id !== editingId).map(task => (
                    <option key={task.id} value={task.id}>{task.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleUpdate(editingId)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                <Check className="w-4 h-4" />
                Enregistrer
              </button>
              <button
                onClick={cancelEdit}
                className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
              >
                <X className="w-4 h-4" />
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
