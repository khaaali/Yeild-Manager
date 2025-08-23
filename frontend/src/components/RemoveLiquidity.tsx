import React from 'react';
import { Minus, DollarSign, AlertTriangle } from 'lucide-react';

interface RemoveLiquidityProps {
  onNotification: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const RemoveLiquidity: React.FC<RemoveLiquidityProps> = ({ onNotification }) => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Remove Liquidity</h2>
          <p className="text-gray-600">Remove EURC-USDC from your positions</p>
        </div>
      </div>

      {/* Warning */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
          <div>
            <p className="text-yellow-800 font-medium">Important Notice</p>
            <p className="text-yellow-700 text-sm">
              Removing liquidity may result in impermanent loss. Make sure you understand the risks before proceeding.
            </p>
          </div>
        </div>
      </div>

      {/* Available Positions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Your Positions</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {[
              { id: 1, pair: 'EURC-USDC', value: '$5,234.12', lpTokens: '1,234.56', apy: '8.2%' },
              { id: 2, pair: 'EURC-USDC', value: '$4,123.45', lpTokens: '987.65', apy: '8.7%' },
              { id: 3, pair: 'EURC-USDC', value: '$3,093.10', lpTokens: '741.23', apy: '8.1%' },
            ].map((position) => (
              <div key={position.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-900">{position.pair}</p>
                    <p className="text-sm text-gray-600">Position #{position.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{position.value}</p>
                    <p className="text-sm text-gray-600">{position.apy} APY</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    LP Tokens: {position.lpTokens}
                  </div>
                  <button
                    onClick={() => onNotification('info', `Removing liquidity from position #${position.id}`)}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
