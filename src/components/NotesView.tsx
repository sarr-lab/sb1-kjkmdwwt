import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X, FileText, Tag } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Note {
  id: string;
  project_id: string;
  title: string;
  content: string;
  category: string;
  created_at: string;
  updated_at: string;
}

interface NotesViewProps {
  projectId: string;
}

const CATEGORIES = [
  'Général',
  'Important',
  'Entrepreneurs',
  'Permis',
  'Inspections',
  'Budget',
  'Matériaux',
  'Idées',
  'Autre',
];

export default function NotesView({ projectId }: NotesViewProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: CATEGORIES[0],
  });

  useEffect(() => {
    loadNotes();
  }, [projectId]);

  useEffect(() => {
    applyFilter();
  }, [notes, filterCategory]);

  const applyFilter = () => {
    if (filterCategory === 'all') {
      setFilteredNotes(notes);
    } else {
      setFilteredNotes(notes.filter(note => note.category === filterCategory));
    }
  };

  const loadNotes = async () => {
    const { data } = await supabase
      .from('project_notes')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    if (data) {
      setNotes(data);
    }
  };

  const handleAdd = async () => {
    if (!formData.title.trim()) return;

    const { error } = await supabase
      .from('project_notes')
      .insert({
        project_id: projectId,
        title: formData.title,
        content: formData.content,
        category: formData.category,
      });

    if (error) {
      console.error('Error adding note:', error);
    } else {
      setIsAdding(false);
      setFormData({
        title: '',
        content: '',
        category: CATEGORIES[0],
      });
      loadNotes();
    }
  };

  const handleUpdate = async (id: string) => {
    const { error } = await supabase
      .from('project_notes')
      .update({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      console.error('Error updating note:', error);
    } else {
      setEditingId(null);
      loadNotes();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('project_notes')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting note:', error);
    } else {
      loadNotes();
    }
  };

  const startEdit = (note: Note) => {
    setEditingId(note.id);
    setFormData({
      title: note.title,
      content: note.content,
      category: note.category,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      title: '',
      content: '',
      category: CATEGORIES[0],
    });
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Général': 'bg-slate-100 text-slate-700',
      'Important': 'bg-red-100 text-red-700',
      'Entrepreneurs': 'bg-blue-100 text-blue-700',
      'Permis': 'bg-yellow-100 text-yellow-700',
      'Inspections': 'bg-orange-100 text-orange-700',
      'Budget': 'bg-green-100 text-green-700',
      'Matériaux': 'bg-purple-100 text-purple-700',
      'Idées': 'bg-pink-100 text-pink-700',
      'Autre': 'bg-slate-100 text-slate-700',
    };
    return colors[category] || colors['Autre'];
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Notes du projet</h3>
          <p className="text-sm text-slate-600">Documentation, remarques et informations importantes</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          <Plus className="w-4 h-4" />
          Nouvelle note
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Tag className="w-4 h-4 text-slate-600" />
          <h4 className="font-medium text-slate-900">Filtrer par catégorie</h4>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              filterCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Toutes ({notes.length})
          </button>
          {CATEGORIES.map(cat => {
            const count = notes.filter(n => n.category === cat).length;
            if (count === 0) return null;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  filterCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {isAdding && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h4 className="font-semibold text-slate-900 mb-4">Nouvelle note</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Titre
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Titre de la note..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Catégorie
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Contenu
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-32"
                placeholder="Détails de la note..."
              />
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
                    title: '',
                    content: '',
                    category: CATEGORIES[0],
                  });
                }}
                className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
              >
                <X className="w-4 h-4" />
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {filteredNotes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">
              {notes.length === 0 ? 'Aucune note pour ce projet' : 'Aucune note dans cette catégorie'}
            </p>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <div key={note.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              {editingId === note.id ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm min-h-24"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdate(note.id)}
                      className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      <Check className="w-3 h-3" />
                      Sauvegarder
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="flex items-center gap-1 px-3 py-1 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors text-sm"
                    >
                      <X className="w-3 h-3" />
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-slate-900">{note.title}</h4>
                        <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(note.category)}`}>
                          {note.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {new Date(note.created_at).toLocaleDateString('fr-CA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => startEdit(note)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(note.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {note.content && (
                    <p className="text-slate-700 whitespace-pre-wrap">{note.content}</p>
                  )}
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
