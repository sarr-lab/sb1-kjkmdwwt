export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportBudgetToCSV(items: any[], projectName: string) {
  const exportData = items.map(item => ({
    'Catégorie': item.category,
    'Description': item.description,
    'Coût prévu': item.planned_cost,
    'Coût réel': item.actual_cost,
    'Écart': item.actual_cost - item.planned_cost,
    'Statut': item.status === 'planned' ? 'Planifié' :
              item.status === 'in_progress' ? 'En cours' : 'Complété',
  }));

  exportToCSV(exportData, `budget_${projectName.replace(/\s+/g, '_')}`);
}

export function exportTimelineToCSV(tasks: any[], projectName: string) {
  const exportData = tasks.map(task => ({
    'Tâche': task.name,
    'Description': task.description || '',
    'Date début': task.start_date || '',
    'Date fin': task.end_date || '',
    'Statut': task.status === 'not_started' ? 'Non démarré' :
              task.status === 'in_progress' ? 'En cours' : 'Complété',
  }));

  exportToCSV(exportData, `chronologie_${projectName.replace(/\s+/g, '_')}`);
}

export function exportContractorsToCSV(contractors: any[], projectName: string) {
  const exportData = contractors.map(contractor => ({
    'Nom': contractor.name,
    'Entreprise': contractor.company,
    'Métier': contractor.trade,
    'Téléphone': contractor.phone,
    'Email': contractor.email,
    'Notes': contractor.notes || '',
  }));

  exportToCSV(exportData, `entrepreneurs_${projectName.replace(/\s+/g, '_')}`);
}
