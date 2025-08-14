import React from 'react'
import { useWallet } from '@/components/providers/WalletProvider'
import { 
  TrendingUp, 
  DollarSign, 
  Activity, 
  AlertTriangle,
  Plus,
  BarChart3,
  Portfolio,
  ArrowUpRight
} from 'lucide-react'

export const Dashboard: React.FC = () => {
  const { isConnected } = useWallet()

  // Mock data - replace with real data from API
  const mockData = {
    totalValue: 12500.50,
    totalPnl: 1250.75,
    apy: 12.5,
    positions: 3,
    recentTransactions: [
      { id: 1, type: 'Add Liquidity', amount: 5000, timestamp: '2 hours ago', status: 'completed' },
      { id: 2, type: 'Remove Liquidity', amount: 2500, timestamp: '1 day ago', status: 'completed' },
      { id: 3, type: 'Add Liquidity', amount: 3000, timestamp: '3 days ago', status: 'completed' },
    ]
  }

  const quickActions = [
    {
      title: 'Create Position',
      description: 'Add liquidity to EURC-USDC pool',
      icon: Plus,
      href: '/create',
      color: 'bg-primary-500 hover:bg-primary-600'
    },
    {
      title: 'Pool Analysis',
      description: 'View pool metrics and trends',
      icon: BarChart3,
      href: '/analysis',
      color: 'bg-success-500 hover:bg-success-600'
    },
    {
      title: 'Portfolio',
      description: 'Manage your positions',
      icon: Portfolio,
      href: '/portfolio',
      color: 'bg-warning-500 hover:bg-warning-600'
    }
  ]

  if (!isConnected) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Connect Your Wallet
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Connect your wallet to view your EURC-USDC LP positions and manage your portfolio.
          </p>
          <div className="space-y-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Make sure you're connected to the Base network to use this application.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Welcome back! Here's an overview of your EURC-USDC LP positions.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Value
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                ${mockData.totalValue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-success-100 dark:bg-success-900 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-success-600 dark:text-success-400" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total P&L
              </p>
              <p className="text-2xl font-bold text-success-600 dark:text-success-400">
                +${mockData.totalPnl.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-warning-100 dark:bg-warning-900 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-warning-600 dark:text-warning-400" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Current APY
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {mockData.apy}%
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-secondary-100 dark:bg-secondary-900 rounded-lg flex items-center justify-center">
                <Portfolio className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Active Positions
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {mockData.positions}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action) => (
            <a
              key={action.title}
              href={action.href}
              className="card hover:shadow-lg transition-shadow cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center text-white`}>
                    <action.icon className="w-5 h-5" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {action.description}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-gray-400 group-hover:text-primary-500 transition-colors" />
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Recent Transactions
        </h2>
        <div className="card">
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {mockData.recentTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {transaction.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      ${transaction.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {transaction.timestamp}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200">
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
