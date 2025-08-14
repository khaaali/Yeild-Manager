import React from 'react'

export const Portfolio: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Portfolio
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Monitor and manage your EURC-USDC LP positions in real-time.
        </p>
      </div>
      
      <div className="card">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Portfolio Management Coming Soon
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            This page will include position monitoring, performance tracking, and portfolio management tools.
          </p>
        </div>
      </div>
    </div>
  )
}
