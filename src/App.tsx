import { useState, useEffect } from 'react';
import { Home, DollarSign, Calendar, Users, Plus, AlertCircle, BarChart3, FileText, Camera, FileImage, TrendingUp, MessageSquare, CheckSquare, Clock, MapPin, Activity, Wrench, LogOut, User, Globe, Monitor, CreditCard, ChevronDown, ChevronUp, Crown, Zap } from 'lucide-react';
import { supabase } from './lib/supabase';
import ProjectList from './components/ProjectList';
import ProjectView from './components/ProjectView';
import Dashboard from './components/Dashboard';
import ToolsView from './components/ToolsView';
import WebAppView from './components/WebAppView';
import WebDemoView from './components/WebDemoView';
import InstallPrompt from './components/InstallPrompt';
import LandingPage from './components/LandingPage';
import { AuthProvider, useAuth } from './components/AuthProvider';
import AuthModal from './components/AuthModal';
import SubscriptionBadge from './components/SubscriptionBadge';
import UpgradeModal from './components/UpgradeModal';
import { useSubscription } from './hooks/useSubscription';
import type { Database } from './lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];

function AppContent() {
  const { user, profile, signOut } = useAuth();
  const { featureAccess, usage, subscription, incrementProjectCount } = useSubscription();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'overview' | 'budget' | 'timeline' | 'contractors' | 'notes' | 'documents' | 'photos' | 'cashflow' | 'messages' | 'checklists' | 'appointments' | 'comparables' | 'analytics' | 'activity' | 'payments' | 'tools' | 'webapp' | 'webdemo'>('dashboard');
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState('');
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  useEffect(() => {
    loadProjects();

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('payment_success') === 'true') {
      urlParams.delete('payment_success');
      urlParams.delete('session_id');
      const newUrl = `${window.location.pathname}${urlParams.toString() ? '?' + urlParams.toString() : ''}`;
      window.history.replaceState({}, '', newUrl);

      setError(null);
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'n') {
          e.preventDefault();
          setIsCreatingProject(true);
        } else if (e.key === 'd') {
          e.preventDefault();
          setActiveTab('dashboard');
          setSelectedProject(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const loadProjects = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading projects:', error);
    } else if (data) {
      setProjects(data);
    }
  };

  const createProject = async () => {
    if (!newProjectName.trim()) {
      setError('Le nom du projet est requis');
      setTimeout(() => setError(null), 3000);
      return;
    }

    if (!featureAccess.canCreateProject) {
      setUpgradeReason(`Vous avez atteint la limite de ${featureAccess.maxProjects} projets du plan gratuit. Passez à Pro pour des projets illimités!`);
      setShowUpgradeModal(true);
      setIsCreatingProject(false);
      return;
    }

    const { data, error: createError } = await supabase
      .from('projects')
      .insert({
        name: newProjectName,
        status: 'planning',
      })
      .select()
      .single();

    if (createError) {
      console.error('Error creating project:', createError);
      setError('Erreur lors de la création du projet');
      setTimeout(() => setError(null), 3000);
    } else if (data) {
      await incrementProjectCount();
      setProjects([data, ...projects]);
      setSelectedProject(data);
      setNewProjectName('');
      setIsCreatingProject(false);
      setError(null);
    }
  };

  const deleteProject = async (projectId: string) => {
    const { error: deleteError } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId);

    if (deleteError) {
      console.error('Error deleting project:', deleteError);
      setError('Erreur lors de la suppression du projet');
      setTimeout(() => setError(null), 3000);
    } else {
      setProjects(projects.filter(p => p.id !== projectId));
      if (selectedProject?.id === projectId) {
        setSelectedProject(null);
        setActiveTab('dashboard');
      }
      setDeleteConfirm(null);
    }
  };

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setActiveTab('overview');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <InstallPrompt />
      <div className="fixed bottom-4 right-4 bg-slate-900 text-white px-4 py-2 rounded-lg shadow-lg text-xs opacity-0 hover:opacity-100 transition-opacity z-50">
        <p className="font-semibold mb-1">Raccourcis clavier</p>
        <p>⌘/Ctrl + N : Nouveau projet</p>
        <p>⌘/Ctrl + D : Tableau de bord</p>
      </div>
      <div className="flex flex-col lg:flex-row h-screen">
        <aside className="w-full lg:w-80 bg-white shadow-lg border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col max-h-screen">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">FlipManager</h1>
                <p className="text-xs text-slate-500">Gestion de Projets</p>
              </div>
            </div>

            <div className="mb-4">
              <button
                onClick={() => setShowAccountMenu(!showAccountMenu)}
                className="w-full p-3 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-600" />
                    <div className="text-left">
                      <p className="text-sm font-medium text-slate-900 truncate max-w-[180px]">
                        {profile?.full_name || user.email}
                      </p>
                      <div className="mt-0.5">
                        <SubscriptionBadge />
                      </div>
                    </div>
                  </div>
                  {showAccountMenu ? (
                    <ChevronUp className="w-4 h-4 text-slate-600" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-600" />
                  )}
                </div>
              </button>

              {showAccountMenu && (
                <div className="mt-2 p-3 bg-white rounded-lg border border-slate-200 shadow-lg space-y-3">
                  {profile?.role === 'admin' && (
                    <div className="pb-2 border-b border-slate-200">
                      <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                        Administrateur
                      </span>
                    </div>
                  )}

                  {subscription?.plan_type === 'free' && usage && (
                    <div className="pb-2 border-b border-slate-200">
                      <p className="text-xs font-semibold text-slate-700 mb-2">Utilisation</p>
                      <div className="space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between">
                          <span>Projets</span>
                          <span className="font-medium">{usage.projects_count}/{featureAccess.maxProjects}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Stockage</span>
                          <span className="font-medium">{usage.storage_used_mb}/{featureAccess.maxStorageMB} MB</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {subscription?.plan_type === 'free' ? (
                      <button
                        onClick={() => {
                          setUpgradeReason('Débloquez toutes les fonctionnalités avec Pro!');
                          setShowUpgradeModal(true);
                          setShowAccountMenu(false);
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all text-sm font-medium shadow-sm"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        Passer à Pro
                      </button>
                    ) : subscription?.plan_type === 'pro' ? (
                      <button
                        onClick={() => {
                          setUpgradeReason('Passez à Enterprise pour bénéficier de toutes les fonctionnalités avancées!');
                          setShowUpgradeModal(true);
                          setShowAccountMenu(false);
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-lg hover:from-slate-800 hover:to-slate-900 transition-all text-sm font-medium shadow-sm"
                      >
                        <Crown className="w-4 h-4 text-yellow-400" />
                        Passer à Enterprise
                      </button>
                    ) : (
                      <div className="px-3 py-2 bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-lg text-center">
                        <div className="flex items-center justify-center gap-2 text-sm font-medium">
                          <Crown className="w-4 h-4 text-yellow-400" />
                          Plan Enterprise Actif
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => {
                        signOut();
                        setShowAccountMenu(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {isCreatingProject ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Nom du projet..."
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyDown={(e) => e.key === 'Enter' && createProject()}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={createProject}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Créer
                  </button>
                  <button
                    onClick={() => {
                      setIsCreatingProject(false);
                      setNewProjectName('');
                    }}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm font-medium"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsCreatingProject(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
              >
                <Plus className="w-5 h-5" />
                Nouveau Projet
              </button>
            )}
          </div>

          <ProjectList
            projects={projects}
            selectedProject={selectedProject}
            onSelectProject={handleSelectProject}
            onDeleteProject={deleteProject}
            deleteConfirm={deleteConfirm}
            setDeleteConfirm={setDeleteConfirm}
          />

          <div className="mt-auto border-t border-slate-200">
            {selectedProject && (
              <nav className="p-2 space-y-0.5 max-h-[240px] overflow-y-auto">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'overview'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Home className="w-3.5 h-3.5" />
                  Aperçu
                </button>
                <button
                  onClick={() => setActiveTab('budget')}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'budget'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  Budget
                </button>
                <button
                  onClick={() => setActiveTab('timeline')}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'timeline'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Chronologie
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasContractors) {
                      setUpgradeReason('Entrepreneurs');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('contractors');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'contractors'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasContractors
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Entrepreneurs
                  {!featureAccess.hasContractors && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasNotes) {
                      setUpgradeReason('Notes');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('notes');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'notes'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasNotes
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Notes
                  {!featureAccess.hasNotes && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasDocuments) {
                      setUpgradeReason('Documents');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('documents');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'documents'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasDocuments
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <FileImage className="w-3.5 h-3.5" />
                  Documents
                  {!featureAccess.hasDocuments && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasPhotos) {
                      setUpgradeReason('Photos');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('photos');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'photos'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasPhotos
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  Photos
                  {!featureAccess.hasPhotos && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasCashFlow) {
                      setUpgradeReason('Cash Flow');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('cashflow');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'cashflow'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasCashFlow
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Cash Flow
                  {!featureAccess.hasCashFlow && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasMessages) {
                      setUpgradeReason('Messages');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('messages');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'messages'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasMessages
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Messages
                  {!featureAccess.hasMessages && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasChecklists) {
                      setUpgradeReason('Checklists');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('checklists');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'checklists'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasChecklists
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  Checklists
                  {!featureAccess.hasChecklists && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasAppointments) {
                      setUpgradeReason('Rendez-vous');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('appointments');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'appointments'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasAppointments
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Rendez-vous
                  {!featureAccess.hasAppointments && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasComparables) {
                      setUpgradeReason('Comparables');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('comparables');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'comparables'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasComparables
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Comparables
                  {!featureAccess.hasComparables && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasAdvancedAnalytics) {
                      setUpgradeReason('Analytiques');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('analytics');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'analytics'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasAdvancedAnalytics
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  Analytiques
                  {!featureAccess.hasAdvancedAnalytics && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasActivity) {
                      setUpgradeReason('Activité');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('activity');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'activity'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasActivity
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  Activité
                  {!featureAccess.hasActivity && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
                <button
                  onClick={() => {
                    if (!featureAccess.hasPayments) {
                      setUpgradeReason('Paiements');
                      setShowUpgradeModal(true);
                    } else {
                      setActiveTab('payments');
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                    activeTab === 'payments'
                      ? 'bg-blue-100 text-blue-700'
                      : featureAccess.hasPayments
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Paiements
                  {!featureAccess.hasPayments && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
                </button>
              </nav>
            )}

            <div className="p-2 border-t border-slate-200 space-y-0.5">
              <button
                onClick={() => {
                  if (!featureAccess.hasTools) {
                    setUpgradeReason('Outils');
                    setShowUpgradeModal(true);
                  } else {
                    setActiveTab('tools');
                  }
                }}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                  activeTab === 'tools'
                    ? 'bg-blue-100 text-blue-700'
                    : featureAccess.hasTools
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 cursor-not-allowed'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                Outils
                {!featureAccess.hasTools && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
              </button>
              <button
                onClick={() => {
                  if (!featureAccess.hasWebApp) {
                    setUpgradeReason('Sites Web');
                    setShowUpgradeModal(true);
                  } else {
                    setActiveTab('webapp');
                  }
                }}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                  activeTab === 'webapp'
                    ? 'bg-blue-100 text-blue-700'
                    : featureAccess.hasWebApp
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 cursor-not-allowed'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                Sites Web
                {!featureAccess.hasWebApp && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
              </button>
              <button
                onClick={() => {
                  if (!featureAccess.hasWebDemo) {
                    setUpgradeReason('Démo Web');
                    setShowUpgradeModal(true);
                  } else {
                    setActiveTab('webdemo');
                  }
                }}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-medium transition-colors text-xs ${
                  activeTab === 'webdemo'
                    ? 'bg-blue-100 text-blue-700'
                    : featureAccess.hasWebDemo
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 cursor-not-allowed'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Démo Web
                {!featureAccess.hasWebDemo && <Crown className="w-3 h-3 ml-auto text-amber-500" />}
              </button>
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-hidden">
          <div className="h-full flex flex-col">
            <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-4 lg:py-6">
              <h2 className="text-xl lg:text-2xl font-bold text-slate-900">
                {activeTab === 'dashboard' ? 'Tous les projets' : selectedProject?.name || 'FlipManager'}
              </h2>
            </header>

            <div className="flex-1 overflow-auto p-4 lg:p-8">
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab !== 'dashboard' && activeTab !== 'tools' && activeTab !== 'webapp' && activeTab !== 'webdemo' && selectedProject && (
                <ProjectView project={selectedProject} activeTab={activeTab} />
              )}
              {activeTab === 'tools' && <ToolsView />}
              {activeTab === 'webapp' && <WebAppView />}
              {activeTab === 'webdemo' && <WebDemoView />}
            </div>
          </div>
        </main>
      </div>
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        reason={upgradeReason}
      />
    </div>
  );
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthModal />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate>
        <AppContent />
      </AuthGate>
    </AuthProvider>
  );
}
