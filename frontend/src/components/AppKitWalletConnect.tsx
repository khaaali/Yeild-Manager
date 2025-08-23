import React from 'react'
import { useAccount, useDisconnect } from 'wagmi'
import { ExternalLink, LogOut } from 'lucide-react'

export const AppKitWalletConnect: React.FC = () => {
  const { address, isConnected } = useAccount()
  const { disconnect } = useDisconnect()

  if (!isConnected) {
    return (
      <div className="flex items-center space-x-2">
        <appkit-button 
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
        />
      </div>
    )
  }

  return (
    <div className="flex items-center space-x-3">
      {/* Account Info */}
      <div className="flex items-center space-x-2 bg-gray-100 rounded-lg px-3 py-2 hover:bg-gray-200 transition-colors cursor-pointer group">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
          {address?.slice(0, 6)}...{address?.slice(-4)}
        </span>
        <button 
          onClick={() => {
            window.open(`https://basescan.org/address/${address}`, '_blank')
          }}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
        </button>
      </div>

      {/* Disconnect Button */}
      <button
        onClick={() => disconnect()}
        className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <LogOut className="w-4 h-4" />
        <span>Disconnect</span>
      </button>
    </div>
  )
}
