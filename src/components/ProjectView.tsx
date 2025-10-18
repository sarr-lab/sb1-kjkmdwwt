import ProjectOverview from './ProjectOverview';
import BudgetView from './BudgetView';
import TimelineView from './TimelineView';
import ContractorsView from './ContractorsView';
import NotesView from './NotesView';
import DocumentsView from './DocumentsView';
import PhotoGalleryView from './PhotoGalleryView';
import CashFlowView from './CashFlowView';
import MessagingView from './MessagingView';
import ChecklistsView from './ChecklistsView';
import AppointmentsView from './AppointmentsView';
import ComparablesView from './ComparablesView';
import AnalyticsView from './AnalyticsView';
import ActivityLogView from './ActivityLogView';
import PaymentView from './PaymentView';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];

interface ProjectViewProps {
  project: Project;
  activeTab: 'overview' | 'budget' | 'timeline' | 'contractors' | 'notes' | 'documents' | 'photos' | 'cashflow' | 'messages' | 'checklists' | 'appointments' | 'comparables' | 'analytics' | 'activity' | 'payments';
  onProjectUpdate: () => void;
}

export default function ProjectView({ project, activeTab, onProjectUpdate }: ProjectViewProps) {
  return (
    <div className="p-0 lg:p-8">
      {activeTab === 'overview' && (
        <ProjectOverview project={project} onProjectUpdate={onProjectUpdate} />
      )}
      {activeTab === 'budget' && (
        <BudgetView projectId={project.id} />
      )}
      {activeTab === 'timeline' && (
        <TimelineView projectId={project.id} />
      )}
      {activeTab === 'contractors' && (
        <ContractorsView projectId={project.id} />
      )}
      {activeTab === 'notes' && (
        <NotesView projectId={project.id} />
      )}
      {activeTab === 'documents' && (
        <DocumentsView projectId={project.id} />
      )}
      {activeTab === 'photos' && (
        <PhotoGalleryView projectId={project.id} />
      )}
      {activeTab === 'cashflow' && (
        <CashFlowView projectId={project.id} />
      )}
      {activeTab === 'messages' && (
        <MessagingView projectId={project.id} />
      )}
      {activeTab === 'checklists' && (
        <ChecklistsView projectId={project.id} />
      )}
      {activeTab === 'appointments' && (
        <AppointmentsView projectId={project.id} />
      )}
      {activeTab === 'comparables' && (
        <ComparablesView projectId={project.id} />
      )}
      {activeTab === 'analytics' && (
        <AnalyticsView projectId={project.id} />
      )}
      {activeTab === 'activity' && (
        <ActivityLogView projectId={project.id} />
      )}
      {activeTab === 'payments' && (
        <PaymentView projectId={project.id} />
      )}
    </div>
  );
}
