import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { TrendingUp, TrendingDown, Plus, Trash2, DollarSign, Calendar } from 'lucide-react';
import { Database } from '../lib/database.types';
import ErrorMessage from './ErrorMessage';

type CashFlow = Database['public']['Tables']['cash_flows']['Row'];
type PaymentSchedule = Database['public']['Tables']['payment_schedules']['Row'];

interface CashFlowViewProps {
  projectId: string;
}

export default function CashFlowView({ projectId }: CashFlowViewProps) {
  const [cashFlows, setCashFlows] = useState<CashFlow[]>([]);
  const [paymentSchedules, setPaymentSchedules] = useState<PaymentSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'cashflow' | 'payments'>('cashflow');
  const [showAddModal, setShowAddModal] = useState(false);
  const [cashFlowForm, setCashFlowForm] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    amount: '',
    type: 'expense' as 'income' | 'expense',
    category: '',
    is_projected: false,
  });
  const [paymentForm, setPaymentForm] = useState({
    payment_date: new Date().toISOString().split('T')[0],
    amount: '',
    principal: '',
    interest: '',
    note: '',
  });

  useEffect(() => {
    loadData();
  }, [projectId]);

  const loadData = async () => {
    try {
      setError(null);
      const [cashFlowRes, paymentRes] = await Promise.all([
        supabase
          .from('cash_flows')
          .select('*')
          .eq('project_id', projectId)
          .order('date', { ascending: false }),
        supabase
          .from('payment_schedules')
          .select('*')
          .eq('project_id', projectId)
          .order('payment_date', { ascending: true }),
      ]);

      if (cashFlowRes.error) throw cashFlowRes.error;
      if (paymentRes.error) throw paymentRes.error;

      setCashFlows(cashFlowRes.data || []);
      setPaymentSchedules(paymentRes.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCashFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const { error: insertError } = await supabase
        .from('cash_flows')
        .insert({
          project_id: projectId,
          date: cashFlowForm.date,
          description: cashFlowForm.description,
          amount: parseFloat(cashFlowForm.amount),
          type: cashFlowForm.type,
          category: cashFlowForm.category,
          is_projected: cashFlowForm.is_projected,
        });

      if (insertError) throw insertError;

      await loadData();
      setShowAddModal(false);
      setCashFlowForm({
        date: new Date().toISOString().split('T')[0],
        description: '',
        amount: '',
        type: 'expense',
        category: '',
        is_projected: false,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add cash flow');
    }
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const amount = parseFloat(paymentForm.amount);
      const principal = parseFloat(paymentForm.principal || '0');
      const interest = parseFloat(paymentForm.interest || '0');

      const lastPayment = paymentSchedules[paymentSchedules.length - 1];
      const balance = lastPayment ? lastPayment.balance - principal : 0;

      const { error: insertError } = await supabase
        .from('payment_schedules')
        .insert({
          project_id: projectId,
          payment_date: paymentForm.payment_date,
          amount,
          principal,
          interest,
          balance,
          note: paymentForm.note,
        });

      if (insertError) throw insertError;

      await loadData();
      setShowAddModal(false);
      setPaymentForm({
        payment_date: new Date().toISOString().split('T')[0],
        amount: '',
        principal: '',
        interest: '',
        note: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add payment');
    }
  };

  const handleDeleteCashFlow = async (id: string) => {
    if (!confirm('Delete this cash flow entry?')) return;

    try {
      const { error: deleteError } = await supabase
        .from('cash_flows')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete cash flow');
    }
  };

  const handleDeletePayment = async (id: string) => {
    if (!confirm('Delete this payment?')) return;

    try {
      const { error: deleteError } = await supabase
        .from('payment_schedules')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete payment');
    }
  };

  const handleMarkPaid = async (payment: PaymentSchedule) => {
    try {
      const { error: updateError } = await supabase
        .from('payment_schedules')
        .update({ status: 'paid' })
        .eq('id', payment.id);

      if (updateError) throw updateError;
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update payment');
    }
  };

  const totalIncome = cashFlows
    .filter(cf => cf.type === 'income' && !cf.is_projected)
    .reduce((sum, cf) => sum + cf.amount, 0);

  const totalExpenses = cashFlows
    .filter(cf => cf.type === 'expense' && !cf.is_projected)
    .reduce((sum, cf) => sum + cf.amount, 0);

  const projectedIncome = cashFlows
    .filter(cf => cf.type === 'income' && cf.is_projected)
    .reduce((sum, cf) => sum + cf.amount, 0);

  const projectedExpenses = cashFlows
    .filter(cf => cf.type === 'expense' && cf.is_projected)
    .reduce((sum, cf) => sum + cf.amount, 0);

  const netCashFlow = totalIncome - totalExpenses;
  const projectedNetCashFlow = (totalIncome + projectedIncome) - (totalExpenses + projectedExpenses);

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
        <h2 className="text-2xl font-bold text-gray-800">Financial Management</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Entry
        </button>
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-green-700">Total Income</span>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-2xl font-bold text-green-800">${totalIncome.toLocaleString()}</div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg border border-red-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-red-700">Total Expenses</span>
            <TrendingDown className="w-5 h-5 text-red-600" />
          </div>
          <div className="text-2xl font-bold text-red-800">${totalExpenses.toLocaleString()}</div>
        </div>

        <div className={`bg-gradient-to-br p-4 rounded-lg border ${netCashFlow >= 0 ? 'from-blue-50 to-blue-100 border-blue-200' : 'from-orange-50 to-orange-100 border-orange-200'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm font-medium ${netCashFlow >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>Net Cash Flow</span>
            <DollarSign className={`w-5 h-5 ${netCashFlow >= 0 ? 'text-blue-600' : 'text-orange-600'}`} />
          </div>
          <div className={`text-2xl font-bold ${netCashFlow >= 0 ? 'text-blue-800' : 'text-orange-800'}`}>
            ${netCashFlow.toLocaleString()}
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-purple-700">Projected Net</span>
            <Calendar className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-purple-800">${projectedNetCashFlow.toLocaleString()}</div>
        </div>
      </div>

      <div className="border-b border-gray-200">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('cashflow')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'cashflow'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            Cash Flow Entries
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'payments'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            Payment Schedule
          </button>
        </div>
      </div>

      {activeTab === 'cashflow' ? (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Description</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Category</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Type</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Amount</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {cashFlows.map((cf) => (
                <tr key={cf.id} className={cf.is_projected ? 'bg-yellow-50' : ''}>
                  <td className="px-4 py-3 text-sm text-gray-800">
                    {new Date(cf.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800">
                    {cf.description}
                    {cf.is_projected && (
                      <span className="ml-2 text-xs px-2 py-0.5 bg-yellow-200 text-yellow-800 rounded">
                        Projected
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{cf.category}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      cf.type === 'income'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {cf.type}
                    </span>
                  </td>
                  <td className={`px-4 py-3 text-sm text-right font-semibold ${
                    cf.type === 'income' ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {cf.type === 'income' ? '+' : '-'}${cf.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDeleteCashFlow(cf.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {cashFlows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No cash flow entries yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Payment Date</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Amount</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Principal</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Interest</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Balance</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paymentSchedules.map((payment) => (
                <tr key={payment.id}>
                  <td className="px-4 py-3 text-sm text-gray-800">
                    {new Date(payment.payment_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-gray-800">
                    ${payment.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-gray-600">
                    ${payment.principal.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-gray-600">
                    ${payment.interest.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-gray-800">
                    ${payment.balance.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      payment.status === 'paid'
                        ? 'bg-green-100 text-green-700'
                        : payment.status === 'overdue'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {payment.status === 'pending' && (
                        <button
                          onClick={() => handleMarkPaid(payment)}
                          className="text-xs px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                        >
                          Mark Paid
                        </button>
                      )}
                      <button
                        onClick={() => handleDeletePayment(payment.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paymentSchedules.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    No payment schedule yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              {activeTab === 'cashflow' ? 'Add Cash Flow Entry' : 'Add Payment'}
            </h3>

            {activeTab === 'cashflow' ? (
              <form onSubmit={handleAddCashFlow} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={cashFlowForm.date}
                    onChange={(e) => setCashFlowForm({ ...cashFlowForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={cashFlowForm.description}
                    onChange={(e) => setCashFlowForm({ ...cashFlowForm, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={cashFlowForm.category}
                    onChange={(e) => setCashFlowForm({ ...cashFlowForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Materials, Labor, Sale"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={cashFlowForm.type}
                    onChange={(e) => setCashFlowForm({ ...cashFlowForm, type: e.target.value as 'income' | 'expense' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={cashFlowForm.amount}
                    onChange={(e) => setCashFlowForm({ ...cashFlowForm, amount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={cashFlowForm.is_projected}
                    onChange={(e) => setCashFlowForm({ ...cashFlowForm, is_projected: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <label className="ml-2 text-sm text-gray-700">This is a projection</label>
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
                    Add Entry
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleAddPayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
                  <input
                    type="date"
                    value={paymentForm.payment_date}
                    onChange={(e) => setPaymentForm({ ...paymentForm, payment_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Principal</label>
                  <input
                    type="number"
                    step="0.01"
                    value={paymentForm.principal}
                    onChange={(e) => setPaymentForm({ ...paymentForm, principal: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Interest</label>
                  <input
                    type="number"
                    step="0.01"
                    value={paymentForm.interest}
                    onChange={(e) => setPaymentForm({ ...paymentForm, interest: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
                  <input
                    type="text"
                    value={paymentForm.note}
                    onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Optional note"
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
                    Add Payment
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
