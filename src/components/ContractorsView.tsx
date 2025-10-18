import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X, Phone, Mail, FileText, Search, Download } from 'lucide-react';
import { exportContractorsToCSV } from '../utils/export';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Contractor = Database['public']['Tables']['contractors']['Row'];
type Submission = Database['public']['Tables']['contractor_submissions']['Row'];

interface ContractorsViewProps {
  projectId: string;
}

interface SubmissionWithContractor extends Submission {
  contractor?: Contractor;
}

const TRADES = [
  'Plombier',
  'Électricien',
  'Menuisier',
  'Peintre',
  'Couvreur',
  'Maçon',
  'Chauffagiste',
  'Paysagiste',
  'Général',
  'Autre',
];

export default function ContractorsView({ projectId }: ContractorsViewProps) {
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [filteredContractors, setFilteredContractors] = useState<Contractor[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionWithContractor[]>([]);
  const [activeView, setActiveView] = useState<'contractors' | 'submissions'>('contractors');
  const [isAddingContractor, setIsAddingContractor] = useState(false);
  const [isAddingSubmission, setIsAddingSubmission] = useState(false);
  const [editingContractorId, setEditingContractorId] = useState<string | null>(null);
  const [editingSubmissionId, setEditingSubmissionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTrade, setFilterTrade] = useState<string>('all');

  const [contractorForm, setContractorForm] = useState({
    name: '',
    company: '',
    trade: TRADES[0],
    phone: '',
    email: '',
    notes: '',
  });

  const [submissionForm, setSubmissionForm] = useState({
    contractor_id: '',
    category: '',
    bid_amount: 0,
    notes: '',
    submitted_date: new Date().toISOString().split('T')[0],
    status: 'pending',
  });

  useEffect(() => {
    loadContractors();
    loadSubmissions();
  }, [projectId]);

  useEffect(() => {
    applyFilters();
  }, [contractors, searchQuery, filterTrade]);

  const applyFilters = () => {
    let filtered = [...contractors];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(query) ||
        c.company.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query)
      );
    }

    if (filterTrade !== 'all') {
      filtered = filtered.filter(c => c.trade === filterTrade);
    }

    setFilteredContractors(filtered);
  };

  const loadContractors = async () => {
    const { data, error } = await supabase
      .from('contractors')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.error('Error loading contractors:', error);
    } else if (data) {
      setContractors(data);
    }
  };

  const loadSubmissions = async () => {
    const { data, error } = await supabase
      .from('contractor_submissions')
      .select('*, contractors(*)')
      .eq('project_id', projectId)
      .order('submitted_date', { ascending: false });

    if (error) {
      console.error('Error loading submissions:', error);
    } else if (data) {
      const submissionsWithContractor = data.map(sub => ({
        ...sub,
        contractor: Array.isArray(sub.contractors) ? sub.contractors[0] : sub.contractors,
      }));
      setSubmissions(submissionsWithContractor as SubmissionWithContractor[]);
    }
  };

  const handleAddContractor = async () => {
    const { error } = await supabase
      .from('contractors')
      .insert(contractorForm);

    if (error) {
      console.error('Error adding contractor:', error);
    } else {
      setIsAddingContractor(false);
      setContractorForm({
        name: '',
        company: '',
        trade: TRADES[0],
        phone: '',
        email: '',
        notes: '',
      });
      loadContractors();
    }
  };

  const handleUpdateContractor = async (id: string) => {
    const { error } = await supabase
      .from('contractors')
      .update(contractorForm)
      .eq('id', id);

    if (error) {
      console.error('Error updating contractor:', error);
    } else {
      setEditingContractorId(null);
      loadContractors();
    }
  };

  const handleDeleteContractor = async (id: string) => {
    const { error } = await supabase
      .from('contractors')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting contractor:', error);
    } else {
      loadContractors();
    }
  };

  const handleAddSubmission = async () => {
    const { error } = await supabase
      .from('contractor_submissions')
      .insert({
        project_id: projectId,
        ...submissionForm,
      });

    if (error) {
      console.error('Error adding submission:', error);
    } else {
      setIsAddingSubmission(false);
      setSubmissionForm({
        contractor_id: '',
        category: '',
        bid_amount: 0,
        notes: '',
        submitted_date: new Date().toISOString().split('T')[0],
        status: 'pending',
      });
      loadSubmissions();
    }
  };

  const handleUpdateSubmission = async (id: string) => {
    const { error } = await supabase
      .from('contractor_submissions')
      .update(submissionForm)
      .eq('id', id);

    if (error) {
      console.error('Error updating submission:', error);
    } else {
      setEditingSubmissionId(null);
      loadSubmissions();
    }
  };

  const handleDeleteSubmission = async (id: string) => {
    const { error } = await supabase
      .from('contractor_submissions')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting submission:', error);
    } else {
      loadSubmissions();
    }
  };

  const startEditContractor = (contractor: Contractor) => {
    setEditingContractorId(contractor.id);
    setContractorForm({
      name: contractor.name,
      company: contractor.company,
      trade: contractor.trade,
      phone: contractor.phone,
      email: contractor.email,
      notes: contractor.notes,
    });
  };

  const startEditSubmission = (submission: SubmissionWithContractor) => {
    setEditingSubmissionId(submission.id);
    setSubmissionForm({
      contractor_id: submission.contractor_id,
      category: submission.category,
      bid_amount: submission.bid_amount,
      notes: submission.notes,
      submitted_date: submission.submitted_date,
      status: submission.status,
    });
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveView('contractors')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'contractors'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            Entrepreneurs
          </button>
          <button
            onClick={() => setActiveView('submissions')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'submissions'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            Soumissions
          </button>
        </div>

        <div className="flex gap-2">
          {activeView === 'contractors' && (
            <button
              onClick={() => exportContractorsToCSV(filteredContractors, 'Projet')}
              disabled={filteredContractors.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Exporter CSV
            </button>
          )}
          {activeView === 'contractors' ? (
            <button
              onClick={() => setIsAddingContractor(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <Plus className="w-4 h-4" />
              Ajouter un entrepreneur
            </button>
          ) : (
            <button
              onClick={() => setIsAddingSubmission(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <Plus className="w-4 h-4" />
              Ajouter une soumission
            </button>
          )}
        </div>
      </div>

      {activeView === 'contractors' ? (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher par nom, entreprise, email..."
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <select
                  value={filterTrade}
                  onChange={(e) => setFilterTrade(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Tous les métiers</option>
                  {TRADES.map(trade => (
                    <option key={trade} value={trade}>{trade}</option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-3">
              {filteredContractors.length} entrepreneur{filteredContractors.length !== 1 ? 's' : ''} trouvé{filteredContractors.length !== 1 ? 's' : ''}
            </p>
          </div>

          {isAddingContractor && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h4 className="font-semibold text-slate-900 mb-4">Nouvel entrepreneur</h4>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Nom
                  </label>
                  <input
                    type="text"
                    value={contractorForm.name}
                    onChange={(e) => setContractorForm({ ...contractorForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Entreprise
                  </label>
                  <input
                    type="text"
                    value={contractorForm.company}
                    onChange={(e) => setContractorForm({ ...contractorForm, company: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Métier
                  </label>
                  <select
                    value={contractorForm.trade}
                    onChange={(e) => setContractorForm({ ...contractorForm, trade: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {TRADES.map(trade => (
                      <option key={trade} value={trade}>{trade}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    value={contractorForm.phone}
                    onChange={(e) => setContractorForm({ ...contractorForm, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Courriel
                  </label>
                  <input
                    type="email"
                    value={contractorForm.email}
                    onChange={(e) => setContractorForm({ ...contractorForm, email: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={contractorForm.notes}
                    onChange={(e) => setContractorForm({ ...contractorForm, notes: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleAddContractor}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  <Check className="w-4 h-4" />
                  Ajouter
                </button>
                <button
                  onClick={() => {
                    setIsAddingContractor(false);
                    setContractorForm({
                      name: '',
                      company: '',
                      trade: TRADES[0],
                      phone: '',
                      email: '',
                      notes: '',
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredContractors.length === 0 ? (
              <div className="col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
                {contractors.length === 0 ? 'Aucun entrepreneur pour le moment' : 'Aucun résultat pour cette recherche'}
              </div>
            ) : (
              filteredContractors.map(contractor => (
                <div key={contractor.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  {editingContractorId === contractor.id ? (
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={contractorForm.name}
                        onChange={(e) => setContractorForm({ ...contractorForm, name: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                      <input
                        type="text"
                        value={contractorForm.company}
                        onChange={(e) => setContractorForm({ ...contractorForm, company: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                      <select
                        value={contractorForm.trade}
                        onChange={(e) => setContractorForm({ ...contractorForm, trade: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      >
                        {TRADES.map(trade => (
                          <option key={trade} value={trade}>{trade}</option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        value={contractorForm.phone}
                        onChange={(e) => setContractorForm({ ...contractorForm, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                      <input
                        type="email"
                        value={contractorForm.email}
                        onChange={(e) => setContractorForm({ ...contractorForm, email: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateContractor(contractor.id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded text-sm"
                        >
                          <Check className="w-3 h-3" />
                          Enregistrer
                        </button>
                        <button
                          onClick={() => setEditingContractorId(null)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-sm"
                        >
                          <X className="w-3 h-3" />
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-semibold text-slate-900">{contractor.name}</h4>
                          {contractor.company && (
                            <p className="text-sm text-slate-600">{contractor.company}</p>
                          )}
                        </div>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                          {contractor.trade}
                        </span>
                      </div>

                      <div className="space-y-2 mb-4">
                        {contractor.phone && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Phone className="w-4 h-4" />
                            {contractor.phone}
                          </div>
                        )}
                        {contractor.email && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail className="w-4 h-4" />
                            {contractor.email}
                          </div>
                        )}
                        {contractor.notes && (
                          <div className="flex items-start gap-2 text-sm text-slate-600">
                            <FileText className="w-4 h-4 mt-0.5" />
                            <span className="flex-1">{contractor.notes}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 pt-4 border-t border-slate-200">
                        <button
                          onClick={() => startEditContractor(contractor)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm font-medium"
                        >
                          <Edit2 className="w-4 h-4" />
                          Modifier
                        </button>
                        <button
                          onClick={() => handleDeleteContractor(contractor.id)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                        >
                          <Trash2 className="w-4 h-4" />
                          Supprimer
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <>
          {isAddingSubmission && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h4 className="font-semibold text-slate-900 mb-4">Nouvelle soumission</h4>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Entrepreneur
                  </label>
                  <select
                    value={submissionForm.contractor_id}
                    onChange={(e) => setSubmissionForm({ ...submissionForm, contractor_id: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Sélectionner...</option>
                    {contractors.map(c => (
                      <option key={c.id} value={c.id}>{c.name} - {c.trade}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Catégorie
                  </label>
                  <input
                    type="text"
                    value={submissionForm.category}
                    onChange={(e) => setSubmissionForm({ ...submissionForm, category: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Montant
                  </label>
                  <input
                    type="number"
                    value={submissionForm.bid_amount}
                    onChange={(e) => setSubmissionForm({ ...submissionForm, bid_amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    value={submissionForm.submitted_date}
                    onChange={(e) => setSubmissionForm({ ...submissionForm, submitted_date: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Statut
                  </label>
                  <select
                    value={submissionForm.status}
                    onChange={(e) => setSubmissionForm({ ...submissionForm, status: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="pending">En attente</option>
                    <option value="accepted">Accepté</option>
                    <option value="rejected">Rejeté</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={submissionForm.notes}
                    onChange={(e) => setSubmissionForm({ ...submissionForm, notes: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleAddSubmission}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  <Check className="w-4 h-4" />
                  Ajouter
                </button>
                <button
                  onClick={() => {
                    setIsAddingSubmission(false);
                    setSubmissionForm({
                      contractor_id: '',
                      category: '',
                      bid_amount: 0,
                      notes: '',
                      submitted_date: new Date().toISOString().split('T')[0],
                      status: 'pending',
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

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Entrepreneur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Catégorie
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase">
                      Montant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {submissions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        Aucune soumission pour le moment
                      </td>
                    </tr>
                  ) : (
                    submissions.map(submission => (
                      <tr key={submission.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-slate-900">
                              {submission.contractor?.name || 'N/A'}
                            </div>
                            <div className="text-sm text-slate-500">
                              {submission.contractor?.trade || ''}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {submission.category}
                        </td>
                        <td className="px-6 py-4 text-right font-medium text-slate-900">
                          {new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(submission.bid_amount)}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {new Date(submission.submitted_date).toLocaleDateString('fr-CA')}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                            submission.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            submission.status === 'accepted' ? 'bg-green-100 text-green-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {submission.status === 'pending' ? 'En attente' :
                             submission.status === 'accepted' ? 'Accepté' :
                             'Rejeté'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => startEditSubmission(submission)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteSubmission(submission.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {editingSubmissionId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6">
            <h4 className="font-semibold text-slate-900 mb-4">Modifier la soumission</h4>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Entrepreneur
                </label>
                <select
                  value={submissionForm.contractor_id}
                  onChange={(e) => setSubmissionForm({ ...submissionForm, contractor_id: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionner...</option>
                  {contractors.map(c => (
                    <option key={c.id} value={c.id}>{c.name} - {c.trade}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Catégorie
                </label>
                <input
                  type="text"
                  value={submissionForm.category}
                  onChange={(e) => setSubmissionForm({ ...submissionForm, category: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Montant
                </label>
                <input
                  type="number"
                  value={submissionForm.bid_amount}
                  onChange={(e) => setSubmissionForm({ ...submissionForm, bid_amount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={submissionForm.submitted_date}
                  onChange={(e) => setSubmissionForm({ ...submissionForm, submitted_date: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Statut
                </label>
                <select
                  value={submissionForm.status}
                  onChange={(e) => setSubmissionForm({ ...submissionForm, status: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pending">En attente</option>
                  <option value="accepted">Accepté</option>
                  <option value="rejected">Rejeté</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Notes
                </label>
                <textarea
                  value={submissionForm.notes}
                  onChange={(e) => setSubmissionForm({ ...submissionForm, notes: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleUpdateSubmission(editingSubmissionId)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                <Check className="w-4 h-4" />
                Enregistrer
              </button>
              <button
                onClick={() => setEditingSubmissionId(null)}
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
