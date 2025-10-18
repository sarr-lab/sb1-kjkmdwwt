import { useState } from 'react';
import { Calculator, Store, Package } from 'lucide-react';
import ROICalculatorView from './ROICalculatorView';
import SuppliersView from './SuppliersView';
import MaterialsView from './MaterialsView';

export default function ToolsView() {
  const [activeTab, setActiveTab] = useState<'calculator' | 'suppliers' | 'materials'>('calculator');

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex items-center gap-2 px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'calculator'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            <Calculator className="w-5 h-5" />
            ROI Calculator
          </button>
          <button
            onClick={() => setActiveTab('suppliers')}
            className={`flex items-center gap-2 px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'suppliers'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            <Store className="w-5 h-5" />
            Suppliers
          </button>
          <button
            onClick={() => setActiveTab('materials')}
            className={`flex items-center gap-2 px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'materials'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            <Package className="w-5 h-5" />
            Materials
          </button>
        </div>
      </div>

      {activeTab === 'calculator' && <ROICalculatorView />}
      {activeTab === 'suppliers' && <SuppliersView />}
      {activeTab === 'materials' && <MaterialsView />}
    </div>
  );
}
