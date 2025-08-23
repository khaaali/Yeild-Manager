import React from 'react';
import { BarChart3, TrendingUp, DollarSign, Clock } from 'lucide-react';

interface PositionOverviewProps {
  onNotification: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const PositionOverview: React.FC<PositionOverviewProps> = ({ onNotification }) => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Position Overview</h2>
          <p className="text-gray-600">Monitor your EURC-USDC liquidity positions</p>
        </div>
        <button
          onClick={() => onNotification('info', 'Refreshing position data...')}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">$12,450.67</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">APY</p>
              <p className="text-2xl font-bold text-gray-900">8.45%</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Positions</p>
              <p className="text-2xl font-bold text-gray-900">3</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Last Update</p>
              <p className="text-2xl font-bold text-gray-900">2m ago</p>
            </div>
          </div>
        </div>
      </div>

      {/* Positions List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Active Positions</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {[
              { id: 1, pair: 'EURC-USDC', value: '$5,234.12', apy: '8.2%', status: 'Active' },
              { id: 2, pair: 'EURC-USDC', value: '$4,123.45', apy: '8.7%', status: 'Active' },
              { id: 3, pair: 'EURC-USDC', value: '$3,093.10', apy: '8.1%', status: 'Active' },
            ].map((position) => (
              <div key={position.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium text-gray-900">{position.pair}</p>
                    <p className="text-sm text-gray-600">Position #{position.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">{position.value}</p>
                  <p className="text-sm text-gray-600">{position.apy} APY</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {position.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
