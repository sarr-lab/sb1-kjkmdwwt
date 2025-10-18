import { supabase } from '../lib/supabase';

export async function exportProjectSummary(projectId: string, projectName: string) {
  const [projectRes, budgetRes, tasksRes, contractorsRes, notesRes] = await Promise.all([
    supabase.from('projects').select('*').eq('id', projectId).single(),
    supabase.from('budget_items').select('*').eq('project_id', projectId),
    supabase.from('timeline_tasks').select('*').eq('project_id', projectId),
    supabase.from('contractors').select('*'),
    supabase.from('project_notes').select('*').eq('project_id', projectId),
  ]);

  const project = projectRes.data;
  const budgetItems = budgetRes.data || [];
  const tasks = tasksRes.data || [];
  const notes = notesRes.data || [];

  if (!project) return;

  const totalBudget = budgetItems.reduce((sum, item) => sum + item.planned_cost, 0);
  const totalSpent = budgetItems.reduce((sum, item) => sum + item.actual_cost, 0);
  const variance = totalSpent - totalBudget;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const totalInvestment = project.purchase_price + totalBudget;
  const estimatedProfit = project.target_sale_price - totalInvestment;
  const roi = totalInvestment > 0 ? ((estimatedProfit / totalInvestment) * 100).toFixed(2) : '0';

  const summary = `
╔═══════════════════════════════════════════════════════════════════╗
║                   RAPPORT DE PROJET - FLIPMANAGER                  ║
╚═══════════════════════════════════════════════════════════════════╝

INFORMATIONS GÉNÉRALES
═══════════════════════════════════════════════════════════════════
Nom du projet: ${project.name}
Statut: ${project.status === 'planning' ? 'Planification' : project.status === 'in_progress' ? 'En cours' : 'Complété'}
Date de création: ${new Date(project.created_at).toLocaleDateString('fr-CA')}
${project.start_date ? `Date de début: ${new Date(project.start_date).toLocaleDateString('fr-CA')}` : ''}
${project.target_end_date ? `Date de fin prévue: ${new Date(project.target_end_date).toLocaleDateString('fr-CA')}` : ''}

FINANCES
═══════════════════════════════════════════════════════════════════
Prix d'achat: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(project.purchase_price)}
Budget rénovation: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(totalBudget)}
Dépensé à ce jour: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(totalSpent)}
Écart budget: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(variance)} ${variance > 0 ? '(Dépassement)' : variance < 0 ? '(Sous budget)' : ''}
Investissement total: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(totalInvestment)}

Prix de vente cible: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(project.target_sale_price)}
Profit estimé: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(estimatedProfit)}
ROI estimé: ${roi}%

BUDGET DÉTAILLÉ (${budgetItems.length} postes)
═══════════════════════════════════════════════════════════════════
${budgetItems.map(item => `
${item.category} - ${item.description}
  Statut: ${item.status === 'planned' ? 'Planifié' : item.status === 'in_progress' ? 'En cours' : 'Complété'}
  Prévu: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(item.planned_cost)}
  Réel: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(item.actual_cost)}
  Écart: ${new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(item.actual_cost - item.planned_cost)}
`).join('')}

CHRONOLOGIE (${tasks.length} tâches, ${completedTasks} complétées)
═══════════════════════════════════════════════════════════════════
${tasks.map(task => `
${task.name}
  Statut: ${task.status === 'not_started' ? 'Non démarré' : task.status === 'in_progress' ? 'En cours' : 'Complété'}
  ${task.start_date ? `Du ${new Date(task.start_date).toLocaleDateString('fr-CA')}` : ''} ${task.end_date ? `au ${new Date(task.end_date).toLocaleDateString('fr-CA')}` : ''}
  ${task.description || ''}
`).join('')}

NOTES (${notes.length})
═══════════════════════════════════════════════════════════════════
${notes.map(note => `
[${note.category}] ${note.title}
${note.content}
Créée le: ${new Date(note.created_at).toLocaleDateString('fr-CA')}
---
`).join('')}

═══════════════════════════════════════════════════════════════════
Rapport généré le ${new Date().toLocaleDateString('fr-CA')} à ${new Date().toLocaleTimeString('fr-CA')}
FlipManager - Gestion de projets immobiliers
═══════════════════════════════════════════════════════════════════
`;

  const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `rapport_${projectName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
