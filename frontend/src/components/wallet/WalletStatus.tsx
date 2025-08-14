import React, { useState } from 'react'
import { useWallet } from '@/components/providers/WalletProvider'
import { ChevronDown, LogOut, Copy, Check } from 'lucide-react'
import toast from 'react-hot-toast'

export const WalletStatus: React.FC = () => {
  const { address, balance, disconnect, chainId } = useWallet()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      toast.success('Address copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatBalance = (balance: string) => {
    const num = parseFloat(balance)
    if (num < 0.001) return '< 0.001'
    return num.toFixed(4)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
      >
        <div className="w-2 h-2 bg-success-500 rounded-full mr-2"></div>
        <span className="mr-2">{formatAddress(address || '')}</span>
        <ChevronDown className="w-4 h-4" />
      </button>

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          <div className="p-4">
            {/* Network status */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500 dark:text-gray-400">Network</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {chainId === 8453 ? 'Base' : 'Unknown'}
              </span>
            </div>

            {/* Balance */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500 dark:text-gray-400">Balance</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {formatBalance(balance)} ETH
              </span>
            </div>

            {/* Address */}
            <div className="mb-3">
              <span className="text-sm text-gray-500 dark:text-gray-400 block mb-1">Address</span>
              <div className="flex items-center justify-between">
                <span className="text-sm font-mono text-gray-900 dark:text-white">
                  {formatAddress(address || '')}
                </span>
                <button
                  onClick={copyAddress}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Disconnect button */}
            <button
              onClick={() => {
                disconnect()
                setIsDropdownOpen(false)
              }}
              className="w-full flex items-center justify-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Disconnect
            </button>
          </div>
        </div>
      )}

      {/* Click outside to close */}
      {isDropdownOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsDropdownOpen(false)}
        />
      )}
    </div>
  )
}
