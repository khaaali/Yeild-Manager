import React from 'react'
import { useWallet } from '@/components/providers/WalletProvider'
import { Wallet } from 'lucide-react'

export const WalletConnect: React.FC = () => {
  const { connect } = useWallet()

  return (
    <button
      onClick={connect}
      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
    >
      <Wallet className="w-4 h-4 mr-2" />
      Connect Wallet
    </button>
  )
}
