import { useState } from 'react';
import { Calculator, TrendingUp, DollarSign, Percent } from 'lucide-react';

export default function ROICalculatorView() {
  const [calc, setCalc] = useState({
    purchasePrice: '',
    rehabCost: '',
    holdingCosts: '',
    closingCosts: '',
    arv: '',
    financingAmount: '',
    interestRate: '',
    loanTermMonths: '',
  });

  const purchasePrice = parseFloat(calc.purchasePrice) || 0;
  const rehabCost = parseFloat(calc.rehabCost) || 0;
  const holdingCosts = parseFloat(calc.holdingCosts) || 0;
  const closingCosts = parseFloat(calc.closingCosts) || 0;
  const arv = parseFloat(calc.arv) || 0;
  const financingAmount = parseFloat(calc.financingAmount) || 0;
  const interestRate = parseFloat(calc.interestRate) || 0;
  const loanTermMonths = parseInt(calc.loanTermMonths) || 12;

  const totalCost = purchasePrice + rehabCost + holdingCosts + closingCosts;
  const cashInvested = totalCost - financingAmount;
  const sellingCosts = arv * 0.06;
  const netProceeds = arv - sellingCosts;
  const profit = netProceeds - totalCost;
  const roi = cashInvested > 0 ? (profit / cashInvested) * 100 : 0;
  const cocReturn = cashInvested > 0 ? (profit / cashInvested) * 100 : 0;

  const seventyPercentRule = arv * 0.7;
  const maxPurchasePrice = seventyPercentRule - rehabCost;
  const follows70Rule = purchasePrice <= maxPurchasePrice;

  const monthlyInterestRate = interestRate / 100 / 12;
  const monthlyPayment = financingAmount > 0 && monthlyInterestRate > 0
    ? (financingAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, loanTermMonths)) /
      (Math.pow(1 + monthlyInterestRate, loanTermMonths) - 1)
    : 0;

  const totalInterest = (monthlyPayment * loanTermMonths) - financingAmount;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">ROI Calculator</h2>
        <Calculator className="w-6 h-6 text-blue-600" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Purchase & Rehab</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Price</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={calc.purchasePrice}
                    onChange={(e) => setCalc({ ...calc, purchasePrice: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rehab Cost</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={calc.rehabCost}
                    onChange={(e) => setCalc({ ...calc, rehabCost: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Holding Costs</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={calc.holdingCosts}
                    onChange={(e) => setCalc({ ...calc, holdingCosts: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Utilities, taxes, insurance, maintenance</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Closing Costs</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={calc.closingCosts}
                    onChange={(e) => setCalc({ ...calc, closingCosts: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">After Repair Value (ARV)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={calc.arv}
                    onChange={(e) => setCalc({ ...calc, arv: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Financing</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loan Amount</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={calc.financingAmount}
                    onChange={(e) => setCalc({ ...calc, financingAmount: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Interest Rate (%)</label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    step="0.1"
                    value={calc.interestRate}
                    onChange={(e) => setCalc({ ...calc, interestRate: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loan Term (months)</label>
                <input
                  type="number"
                  value={calc.loanTermMonths}
                  onChange={(e) => setCalc({ ...calc, loanTermMonths: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="12"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              <div>
                <h3 className="text-lg font-bold text-blue-900">ROI Analysis</h3>
                <p className="text-sm text-blue-700">Return on Investment</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-white/70 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Total Investment</div>
                <div className="text-2xl font-bold text-gray-800">${totalCost.toLocaleString()}</div>
              </div>

              <div className="bg-white/70 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Cash Invested</div>
                <div className="text-2xl font-bold text-gray-800">${cashInvested.toLocaleString()}</div>
              </div>

              <div className="bg-white/70 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Expected Profit</div>
                <div className={`text-2xl font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${profit.toLocaleString()}
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 border-2 border-blue-300">
                <div className="text-sm text-gray-600 mb-1">Return on Investment</div>
                <div className={`text-3xl font-bold ${roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {roi.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Deal Analysis</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">ARV</span>
                <span className="font-semibold text-gray-800">${arv.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">70% of ARV</span>
                <span className="font-semibold text-gray-800">${seventyPercentRule.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Max Purchase Price</span>
                <span className="font-semibold text-gray-800">${maxPurchasePrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Actual Purchase Price</span>
                <span className={`font-semibold ${follows70Rule ? 'text-green-600' : 'text-red-600'}`}>
                  ${purchasePrice.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-bold text-gray-800">70% Rule</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  follows70Rule
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {follows70Rule ? 'PASS' : 'FAIL'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Financial Breakdown</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Net Proceeds</span>
                <span className="font-semibold text-gray-800">${netProceeds.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Selling Costs (6%)</span>
                <span className="font-semibold text-gray-800">${sellingCosts.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Monthly Payment</span>
                <span className="font-semibold text-gray-800">${monthlyPayment.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Total Interest</span>
                <span className="font-semibold text-gray-800">${totalInterest.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-bold text-gray-800">Cash-on-Cash Return</span>
                <span className={`font-bold ${cocReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {cocReturn.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
