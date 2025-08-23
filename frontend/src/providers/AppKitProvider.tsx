import { createAppKit } from '@reown/appkit/react'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { base } from '@reown/appkit/networks'
import { ReactNode } from 'react'

// 1. Setup queryClient
const queryClient = new QueryClient()

// 2. Your project ID from Reown Dashboard
const projectId = 'dabefc5a0d88f8c0407823b577da334f'

// 3. Create metadata object
const metadata = {
  name: 'Personal Yield Manager',
  description: 'Manage your EURC-USDC LP positions on Base',
  url: 'http://localhost:5173', // Update this to your production domain
  icons: ['https://avatars.githubusercontent.com/u/179229932']
}

// 4. Set the networks (Base mainnet)
const networks = [base]

// 5. Create Wagmi Adapter
const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId,
  ssr: false // Set to true if using Next.js
})

// 6. Create AppKit modal (call this outside React component)
createAppKit({
  adapters: [wagmiAdapter],
  networks,
  projectId,
  metadata,
  features: {
    analytics: true
  }
})

interface AppKitProviderProps {
  children: ReactNode
}

export function AppKitProvider({ children }: AppKitProviderProps) {
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  )
}
