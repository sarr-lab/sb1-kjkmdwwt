import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { BarChart3, TrendingUp, TrendingDown, DollarSign, AlertTriangle, Target, Lock } from 'lucide-react';
import { Database } from '../lib/database.types';
import { useSubscription } from '../hooks/useSubscription';
import ErrorMessage from './ErrorMessage';
import UpgradeModal from './UpgradeModal';

type Project = Database['public']['Tables']['projects']['Row'];
type BudgetItem = Database['public']['Tables']['budget_items']['Row'];
type TimelineTask = Database['public']['Tables']['timeline_tasks']['Row'];
type CashFlow = Database['public']['Tables']['cash_flows']['Row'];

interface AnalyticsViewProps {
  projectId: string;
}

interface ProjectAnalytics {
  totalBudget: number;
  totalSpent: number;
  budgetRemaining: number;
  budgetUtilization: number;
  tasksCompleted: number;
  tasksTotal: number;
  completionRate: number;
  estimatedROI: number;
  estimatedProfit: number;
  actualProfit: number;
  categoryBreakdown: { category: string; planned: number; actual: number }[];
  monthlySpending: { month: string; amount: number }[];
  tasksByStatus: { status: string; count: number }[];
  daysRemaining: number;
  budgetAlerts: string[];
}

export default function AnalyticsView({ projectId }: AnalyticsViewProps) {
  const { featureAccess } = useSubscription();
  const [analytics, setAnalytics] = useState<ProjectAnalytics | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, [projectId]);

  const loadAnalytics = async () => {
    try {
      setError(null);

      const [projectRes, budgetRes, tasksRes, cashFlowRes] = await Promise.all([
        supabase.from('projects').select('*').eq('id', projectId).single(),
        supabase.from('budget_items').select('*').eq('project_id', projectId),
        supabase.from('timeline_tasks').select('*').eq('project_id', projectId),
        supabase.from('cash_flows').select('*').eq('project_id', projectId).eq('is_projected', false),
      ]);

      if (projectRes.error) throw projectRes.error;
      if (budgetRes.error) throw budgetRes.error;
      if (tasksRes.error) throw tasksRes.error;
      if (cashFlowRes.error) throw cashFlowRes.error;

      const projectData = projectRes.data;
      const budgetItems = budgetRes.data || [];
      const tasks = tasksRes.data || [];
      const cashFlows = cashFlowRes.data || [];

      setProject(projectData);

      const totalBudget = budgetItems.reduce((sum, item) => sum + item.planned_cost, 0);
      const totalSpent = budgetItems.reduce((sum, item) => sum + item.actual_cost, 0);
      const budgetRemaining = totalBudget - totalSpent;
      const budgetUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

      const tasksCompleted = tasks.filter(t => t.status === 'completed').length;
      const tasksTotal = tasks.length;
      const completionRate = tasksTotal > 0 ? (tasksCompleted / tasksTotal) * 100 : 0;

      const estimatedProfit = projectData.target_sale_price - projectData.purchase_price - totalBudget;
      const actualProfit = projectData.target_sale_price - projectData.purchase_price - totalSpent;
      const estimatedROI = (projectData.purchase_price + totalBudget) > 0
        ? (estimatedProfit / (projectData.purchase_price + totalBudget)) * 100
        : 0;

      const categoryMap = new Map<string, { planned: number; actual: number }>();
      budgetItems.forEach(item => {
        const existing = categoryMap.get(item.category) || { planned: 0, actual: 0 };
        categoryMap.set(item.category, {
          planned: existing.planned + item.planned_cost,
          actual: existing.actual + item.actual_cost,
        });
      });
      const categoryBreakdown = Array.from(categoryMap.entries()).map(([category, values]) => ({
        category,
        ...values,
      }));

      const monthlyMap = new Map<string, number>();
      cashFlows.forEach(cf => {
        if (cf.type === 'expense') {
          const month = new Date(cf.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
          monthlyMap.set(month, (monthlyMap.get(month) || 0) + cf.amount);
        }
      });
      const monthlySpending = Array.from(monthlyMap.entries())
        .map(([month, amount]) => ({ month, amount }))
        .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

      const statusMap = new Map<string, number>();
      tasks.forEach(task => {
        statusMap.set(task.status, (statusMap.get(task.status) || 0) + 1);
      });
      const tasksByStatus = Array.from(statusMap.entries()).map(([status, count]) => ({ status, count }));

      const today = new Date();
      const endDate = projectData.target_end_date ? new Date(projectData.target_end_date) : null;
      const daysRemaining = endDate ? Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : 0;

      const budgetAlerts: string[] = [];
      if (budgetUtilization > 90) {
        budgetAlerts.push('Budget utilization exceeds 90%');
      }
      if (budgetRemaining < 0) {
        budgetAlerts.push('Budget exceeded!');
      }
      budgetItems.forEach(item => {
        if (item.actual_cost > item.planned_cost * 1.2) {
          budgetAlerts.push(`${item.category} is 20% over budget`);
        }
      });

      setAnalytics({
        totalBudget,
        totalSpent,
        budgetRemaining,
        budgetUtilization,
        tasksCompleted,
        tasksTotal,
        completionRate,
        estimatedROI,
        estimatedProfit,
        actualProfit,
        categoryBreakdown,
        monthlySpending,
        tasksByStatus,
        daysRemaining,
        budgetAlerts,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!analytics || !project) {
    return <ErrorMessage message="Unable to load analytics" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Analytics & Insights</h2>
        <BarChart3 className="w-6 h-6 text-blue-600" />
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

      {analytics.budgetAlerts.length > 0 && (
        <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-orange-800 mb-2">Budget Alerts</h3>
              <ul className="space-y-1">
                {analytics.budgetAlerts.map((alert, idx) => (
                  <li key={idx} className="text-sm text-orange-700">{alert}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-blue-700">Budget Utilization</span>
            <DollarSign className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-blue-800">{analytics.budgetUtilization.toFixed(1)}%</div>
          <div className="w-full bg-blue-200 rounded-full h-2 mt-3">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${Math.min(analytics.budgetUtilization, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-green-700">Completion Rate</span>
            <Target className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl font-bold text-green-800">{analytics.completionRate.toFixed(1)}%</div>
          <p className="text-sm text-green-700 mt-2">
            {analytics.tasksCompleted} of {analytics.tasksTotal} tasks
          </p>
        </div>

        <div className={`bg-gradient-to-br p-6 rounded-lg border ${
          analytics.estimatedROI >= 0
            ? 'from-purple-50 to-purple-100 border-purple-200'
            : 'from-red-50 to-red-100 border-red-200'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-sm font-medium ${analytics.estimatedROI >= 0 ? 'text-purple-700' : 'text-red-700'}`}>
              Estimated ROI
            </span>
            {analytics.estimatedROI >= 0 ? (
              <TrendingUp className="w-5 h-5 text-purple-600" />
            ) : (
              <TrendingDown className="w-5 h-5 text-red-600" />
            )}
          </div>
          <div className={`text-3xl font-bold ${analytics.estimatedROI >= 0 ? 'text-purple-800' : 'text-red-800'}`}>
            {analytics.estimatedROI.toFixed(1)}%
          </div>
          <p className={`text-sm mt-2 ${analytics.estimatedROI >= 0 ? 'text-purple-700' : 'text-red-700'}`}>
            ${analytics.estimatedProfit.toLocaleString()} profit
          </p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg border border-orange-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-orange-700">Days Remaining</span>
            <Target className="w-5 h-5 text-orange-600" />
          </div>
          <div className="text-3xl font-bold text-orange-800">
            {analytics.daysRemaining > 0 ? analytics.daysRemaining : 'N/A'}
          </div>
          <p className="text-sm text-orange-700 mt-2">
            {analytics.daysRemaining > 0 ? 'until target completion' : 'No end date set'}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Budget by Category</h3>
          <div className="space-y-4">
            {analytics.categoryBreakdown.map((cat) => {
              const percentage = cat.planned > 0 ? (cat.actual / cat.planned) * 100 : 0;
              const isOverBudget = cat.actual > cat.planned;

              return (
                <div key={cat.category}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{cat.category}</span>
                    <span className={`text-sm font-semibold ${isOverBudget ? 'text-red-600' : 'text-gray-800'}`}>
                      ${cat.actual.toLocaleString()} / ${cat.planned.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        isOverBudget ? 'bg-red-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Monthly Spending</h3>
          <div className="space-y-3">
            {analytics.monthlySpending.length > 0 ? (
              analytics.monthlySpending.map((month) => (
                <div key={month.month} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{month.month}</span>
                  <span className="text-sm font-bold text-gray-800">${month.amount.toLocaleString()}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No spending data yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Task Status Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {analytics.tasksByStatus.map((status) => (
            <div key={status.status} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-800">{status.count}</div>
              <div className="text-sm text-gray-600 capitalize mt-1">{status.status.replace('_', ' ')}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Financial Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-sm text-gray-600">Purchase Price</span>
              <span className="font-semibold text-gray-800">${project.purchase_price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-sm text-gray-600">Total Budget</span>
              <span className="font-semibold text-gray-800">${analytics.totalBudget.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-sm text-gray-600">Total Spent</span>
              <span className="font-semibold text-gray-800">${analytics.totalSpent.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-sm text-gray-600">Target Sale Price</span>
              <span className="font-semibold text-gray-800">${project.target_sale_price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-sm font-bold text-gray-800">Expected Profit</span>
              <span className={`font-bold text-lg ${analytics.actualProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${analytics.actualProfit.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Key Metrics</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-sm text-gray-600">All-in Cost</span>
              <span className="font-semibold text-gray-800">
                ${(project.purchase_price + analytics.totalSpent).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-sm text-gray-600">70% Rule ARV</span>
              <span className="font-semibold text-gray-800">
                ${(project.target_sale_price * 0.7).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-sm text-gray-600">Profit Margin</span>
              <span className="font-semibold text-gray-800">
                {((analytics.actualProfit / project.target_sale_price) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-sm text-gray-600">Budget Remaining</span>
              <span className={`font-semibold ${analytics.budgetRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${analytics.budgetRemaining.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {!featureAccess.hasAdvancedAnalytics && (
        <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center rounded-xl">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Analytics Avancées</h3>
            <p className="text-slate-600 mb-6">
              Accédez à des tableaux de bord détaillés, des rapports ROI et des insights financiers avec Pro.
            </p>
            <button
              onClick={() => setShowUpgradeModal(true)}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Passer à Pro
            </button>
          </div>
        </div>
      )}

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        reason="Les analytics avancées vous permettent d'analyser en profondeur vos projets avec des rapports détaillés et des insights financiers."
      />
    </div>
  );
}
