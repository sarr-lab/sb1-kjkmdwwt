import { Building2, Trash2 } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];

interface ProjectListProps {
  projects: Project[];
  selectedProject: Project | null;
  onSelectProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  deleteConfirm: string | null;
  setDeleteConfirm: (id: string | null) => void;
}

export default function ProjectList({ projects, selectedProject, onSelectProject, onDeleteProject, deleteConfirm, setDeleteConfirm }: ProjectListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning':
        return 'bg-slate-100 text-slate-700';
      case 'in_progress':
        return 'bg-blue-100 text-blue-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'planning':
        return 'Planification';
      case 'in_progress':
        return 'En cours';
      case 'completed':
        return 'Complété';
      default:
        return status;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {projects.length === 0 ? (
        <div className="p-6 text-center text-slate-500">
          <p className="text-sm">Aucun projet pour le moment</p>
        </div>
      ) : (
        <div className="p-3 space-y-2">
          {projects.map((project) => (
            <div
              key={project.id}
              className={`relative rounded-lg transition-all ${
                selectedProject?.id === project.id
                  ? 'bg-blue-50 border-2 border-blue-200 shadow-sm'
                  : 'bg-white border-2 border-transparent hover:border-slate-200 hover:shadow-sm'
              }`}
            >
              {deleteConfirm === project.id ? (
                <div className="p-4">
                  <p className="text-sm text-slate-900 font-medium mb-3">
                    Confirmer la suppression ?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onDeleteProject(project.id)}
                      className="flex-1 px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Supprimer
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="flex-1 px-3 py-2 bg-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-300 transition-colors"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => onSelectProject(project)}
                    className="w-full text-left p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        selectedProject?.id === project.id ? 'bg-blue-100' : 'bg-slate-100'
                      }`}>
                        <Building2 className={`w-5 h-5 ${
                          selectedProject?.id === project.id ? 'text-blue-600' : 'text-slate-600'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate mb-1">
                          {project.name}
                        </h3>
                        <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getStatusColor(project.status)}`}>
                          {getStatusLabel(project.status)}
                        </span>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteConfirm(project.id);
                    }}
                    className="absolute top-2 right-2 p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Supprimer le projet"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
